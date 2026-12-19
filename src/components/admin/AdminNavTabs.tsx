"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Shield,
  Users,
  Calendar,
  BookOpen,
  UserCheck,
  Handshake,
  MessageSquareQuote,
} from "lucide-react";

interface AdminNavTabsProps {
  role: string;
}

export function AdminNavTabs({ role }: AdminNavTabsProps) {
  const pathname = usePathname() || "/admin";
  const isSuperAdmin = role === "SUPER_ADMIN";
  const isAdmin = role === "ADMIN";
  const isContentAdmin = role === "CONTENT_ADMIN";
  const isOrganizer = role === "ORGANIZER";

  const tabs = [
    {
      href: isContentAdmin ? "/admin/content" : "/admin",
      label: "Overview",
      icon: Shield,
      visible: true,
      exact: true,
    },
    {
      href: "/admin/users",
      label: "Users & Roles",
      icon: Users,
      visible: isSuperAdmin,
      exact: false,
    },
    {
      href: "/admin/events",
      label: "Events",
      icon: Calendar,
      visible: isSuperAdmin || isAdmin || isOrganizer,
      exact: false,
    },
    {
      href: "/admin/blogs",
      label: "Blogs",
      icon: BookOpen,
      visible: isSuperAdmin || isContentAdmin || isAdmin,
      exact: false,
    },
    {
      href: "/admin/community",
      label: "Community Stories",
      icon: MessageSquareQuote,
      visible: isSuperAdmin || isContentAdmin || isAdmin,
      exact: false,
    },
    {
      href: "/admin/team",
      label: "Team Members",
      icon: UserCheck,
      visible: isSuperAdmin || isAdmin,
      exact: false,
    },
    {
      href: "/admin/partners",
      label: "Partners",
      icon: Handshake,
      visible: isSuperAdmin || isAdmin,
      exact: false,
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 flex items-center gap-2 overflow-x-auto text-xs font-semibold py-2">
      {tabs
        .filter((t) => t.visible)
        .map((tab) => {
          const isActive = tab.exact
            ? pathname === tab.href
            : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`px-3.5 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                isActive
                  ? "bg-[var(--ch-gold-500)]/15 text-[var(--ch-gold-400)] border border-[var(--ch-gold-500)]/40"
                  : "text-gray-300 hover:text-white hover:bg-white/5 border border-transparent"
              }`}
            >
              <Icon size={14} className="text-[var(--ch-gold-500)]" />
              {tab.label}
            </Link>
          );
        })}
    </div>
  );
}

