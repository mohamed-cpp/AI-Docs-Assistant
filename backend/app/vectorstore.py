import os
from langchain_chroma import Chroma
from langchain_community.embeddings import OllamaEmbeddings
from .config import CHROMA_DIR

os.makedirs(CHROMA_DIR, exist_ok=True)

_embeddings = OllamaEmbeddings(
    model="nomic-embed-text",
    base_url="http://ollama:11434",
)

_vectorstore = Chroma(
    collection_name="nixai_docs",
    embedding_function=_embeddings,
    persist_directory=CHROMA_DIR,
)

def get_vectorstore():
    return _vectorstore
