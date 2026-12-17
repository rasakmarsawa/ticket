"use client";

import * as React from "react";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Button, Input, Card, tokens } from "@shared/index";

type Ticket = {
  id: number;
  title: string;
  description: string;
  status: string;
  category: string | null;
  priority: string | null;
  draft_reply: string | null;
  attachment_file_id: number | null;
  attachment_filename: string | null;
  attachment_url: string | null;
  user_id: number;
  created_at: string;
};

type Message = { id: number; user_id: number; content: string; created_at: string };

export default function TicketDetail({ params }: { params: { id: string } }) {
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newContent, setNewContent] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const t = await api.getTicket(params.id);
      setTicket(t as Ticket);
    } catch (err: any) {
      setError(err.message || "Gagal memuat detail tiket");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (!ticket) return;
    try {
      const updated = await api.updateTicket(String(ticket.id), e.target.value);
      setTicket(updated as Ticket);
    } catch (err: any) {
      setError(err.message || "Gagal mengubah status");
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticket || !newContent.trim()) return;
    try {
      const m = await api.addMessage(String(ticket.id), newContent);
      setMessages((prev) => [...prev, m as Message]);
      setNewContent("");
    } catch (err: any) {
      setError(err.message || "Gagal mengirim balasan");
    }
  };

  if (loading) return <div style={{ padding: 24, color: tokens.colors.text }}>Memuat detail tiket...</div>;
  if (error || !ticket) {
    return (
      <div style={{ padding: 24, color: "#dc2626" }}>
        {error || "Tiket tidak ditemukan"}
      </div>
    );
  }

  const statusOptions: string[] = ["open", "in_progress", "resolved", "closed"];

  return (
    <div style={{ padding: 24, maxWidth: 720, margin: "0 auto" }}>
      <Card>
        <h1 style={{ margin: 0, fontSize: tokens.typography.fontSize.xl, color: tokens.colors.text }}>{ticket.title}</h1>
        <p style={{ margin: 0, color: tokens.colors.text, whiteSpace: "pre-wrap" }}>{ticket.description}</p>
        <div style={{ display: "flex", gap: 12, marginBottom: 16, flexWrap: "wrap" }}>
          <span style={{ fontSize: tokens.typography.fontSize.sm, fontWeight: 600, color: tokens.colors.primary }}>Kategori:</span>
          <span style={{ fontSize: tokens.typography.fontSize.sm }}>{ticket.category ?? "-"}</span>
          <span style={{ fontSize: tokens.typography.fontSize.sm, fontWeight: 600, color: tokens.colors.primary }}>Prioritas:</span>
          <span style={{ fontSize: tokens.typography.fontSize.sm }}>{ticket.priority ?? "-"}</span>
          <span style={{ fontSize: tokens.typography.fontSize.sm, fontWeight: 600, color: tokens.colors.primary }}>Status:</span>
          <select
            value={ticket.status}
            onChange={handleStatusChange}
            style={{ padding: "4px 8px", borderRadius: tokens.radius.md, border: `1px solid ${tokens.colors.border}`, background: tokens.colors.background }}
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        {ticket.attachment_url && (
          <div style={{ marginBottom: 16, fontSize: tokens.typography.fontSize.sm, color: tokens.colors.text }}>
            Lampiran:{" "}
            <a href={ticket.attachment_url} target="_blank" rel="noopener" style={{ color: tokens.colors.primary }}>{ticket.attachment_filename}</a>
          </div>
        )}
        <div style={{ marginBottom: 16, padding: 12, borderRadius: tokens.radius.md, background: tokens.colors.surface, border: `1px solid ${tokens.colors.border}` }}>
          <div style={{ fontSize: tokens.typography.fontSize.sm, fontWeight: 600, marginBottom: 6, color: tokens.colors.primary }}>Saran AI (Triage)</div>
          <div style={{ fontSize: tokens.typography.fontSize.sm, marginBottom: 4 }}><strong>Kategori:</strong> {ticket.draft_reply ? ticket.category ?? "-" : "-"}</div>
          <div style={{ fontSize: tokens.typography.fontSize.sm, marginBottom: 4 }}><strong>Prioritas:</strong> {ticket.priority ?? "-"}</div>
          <div style={{ fontSize: tokens.typography.fontSize.sm, whiteSpace: "pre-wrap" }}>{ticket.draft_reply ?? "-"}</div>
        </div>
      </Card>

      <Card>
        <h2 style={{ margin: 0, fontSize: tokens.typography.fontSize.lg, color: tokens.colors.text }}>Percakapan</h2>
        <div style={{ maxHeight: 300, overflowY: "auto", border: `1px solid ${tokens.colors.border}`, borderRadius: tokens.radius.md, padding: 12, marginBottom: 12, background: tokens.colors.background }}>
          {messages.length === 0 ? (
            <p style={{ margin: 0, color: tokens.colors.secondary, fontSize: tokens.typography.fontSize.sm }}>Belum ada pesan.</p>
          ) : (
            messages.map((m) => (
              <div key={m.id} style={{ marginBottom: 8, paddingBottom: 8, borderBottom: `1px solid ${tokens.colors.border}`, fontSize: tokens.typography.fontSize.sm }}>
                <div style={{ fontWeight: 600, color: tokens.colors.primary }}>{m.user_id === ticket.user_id ? "Anda" : "Admin"} (user {m.user_id})</div>
                <div style={{ whiteSpace: "pre-wrap", color: tokens.colors.text }}>{m.content}</div>
                <div style={{ fontSize: "0.7rem", color: tokens.colors.secondary }}>{m.created_at}</div>
              </div>
            ))
          )}
        </div>
        <form onSubmit={handleSend} style={{ display: "flex", gap: 8 }}>
          <Input value={newContent} onChange={(e) => setNewContent(e.target.value)} placeholder="Ketik balasan..." />
          <Button type="submit" variant="primary" disabled={!newContent.trim()}>
            Kirim
          </Button>
        </form>
      </Card>
    </div>
  );
}
