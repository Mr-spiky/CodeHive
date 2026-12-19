import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import Link from "next/link";
import { ArrowLeft, LogOut } from "lucide-react";
import { signOut } from "@/actions";
import { AdminNavTabs } from "@/components/admin/AdminNavTabs";

const ALLOWED_ADMIN_ROLES = ["SUPER_ADMIN", "ADMIN", "CONTENT_ADMIN", "ORGANIZER", "CORE_TEAM"];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (!ALLOWED_ADMIN_ROLES.includes(user.role)) {
    redirect("/");
  }

  const roleLabelMap: Record<string, string> = {
    SUPER_ADMIN: "Super Admin",
    ADMIN: "Admin",
    CONTENT_ADMIN: "Content Admin",
    ORGANIZER: "Organizer Lead",
    CORE_TEAM: "Core Team",
  };

  return (
    <div className="min-h-screen bg-[#05050F] text-white">
      {/* Top Admin Navigation Bar */}
      <header className="border-b border-[var(--ch-border)] bg-[#0A0A18]/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-xs text-gray-400 hover:text-[var(--ch-gold-400)] flex items-center gap-1 transition-colors"
            >
              <ArrowLeft size={14} /> Back to Site
            </Link>
            <span className="text-gray-600">|</span>
            <div className="flex items-center gap-2">
              <span className="font-sora font-bold text-white text-base">CodeHive Admin</span>
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[var(--ch-gold-500)] text-black">
                {roleLabelMap[user.role] || user.role}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="text-gray-400 hidden sm:inline">
              Signed in as <strong className="text-white">{user.name || user.username}</strong>
            </span>
            <form action={signOut}>
              <button
                type="submit"
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOut size={13} /> Logout
              </button>
            </form>
          </div>
        </div>

        {/* Role-Gated Navigation Tabs */}
        <AdminNavTabs role={user.role} />
      </header>

      {/* Admin Content Area */}
      <main className="max-w-7xl mx-auto px-6 py-8">{children}</main>
    </div>
  );
}
