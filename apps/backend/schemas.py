from __future__ import annotations

from pydantic import BaseModel, Field


class UserRegister(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: str
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    username: str
    password: str


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    role: str

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class FileOut(BaseModel):
    file_id: int
    url: str


class TicketCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1)
    attachment_file_id: int | None = None


class TicketOut(BaseModel):
    id: int
    title: str
    description: str
    status: str
    category: str | None = None
    priority: str | None = None
    draft_reply: str | None = None
    attachment_file_id: int | None = None
    attachment_filename: str | None = None
    attachment_url: str | None = None
    user_id: int
    created_at: str
    messages: list[MessageOut] = []

    model_config = {"from_attributes": True}


class TicketUpdate(BaseModel):
    status: str


class MessageCreate(BaseModel):
    content: str = Field(min_length=1)


class MessageOut(BaseModel):
    id: int
    ticket_id: int
    user_id: int
    content: str
    created_at: str

    model_config = {"from_attributes": True}
