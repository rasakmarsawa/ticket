"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Button, Card, tokens } from "@shared/index";

type Status = "all" | "open" | "in_progress" | "resolved" | "closed";
const STATUSES: Status[] = ["all", "open", "in_progress", "resolved", "closed"];

export default function TicketsPage() {
  const [tickets, setTickets] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<Status>("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await api.getTickets(statusFilter === "all" ? undefined : statusFilter);
      setTickets(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.message || "Gagal memuat tiket");
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const badgeColor = (status: string) => {
    switch (status) {
      case "open": return tokens.colors.status.open;
      case "in_progress": return tokens.colors.status.in_progress;
      case "resolved": return tokens.colors.status.resolved;
      case "closed": return tokens.colors.status.closed;
      default: return tokens.colors.border;
    }
  };

  if (loading) {
    return <div style={{ padding: 24, color: tokens.colors.text }}>Memuat tiket...</div>;
  }

  if (error) {
    return (
      <div style={{ padding: 24, color: "#dc2626" }}>
        {error}
        <Button onClick={fetchTickets} variant="primary" style={{ marginTop: 12 }}>
          Coba lagi
        </Button>
      </div>
    );
  }

  if (tickets.length === 0) {
    return (
      <div style={{ padding: 24, textAlign: "center", color: tokens.colors.secondary }}>
        <p>Tidak ada tiket.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
        {STATUSES.map((s) => (
          <Button
            key={s}
            variant={statusFilter === s ? "primary" : "secondary"}
            onClick={() => setStatusFilter(s)}
            style={{ fontSize: tokens.typography.fontSize.sm, padding: "6px 10px" }}
          >
            {s === "all" ? "Semua" : s.replace("_", " ")}
          </Button>
        ))}
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: tokens.typography.fontSize.sm }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: `2px solid ${tokens.colors.border}` }}>
            <th style={{ padding: 8, color: tokens.colors.secondary }}>ID</th>
            <th style={{ padding: 8, color: tokens.colors.secondary }}>Judul</th>
            <th style={{ padding: 8, color: tokens.colors.secondary }}>Kategori</th>
            <th style={{ padding: 8, color: tokens.colors.secondary }}>Prioritas</th>
            <th style={{ padding: 8, color: tokens.colors.secondary }}>Status</th>
            <th style={{ padding: 8, color: tokens.colors.secondary }}>Pengguna</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((t) => (
            <tr
              key={t.id}
              onClick={() => (window.location.href = `/tickets/${t.id}`)}
              style={{ cursor: "pointer", borderBottom: `1px solid ${tokens.colors.border}` }}
            >
              <td style={{ padding: 8 }}>{t.id}</td>
              <td style={{ padding: 8, fontWeight: 600 }}>{t.title}</td>
              <td style={{ padding: 8 }}>{t.category ?? "-"}</td>
              <td style={{ padding: 8 }}>{t.priority ?? "-"}</td>
              <td style={{ padding: 8 }}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "2px 8px",
                    borderRadius: tokens.radius.full,
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    color: "#fff",
                    background: badgeColor(t.status),
                  }}
                >
                  {t.status}
                </span>
              </td>
              <td style={{ padding: 8 }}>{t.user_id}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
