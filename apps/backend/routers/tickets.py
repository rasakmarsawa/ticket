from fastapi import APIRouter, Depends, HTTPException, Query, status

from auth import get_current_user
from database import get_connection
from schemas import TicketCreate, TicketOut, TicketUpdate
from services.triage import triage_ticket

router = APIRouter(prefix="/tickets", tags=["tickets"])


def _is_admin(user):
    return user["role"] == "admin"


@router.post("", response_model=TicketOut, status_code=201)
def create_ticket(ticket_in: TicketCreate, current_user=Depends(get_current_user)):
    if ticket_in.attachment_file_id is not None:
        conn = get_connection()
        file_row = conn.execute(
            "SELECT id FROM files WHERE id = ?", (ticket_in.attachment_file_id,)
        ).fetchone()
        conn.close()
        if not file_row:
            raise HTTPException(status_code=400, detail="Attachment file not found")

    triage = triage_ticket(ticket_in.description)
    conn = get_connection()
    try:
        cur = conn.execute(
            "INSERT INTO tickets (title, description, status, category, priority, draft_reply, attachment_file_id, user_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (
                ticket_in.title,
                ticket_in.description,
                "open",
                triage["category"],
                triage["priority"],
                triage["draft_reply"],
                ticket_in.attachment_file_id,
                current_user["id"],
            ),
        )
        conn.commit()
        ticket_id = cur.lastrowid
    finally:
        conn.close()
    return _get_ticket(ticket_id)


@router.get("", response_model=list[TicketOut])
def list_tickets(
    status: str | None = Query(None, alias="status"),
    current_user=Depends(get_current_user),
):
    conn = get_connection()
    if _is_admin(current_user):
        if status:
            rows = conn.execute(
                "SELECT * FROM tickets WHERE status = ? ORDER BY created_at DESC", (status,)
            ).fetchall()
        else:
            rows = conn.execute("SELECT * FROM tickets ORDER BY created_at DESC").fetchall()
    else:
        if status:
            rows = conn.execute(
                "SELECT * FROM tickets WHERE user_id = ? AND status = ? ORDER BY created_at DESC",
                (current_user["id"], status),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM tickets WHERE user_id = ? ORDER BY created_at DESC",
                (current_user["id"],),
            ).fetchall()
    conn.close()
    return [dict(r) for r in rows]


@router.get("/{ticket_id}", response_model=TicketOut)
def get_ticket(ticket_id: int, current_user=Depends(get_current_user)):
    ticket = _get_ticket(ticket_id)
    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")
    if not _is_admin(current_user) and ticket["user_id"] != current_user["id"]:
        raise HTTPException(status_code=403, detail="Not allowed to view this ticket")
    return ticket


@router.put("/{ticket_id}", response_model=TicketOut)
def update_ticket(ticket_id: int, ticket_in: TicketUpdate, current_user=Depends(get_current_user)):
    if not _is_admin(current_user):
        raise HTTPException(status_code=403, detail="Admin only")
    ticket = _get_ticket(ticket_id)
    if ticket is None:
        raise HTTPException(status_code=404, detail="Ticket not found")
    valid_statuses = {"open", "in_progress", "resolved", "closed"}
    if ticket_in.status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")
    conn = get_connection()
    conn.execute(
        "UPDATE tickets SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?",
        (ticket_in.status, ticket_id),
    )
    conn.commit()
    conn.close()
    return _get_ticket(ticket_id)


def _get_ticket(ticket_id: int):
    conn = get_connection()
    row = conn.execute(
        "SELECT t.*, f.filename AS attachment_filename, f.url AS attachment_url FROM tickets t LEFT JOIN files f ON t.attachment_file_id = f.id WHERE t.id = ?",
        (ticket_id,),
    ).fetchone()
    msg_rows = conn.execute(
        "SELECT id, ticket_id, user_id, content, created_at FROM messages WHERE ticket_id = ? ORDER BY created_at ASC",
        (ticket_id,),
    ).fetchall()
    conn.close()
    if not row:
        return None
    data = dict(row)
    data["messages"] = [dict(m) for m in msg_rows]
    return data
