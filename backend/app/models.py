from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional


class ItemLog(BaseModel):
    item_name: str = Field(..., min_length=2, max_length=50)
    location: str = Field(..., min_length=2, max_length=100)
    note: Optional[str] = Field(default=None, max_length=300)
    log_type: str = Field(default="manual")
    timestamp: Optional[datetime] = None


class UpdateItem(BaseModel):
    location: str = Field(..., min_length=2, max_length=100)
    note: Optional[str] = Field(default=None, max_length=300)
