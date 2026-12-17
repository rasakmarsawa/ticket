"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { Button, Input, Card, tokens } from "@shared/index";

export default function Login() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("token")) router.replace("/tickets");
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api.login({ username, password });
      localStorage.setItem("token", data.access_token);
      router.replace("/tickets");
    } catch (err: any) {
      setError(err.message || "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 400, margin: "60px auto", padding: 16 }}>
      <Card>
        <h2 style={{ margin: 0, fontSize: tokens.typography.fontSize.xl, color: tokens.colors.text }}>
          Masuk
        </h2>
        {error && (
          <div style={{ color: "#dc2626", marginBottom: 12, fontSize: tokens.typography.fontSize.sm }}>
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <Input label="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? "Memproses..." : "Masuk"}
          </Button>
        </form>
        <p style={{ marginTop: 12, fontSize: tokens.typography.fontSize.sm, color: tokens.colors.secondary }}>
          Belum punya akun? Daftar di aplikasi mobile atau hubungi admin.
        </p>
      </Card>
    </div>
  );
}
