"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationBarProps {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (nextPage: number) => void;
}

export function PaginationBar({
  page,
  pageSize,
  totalItems,
  onPageChange,
}: PaginationBarProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems <= pageSize) return null;

  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, totalItems);

  return (
    <div className="px-5 py-3.5 border-t border-[var(--ch-border)] bg-[#0A0A18]/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-400">
      <span>
        Showing <strong className="text-white">{start}</strong>&ndash;
        <strong className="text-white">{end}</strong> of{" "}
        <strong className="text-white">{totalItems}</strong>
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          disabled={safePage <= 1}
          className="px-2.5 py-1.5 rounded-lg border border-white/10 text-gray-300 hover:border-[var(--ch-gold-500)] hover:text-white disabled:opacity-35 disabled:pointer-events-none inline-flex items-center gap-1 transition-colors"
        >
          <ChevronLeft size={13} /> Prev
        </button>
        <span className="px-2 font-mono text-[11px] text-gray-300">
          {safePage} / {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          disabled={safePage >= totalPages}
          className="px-2.5 py-1.5 rounded-lg border border-white/10 text-gray-300 hover:border-[var(--ch-gold-500)] hover:text-white disabled:opacity-35 disabled:pointer-events-none inline-flex items-center gap-1 transition-colors"
        >
          Next <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}

