import tempfile
from pathlib import Path
from typing import List
from fastapi import UploadFile
from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document as LCDocument
from .vectorstore import get_vectorstore

text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=1000,
    chunk_overlap=200,
    separators=["\n\n", "\n", ".", " ", ""],
)

def load_file_to_documents(file: UploadFile, user_id: str) -> List[LCDocument]:
    suffix = Path(file.filename).suffix.lower()

    with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
        tmp.write(file.file.read())
        tmp_path = tmp.name

    if suffix == ".pdf":
        loader = PyPDFLoader(tmp_path)
    elif suffix in [".txt", ".md"]:
        loader = TextLoader(tmp_path, encoding="utf-8")
    else:
        raise ValueError("Unsupported file type")

    raw_docs = loader.load()
    for d in raw_docs:
        d.metadata.setdefault("source", file.filename)
        d.metadata["user_id"] = user_id

    chunks = text_splitter.split_documents(raw_docs)
    for c in chunks:
        c.metadata["source"] = file.filename
        c.metadata["user_id"] = user_id
    return chunks

def add_documents_to_vectorstore(docs: List[LCDocument]) -> int:
    vs = get_vectorstore()
    if docs:
        vs.add_documents(docs)
    return len(docs)
