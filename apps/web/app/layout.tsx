"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <html lang="id">
      <body>
        <nav
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: 16,
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <Link href="/tickets" className="font-semibold">Helpdesk Admin</Link>
          {pathname !== "/login" && (
            <button
              onClick={() => {
                localStorage.removeItem("token");
                window.location.replace("/login");
              }}
              style={{ border: "none", background: "transparent", color: "#64748b", cursor: "pointer" }}
            >
              Logout
            </button>
          )}
        </nav>
        {children}
      </body>
    </html>
  );
}
