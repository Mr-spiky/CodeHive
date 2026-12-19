"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, LogOut, Shield } from "lucide-react";
import Image from "next/image";
import { COMMUNITY_LINK } from "@/lib/data/constants";
import { getAuthStatus, signOut } from "@/actions";
import { useRouter } from "next/navigation";

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/events", label: "Events" },
  { href: "/team", label: "Team" },
  { href: "/blog", label: "Blog" },
  { href: "/testimonials", label: "Testimonials" },
];

export function Navbar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ id: string; name: string; username: string; role: string } | null>(null);

  useEffect(() => {
    getAuthStatus().then(setUser);
  }, []);

  const handleSignOut = async () => {
    await signOut();
    setUser(null);
    router.push("/");
    router.refresh();
  };

  const getDashboardHref = (role: string) => {
    if (role === "CONTENT_ADMIN") return "/admin/content";
    if (role === "SUPER_ADMIN" || role === "ADMIN" || role === "CORE_TEAM" || role === "ORGANIZER") {
      return "/admin";
    }
    return "/hive";
  };

  return (
    <header className="sticky top-0 z-50 bg-[#05050F]/90 backdrop-blur-md border-b border-[var(--ch-border)]">
      <nav className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-sora font-bold text-lg hover:opacity-80 transition-opacity">
          <Image src="/image/logo.png" alt="CodeHive Logo" width={32} height={32} className="object-contain" />
          CodeHive
        </Link>

        <div className="hidden md:flex items-center gap-7">
          {PUBLIC_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-gray-300 hover:text-[var(--ch-gold-500)] transition-colors"
            >
              {link.label}
            </Link>
          ))}

          {user ? (
            <div className="flex items-center gap-4 pl-2 border-l border-white/10">
              <Link
                href={getDashboardHref(user.role)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] transition-colors"
              >
                <Shield size={13} />
                Dashboard
              </Link>
              <button
                onClick={handleSignOut}
                title="Sign Out"
                className="text-gray-400 hover:text-red-400 text-xs font-medium flex items-center gap-1 transition-colors"
              >
                <LogOut size={14} />
                Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="text-sm font-semibold text-[var(--ch-gold-400)] hover:text-white transition-colors"
            >
              Login
            </Link>
          )}
        </div>

        <div className="hidden md:block">
          <a
            href={COMMUNITY_LINK}
            className="px-5 py-2.5 rounded-full text-sm font-bold text-black bg-gradient-to-r from-[var(--ch-gold-700)] to-[var(--ch-gold-500)] hover:scale-105 transition-transform"
          >
            Join Community &rarr;
          </a>
        </div>

        <button className="md:hidden text-white" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>
      </nav>

      {open && (
        <div className="md:hidden px-6 pb-6 flex flex-col gap-4 border-t border-[var(--ch-border)] bg-[#05050F]">
          {PUBLIC_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-gray-300" onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}

          {user ? (
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <Link
                href={getDashboardHref(user.role)}
                className="px-4 py-2 rounded-full text-xs font-bold text-black bg-[var(--ch-gold-500)]"
                onClick={() => setOpen(false)}
              >
                Dashboard ({user.role})
              </Link>
              <button
                onClick={() => {
                  setOpen(false);
                  handleSignOut();
                }}
                className="text-xs text-red-400 flex items-center gap-1"
              >
                <LogOut size={14} /> Logout
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="text-gray-300 hover:text-[var(--ch-gold-500)]"
              onClick={() => setOpen(false)}
            >
              Login
            </Link>
          )}

          <a href={COMMUNITY_LINK} className="px-5 py-2.5 rounded-full text-sm font-bold text-black bg-[var(--ch-gold-500)] text-center">
            Join Community
          </a>
        </div>
      )}
    </header>
  );
}
