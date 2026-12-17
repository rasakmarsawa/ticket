import * as React from "react";
import { tokens } from "../tokens";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
  children?: React.ReactNode;
}

export const Button = ({ variant = "primary", children, ...props }: ButtonProps): React.JSX.Element => {
  const isPrimary = variant === "primary";
  const style: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: tokens.typography.fontWeight.medium,
    borderRadius: tokens.radius.md,
    border: "none",
    backgroundColor: isPrimary ? tokens.colors.primary : tokens.colors.surface,
    color: isPrimary ? "#ffffff" : tokens.colors.text,
    padding: `${tokens.spacing.sm} ${tokens.spacing.md}`,
    fontSize: tokens.typography.fontSize.md,
    cursor: "pointer",
  };
  return <button style={style} {...props}>{children}</button>;
};
