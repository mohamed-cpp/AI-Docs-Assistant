Mini internal AI knowledge assistant using **LangChain**:

- Backend: FastAPI + LangChain + ChromaDB
- Frontend: Next.js (App Router) + Tailwind + React Query
- Vector store: Chroma (on disk)
- DB: SQLite (via SQLModel)
- Use Ollama AI

LangChain is used for:

- Loading & splitting documents
- Creating embeddings (Ollama)
- Building a RAG pipeline

## Prerequisites

- Python 3.11+
- Node.js 18+
- Ollama (llama3, nomic-embed-text)

---

## Docker Compose

```bash
docker-compose up --build
```

This will start:

- `backend` on port `8000`
- `frontend` on port `3000`
- `ollama` on port `11434`
---
### if you are using public ip or domian, you must add the ip/domian in "main.py" allow_origins:27

Open `http://localhost:3000`.


## High-Level Flow (LangChain RAG)

1. Upload `.pdf` / `.txt` documents via `/api/upload`
2. Backend uses **LangChain loaders + text splitters** to chunk docs
3. **LangChain nomic-embed-text** + **Chroma** store the embeddings
4. `/api/ask` builds a **retriever** from Chroma and passes it to a
   `create_retrieval_chain` pipeline using `llama3`
5. The chain returns an answer + the context documents; the API exposes
   them as `"answer"` and `"sources"`
