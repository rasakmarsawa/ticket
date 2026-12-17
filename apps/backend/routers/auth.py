from fastapi import APIRouter, Depends, HTTPException

from auth import (
    authenticate_user,
    create_access_token,
    decode_token,
    get_user_by_username,
    hash_password,
)
from database import get_connection
from schemas import Token, UserLogin, UserRegister, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserOut, status_code=201)
def register(user_in: UserRegister):
    if get_user_by_username(user_in.username):
        raise HTTPException(status_code=400, detail="Username already registered")
    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)",
            (user_in.username, user_in.email, hash_password(user_in.password), "user"),
        )
        conn.commit()
        user_id = cur.lastrowid
    finally:
        conn.close()
    return {"id": user_id, "username": user_in.username, "email": user_in.email, "role": "user"}


@router.post("/login", response_model=Token)
def login(user_in: UserLogin):
    user = authenticate_user(user_in.username, user_in.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    token = create_access_token({"sub": user["username"]})
    return {"access_token": token, "token_type": "bearer"}
