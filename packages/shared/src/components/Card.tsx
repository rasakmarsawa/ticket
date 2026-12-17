import * as React from "react";
import { tokens } from "../tokens";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, ...props }) => {
  const style: React.CSSProperties = {
    backgroundColor: tokens.colors.surface,
    borderRadius: tokens.radius.lg,
    border: `1px solid ${tokens.colors.border}`,
    padding: tokens.spacing.lg,
  };
  return <div style={style} {...props}>{children}</div>;
};
