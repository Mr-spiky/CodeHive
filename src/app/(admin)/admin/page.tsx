import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Users, Calendar, BookOpen, UserCheck, Handshake, MessageSquareQuote, Shield, ArrowRight, Activity } from "lucide-react";

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  // Content Admin has their dedicated dashboard
  if (user.role === "CONTENT_ADMIN") {
    redirect("/admin/content");
  }

  const isSuperAdmin = user.role === "SUPER_ADMIN";

  // Fetch live stats
  const [userCount, eventCount, blogCount, teamCount] = await Promise.all([
    prisma.user.count(),
    prisma.event.count(),
    prisma.blogPost.count(),
    prisma.teamMember.count(),
  ]);

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#171408] via-[#0D0D1F] to-[#05050F] border border-[var(--ch-gold-700)]/40 p-8">
        <span className="text-[10px] font-bold tracking-widest uppercase text-black bg-[var(--ch-gold-500)] px-2.5 py-0.5 rounded-full mb-3 inline-block">
          {isSuperAdmin ? "Super Admin Portal" : "Admin Dashboard"}
        </span>
        <h1 className="font-sora text-2xl md:text-3xl font-extrabold text-white mb-2">
          Welcome back, {user.name || user.username}
        </h1>
        <p className="text-gray-400 text-sm max-w-2xl">
          {isSuperAdmin
            ? "You have full administrative privileges to manage users, assign access roles, and curate all community content."
            : "You have permissions to manage community events, team member rosters, and review submissions."}
        </p>
      </div>

      {/* Live Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {isSuperAdmin && (
          <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-5">
            <div className="flex items-center justify-between text-gray-400 mb-2">
              <span className="text-xs font-semibold">Total Users</span>
              <Users size={16} className="text-[var(--ch-gold-500)]" />
            </div>
            <div className="font-sora text-3xl font-bold text-white">{userCount}</div>
            <span className="text-[11px] text-gray-500 mt-1 block">Registered in database</span>
          </div>
        )}

        <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-5">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-semibold">Events</span>
            <Calendar size={16} className="text-[var(--ch-gold-500)]" />
          </div>
          <div className="font-sora text-3xl font-bold text-white">{eventCount}</div>
          <span className="text-[11px] text-gray-500 mt-1 block">Active & Upcoming</span>
        </div>

        <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-5">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-semibold">Blog Posts</span>
            <BookOpen size={16} className="text-[var(--ch-gold-500)]" />
          </div>
          <div className="font-sora text-3xl font-bold text-white">{blogCount}</div>
          <span className="text-[11px] text-gray-500 mt-1 block">Articles & Tutorials</span>
        </div>

        <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-5">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-semibold">Team Members</span>
            <UserCheck size={16} className="text-[var(--ch-gold-500)]" />
          </div>
          <div className="font-sora text-3xl font-bold text-white">{teamCount}</div>
          <span className="text-[11px] text-gray-500 mt-1 block">Core & Advisors</span>
        </div>
      </div>

      {/* Quick Action Navigation Grid */}
      <div>
        <h2 className="font-sora text-lg font-bold text-white mb-4">Management Modules</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {/* Super Admin ONLY: Users & Roles */}
          {isSuperAdmin && (
            <Link
              href="/admin/users"
              className="group rounded-2xl bg-[#0D0D1F] border border-[var(--ch-gold-500)]/30 hover:border-[var(--ch-gold-500)] p-6 transition-all"
            >
              <div className="w-10 h-10 rounded-xl bg-[var(--ch-gold-500)]/20 text-[var(--ch-gold-400)] flex items-center justify-center mb-4">
                <Users size={20} />
              </div>
              <h3 className="font-sora text-base font-bold text-white mb-1 group-hover:text-[var(--ch-gold-400)] transition-colors flex items-center justify-between">
                Users & Roles
                <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
              </h3>
              <p className="text-gray-400 text-xs leading-relaxed">
                Super Admin only: Create accounts, assign administrative roles, and activate or deactivate users.
              </p>
            </Link>
          )}

          {/* Events */}
          <Link
            href="/admin/events"
            className="group rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] hover:border-[var(--ch-gold-500)] p-6 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center mb-4">
              <Calendar size={20} />
            </div>
            <h3 className="font-sora text-base font-bold text-white mb-1 group-hover:text-[var(--ch-gold-400)] transition-colors flex items-center justify-between">
              Events
              <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              Review upcoming hackathons, workshops, and manage attendee capacity and schedule.
            </p>
          </Link>

          {/* Blogs */}
          <Link
            href="/admin/blogs"
            className="group rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] hover:border-[var(--ch-gold-500)] p-6 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-4">
              <BookOpen size={20} />
            </div>
            <h3 className="font-sora text-base font-bold text-white mb-1 group-hover:text-[var(--ch-gold-400)] transition-colors flex items-center justify-between">
              Blogs & Articles
              <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              Manage published articles, review draft tutorials, and curate community content.
            </p>
          </Link>

          {/* Team Members */}
          <Link
            href="/admin/team"
            className="group rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] hover:border-[var(--ch-gold-500)] p-6 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
              <UserCheck size={20} />
            </div>
            <h3 className="font-sora text-base font-bold text-white mb-1 group-hover:text-[var(--ch-gold-400)] transition-colors flex items-center justify-between">
              Team Roster
              <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              Curate core team members, technical advisors, and organizing department listings.
            </p>
          </Link>

          {/* Partners */}
          <Link
            href="/admin/partners"
            className="group rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] hover:border-[var(--ch-gold-500)] p-6 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center mb-4">
              <Handshake size={20} />
            </div>
            <h3 className="font-sora text-base font-bold text-white mb-1 group-hover:text-[var(--ch-gold-400)] transition-colors flex items-center justify-between">
              Partners
              <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              Manage community partners, sponsors, featured placement, logos, and website links.
            </p>
          </Link>

          {/* Testimonials & Success Stories */}
          <Link
            href="/admin/community"
            className="group rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] hover:border-[var(--ch-gold-500)] p-6 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center mb-4">
              <MessageSquareQuote size={20} />
            </div>
            <h3 className="font-sora text-base font-bold text-white mb-1 group-hover:text-[var(--ch-gold-400)] transition-colors flex items-center justify-between">
              Testimonials &amp; Stories
              <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
            </h3>
            <p className="text-gray-400 text-xs leading-relaxed">
              Manage member testimonials, quotes, ratings, and community success stories.
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}
