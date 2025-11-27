from typing import List
from fastapi import FastAPI, UploadFile, File, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import select, Session

from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

from langchain_community.chat_models import ChatOllama
from langchain_core.prompts import ChatPromptTemplate


from .db import init_db, get_session
from .models import Document
from .schemas import DocumentOut, AskRequest, AskResponse
from .config import OPENAI_API_KEY, DEFAULT_USER_ID
from .ingest import load_file_to_documents, add_documents_to_vectorstore
from .vectorstore import get_vectorstore

app = FastAPI(
    title="Knowledge Assistant",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://208.69.58.11:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    init_db()

@app.post("/api/upload", response_model=List[DocumentOut])
async def upload_files(files: List[UploadFile] = File(...), session: Session = Depends(get_session),):
    user_id = DEFAULT_USER_ID
    stored_docs: List[Document] = []

    for f in files:
        try:
            chunks = load_file_to_documents(f, user_id=user_id)
        except ValueError as e:
            raise HTTPException(status_code=400, detail=str(e))

        num_chunks = add_documents_to_vectorstore(chunks)

        doc = Document(name=f.filename, user_id=user_id, num_chunks=num_chunks)
        session.add(doc)
        session.commit()
        session.refresh(doc)
        stored_docs.append(doc)

    return stored_docs


@app.get("/api/docs", response_model=List[DocumentOut])
def list_docs(session: Session = Depends(get_session)):
    user_id = DEFAULT_USER_ID
    statement = (
        select(Document)
        .where(Document.user_id == user_id)
        .order_by(Document.created_at.desc())
    )
    docs = session.exec(statement).all()
    return docs


@app.post("/api/ask", response_model=AskResponse)
async def ask_question(payload: AskRequest):
    user_id = DEFAULT_USER_ID
    vs = get_vectorstore()

    _filter = {"user_id": user_id}

    retriever = vs.as_retriever(
        search_kwargs={
            "k": 4,
            "filter": _filter,
        }
    )

    llm = ChatOllama(
        model="llama3",
        base_url="http://ollama:11434",
        temperature=0.1,
    )

    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                """
You are an internal assistant.
Use ONLY the provided context to answer the user's question.
If the context does not contain the answer, say you don't know and do not hallucinate.
                """.strip(),
            ),
            (
                "human",
                """
Question: {input}

Context:
{context}
                """.strip(),
            ),
        ]
    )

    docs = retriever.invoke(payload.question)
    context_str = "\n\n".join(d.page_content for d in docs)

    messages = prompt.format_messages(input=payload.question, context=context_str)
    response = llm.invoke(messages)
    answer = response.content

    sources = [
        {
            "source": d.metadata.get("source"),
            "snippet": d.page_content[:200],
        }
        for d in docs
    ]

    return AskResponse(answer=answer, sources=sources)
