import { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className }: CardProps) {
  return (
    <div
      className={`rounded-xl bg-[#1A1A2E] border border-[var(--ch-gold-500)]/20 p-6 ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
