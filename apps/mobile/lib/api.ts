import * as SecureStore from "expo-secure-store";

const API_BASE = process.env.EXPO_PUBLIC_API_URL || "http://localhost:8000";

async function getToken(): Promise<string | null> {
  try { return await SecureStore.getItemAsync("token"); } catch { return null; }
}

async function request(path: string, init: RequestInit = {}, auth = true) {
  const headers: Record<string, string> = {};
  if (!(init.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (auth) {
    const t = await getToken();
    if (t) headers["Authorization"] = `Bearer ${t}`;
  }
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
  getTickets: () => request("/tickets", { method: "GET" }),
  getTicket: (id: string) => request(`/tickets/${id}`, { method: "GET" }),
  createTicket: (body: { title: string; description: string; attachment_file_id?: number }) =>
    request("/tickets", { method: "POST", body: JSON.stringify(body) }),
  addMessage: (id: string, content: string) =>
    request(`/tickets/${id}/messages`, { method: "POST", body: JSON.stringify({ content }) }),
  upload: async (uri: string) => {
    const form = new FormData();
    form.append("file", { uri, name: "upload.jpg", type: "image/jpeg" } as any);
    const t = await getToken();
    const headers: Record<string, string> = {};
    if (t) headers["Authorization"] = `Bearer ${t}`;
    const res = await fetch(`${API_BASE}/upload`, { method: "POST", body: form, headers });
    if (!res.ok) throw new Error((await res.json()).detail || res.statusText);
    return res.json();
  },
  setToken: (t: string) => SecureStore.setItemAsync("token", t),
  clearToken: () => SecureStore.deleteItemAsync("token"),
  getToken,
};
