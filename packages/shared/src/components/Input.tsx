import * as React from "react";
import { tokens } from "../tokens";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = ({ label, ...props }: InputProps): React.JSX.Element => {
  const style: React.CSSProperties = {
    width: "100%",
    padding: `${tokens.spacing.sm} ${tokens.spacing.md}`,
    fontSize: tokens.typography.fontSize.md,
    borderRadius: tokens.radius.md,
    border: `1px solid ${tokens.colors.border}`,
    backgroundColor: tokens.colors.background,
    color: tokens.colors.text,
  };
  return (
    <div style={{ marginBottom: tokens.spacing.md }}>
      {label && (
        <div style={{ fontSize: tokens.typography.fontSize.sm, marginBottom: tokens.spacing.xs, color: tokens.colors.text }}>
          {label}
        </div>
      )}
      <input style={style} {...props} />
    </div>
  );
};
