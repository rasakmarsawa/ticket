import os
import sqlite3

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./tickets.db")
DB_PATH = DATABASE_URL.replace("sqlite:///", "")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    schema_path = os.path.join(os.path.dirname(__file__), "..", "..", "docs", "schema.sql")
    with open(schema_path, "r") as f:
        schema = f.read()
    conn = get_connection()
    conn.executescript(schema)
    conn.commit()
    _seed_admin(conn)
    conn.close()


def _seed_admin(conn):
    from auth import hash_password
    exists = conn.execute("SELECT id FROM users WHERE username = 'admin'").fetchone()
    if not exists:
        conn.execute(
            "INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)",
            ("admin", "admin@example.com", hash_password("admin123"), "admin"),
        )
        conn.commit()
