from fastapi import APIRouter, Depends, HTTPException, status

from auth import get_current_user
from database import get_connection
from schemas import MessageCreate, MessageOut

router = APIRouter(prefix="/tickets", tags=["messages"])


@router.post("/{ticket_id}/messages", response_model=MessageOut, status_code=201)
def add_message(ticket_id: int, message_in: MessageCreate, current_user=Depends(get_current_user)):
    conn = get_connection()
    ticket = conn.execute("SELECT id, user_id FROM tickets WHERE id = ?", (ticket_id,)).fetchone()
    if ticket is None:
        conn.close()
        raise HTTPException(status_code=404, detail="Ticket not found")
    if not (current_user["role"] == "admin" or ticket["user_id"] == current_user["id"]):
        conn.close()
        raise HTTPException(status_code=403, detail="Not allowed to post to this ticket")
    cur = conn.execute(
        "INSERT INTO messages (ticket_id, user_id, content) VALUES (?, ?, ?)",
        (ticket_id, current_user["id"], message_in.content),
    )
    conn.commit()
    row = conn.execute(
        "SELECT id, ticket_id, user_id, content, created_at FROM messages WHERE id = ?",
        (cur.lastrowid,),
    ).fetchone()
    conn.close()
    return dict(row)
