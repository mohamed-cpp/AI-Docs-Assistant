from typing import List, Optional
from datetime import datetime
from pydantic import BaseModel

class DocumentOut(BaseModel):
    id: int
    name: str
    num_chunks: int
    created_at: datetime

    class Config:
        from_attributes = True


class AskRequest(BaseModel):
    question: str
    doc_ids: Optional[List[int]] = None


class AskResponse(BaseModel):
    answer: str
    sources: list[dict]
