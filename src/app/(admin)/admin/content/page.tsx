import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { BookOpen, CheckCircle, Clock, ArrowRight, FileText } from "lucide-react";

export default async function ContentAdminPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  const ALLOWED = ["CONTENT_ADMIN", "SUPER_ADMIN", "ADMIN"];
  if (!ALLOWED.includes(user.role)) {
    redirect("/");
  }

  const [posts, publishedCount, draftCount] = await Promise.all([
    prisma.blogPost.findMany({
      orderBy: { updatedAt: "desc" },
      take: 10,
      select: {
        id: true,
        title: true,
        category: true,
        authorName: true,
        published: true,
        publishedAt: true,
      },
    }),
    prisma.blogPost.count({ where: { published: true } }),
    prisma.blogPost.count({ where: { published: false } }),
  ]);

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-[#0D1527] via-[#0D0D1F] to-[#05050F] border border-blue-500/30 p-8">
        <span className="text-[10px] font-bold tracking-widest uppercase text-white bg-blue-600 px-2.5 py-0.5 rounded-full mb-3 inline-block">
          Content Management Dashboard
        </span>
        <h1 className="font-sora text-2xl md:text-3xl font-extrabold text-white mb-2">
          Hello, {user.name || user.username}
        </h1>
        <p className="text-gray-400 text-sm max-w-2xl">
          Content Admin Portal: Draft, review, edit, and publish blogs, articles, and community tutorials across CodeHive.
        </p>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-5">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-semibold">Total Articles</span>
            <FileText size={16} className="text-blue-400" />
          </div>
          <div className="font-sora text-3xl font-bold text-white">{publishedCount + draftCount}</div>
          <span className="text-[11px] text-gray-500 mt-1 block">In repository</span>
        </div>

        <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-5">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-semibold">Published</span>
            <CheckCircle size={16} className="text-emerald-400" />
          </div>
          <div className="font-sora text-3xl font-bold text-emerald-400">{publishedCount}</div>
          <span className="text-[11px] text-gray-500 mt-1 block">Live on website</span>
        </div>

        <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-5">
          <div className="flex items-center justify-between text-gray-400 mb-2">
            <span className="text-xs font-semibold">Drafts</span>
            <Clock size={16} className="text-[var(--ch-gold-500)]" />
          </div>
          <div className="font-sora text-3xl font-bold text-[var(--ch-gold-400)]">{draftCount}</div>
          <span className="text-[11px] text-gray-500 mt-1 block">Awaiting publication</span>
        </div>
      </div>

      {/* Content Posts List */}
      <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] overflow-hidden">
        <div className="p-6 border-b border-[var(--ch-border)] flex items-center justify-between">
          <div>
            <h2 className="font-sora text-base font-bold text-white">Recent Articles</h2>
            <p className="text-xs text-gray-400">View and manage publication status</p>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/admin/community"
              className="text-xs font-semibold text-blue-300 hover:text-white flex items-center gap-1"
            >
              Testimonials &amp; Stories <ArrowRight size={13} />
            </Link>
            <Link
              href="/admin/blogs"
              className="text-xs font-semibold text-[var(--ch-gold-400)] hover:text-white flex items-center gap-1"
            >
              Manage All Blogs <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#14142B] text-gray-400 uppercase tracking-wider text-[10px] font-bold border-b border-[var(--ch-border)]">
              <tr>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Author</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ch-border)]">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-white/[0.02]">
                  <td className="px-6 py-4 font-semibold text-white max-w-xs truncate">
                    {post.title}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-0.5 rounded-full bg-blue-900/30 text-blue-300 border border-blue-500/30 text-[10px] font-bold">
                      {post.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-300">{post.authorName}</td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        post.published
                          ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30"
                          : "bg-yellow-950/60 text-yellow-300 border border-yellow-500/30"
                      }`}
                    >
                      {post.published ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-400">
                    {new Date(post.publishedAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

