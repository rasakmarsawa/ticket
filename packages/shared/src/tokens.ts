export const tokens = {
  colors: {
    primary: "#2563eb",
    secondary: "#64748b",
    background: "#ffffff",
    surface: "#f3f4f6",
    text: "#111827",
    border: "#e5e7eb",
    status: {
      open: "#3b82f6",
      in_progress: "#f59e0b",
      resolved: "#10b981",
      closed: "#6b7280",
    },
  },
  typography: {
    fontSize: { xs: "0.75rem", sm: "0.875rem", md: "1rem", lg: "1.125rem", xl: "1.25rem" },
    fontWeight: { normal: 400, medium: 500, semibold: 600, bold: 700 },
    lineHeight: { tight: 1.25, normal: 1.5, relaxed: 1.75 },
  },
  spacing: { xs: "0.25rem", sm: "0.5rem", md: "1rem", lg: "1.5rem", xl: "2rem" },
  radius: { sm: "0.25rem", md: "0.5rem", lg: "0.75rem", full: "9999px" },
} as const;
