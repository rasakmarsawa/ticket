const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function token(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

async function request(path: string, init: RequestInit = {}) {
  const headers: Record<string, string> = {};
  if (!(init.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  const t = token();
  if (t) headers["Authorization"] = `Bearer ${t}`;
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    let detail = res.statusText;
    try { detail = (await res.json()).detail || detail; } catch {}
    throw new Error(detail);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  login: (body: { username: string; password: string }) =>
    request("/auth/login", { method: "POST", body: JSON.stringify(body) }),
  register: (body: { username: string; email: string; password: string }) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  getTickets: (status?: string) => {
    const qs = status ? `?status=${encodeURIComponent(status)}` : "";
    return request(`/tickets${qs}`, { method: "GET" });
  },
  getTicket: (id: string) => request(`/tickets/${id}`, { method: "GET" }),
  updateTicket: (id: string, status: string) =>
    request(`/tickets/${id}`, { method: "PUT", body: JSON.stringify({ status }) }),
  addMessage: (id: string, content: string) =>
    request(`/tickets/${id}/messages`, { method: "POST", body: JSON.stringify({ content }) }),
  upload: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const headers: Record<string, string> = {};
    const t = token();
    if (t) headers["Authorization"] = `Bearer ${t}`;
    return request("/upload", { method: "POST", body: form, headers });
  },
};
