"use client";
import { ReactNode } from "react";

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
  className?: string;
}

export function Dialog({ open, onOpenChange, children, className }: DialogProps) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/30 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
      role="dialog"
      aria-modal="true"
    >
      <div className={`rounded-2xl bg-[#0A0A0A] text-white border border-[var(--ch-border)] p-6 shadow-lg w-full max-w-md mx-auto ${className ?? ""}`}>
        {children}
      </div>
    </div>
  );
}


export function DialogTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h2 className={`text-xl font-bold mb-4 text-white ${className ?? ""}`}>{children}</h2>;
}

export function DialogContent({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`space-y-4 text-gray-300 ${className ?? ""}`}>{children}</div>;
}

export function DialogClose() {
  return (
    <button
      type="button"
      className="absolute top-3 right-3 text-gray-400 hover:text-gray-200"
      onClick={(e) => {
        e.stopPropagation();
        const overlay = (e.target as HTMLElement).closest('[role="dialog"]');
        if (overlay) {
          // simulate background click to trigger onOpenChange
          overlay.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        }
      }}
      aria-label="Close"
    >
      &#x2715;
    </button>
  );
}
