"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  CheckCircle,
  Clock,
  Edit2,
  Eye,
  Plus,
  Search,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  createBlogPost,
  deleteBlogPost,
  toggleBlogPublish,
  updateBlogPost,
} from "@/actions";
import { PaginationBar } from "@/components/admin/PaginationBar";

export interface AdminBlogRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  coverUrl: string | null;
  category: string;
  tags: string;
  authorName: string;
  readMinutes: number;
  published: boolean;
  publishedAt: string | Date;
  createdAt: string | Date;
  updatedAt: string | Date;
}

type StatusFilter = "ALL" | "PUBLISHED" | "DRAFT";

interface BlogFormState {
  title: string;
  slug: string;
  authorName: string;
  category: string;
  excerpt: string;
  content: string;
  coverUrl: string;
  tags: string;
  published: boolean;
}

const DEFAULT_CATEGORIES = [
  "Community",
  "Open Source",
  "AI & Tools",
  "Career",
  "Events",
  "Web3",
  "Engineering",
];

function slugifyTitle(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function parseTagsToCsv(rawTags: string): string {
  try {
    const parsed = JSON.parse(rawTags);
    return Array.isArray(parsed) ? parsed.join(", ") : "";
  } catch {
    return "";
  }
}

function formatDate(value: string | Date): string {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function BlogManagementTable({
  initialPosts,
  canPublish,
  canDelete,
  defaultAuthor,
}: {
  initialPosts: AdminBlogRow[];
  canPublish: boolean;
  canDelete: boolean;
  defaultAuthor: string;
}) {
  const router = useRouter();
  const [posts, setPosts] = useState<AdminBlogRow[]>(initialPosts);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("ALL");

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingPost, setEditingPost] = useState<AdminBlogRow | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);

  const [previewPost, setPreviewPost] = useState<AdminBlogRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminBlogRow | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [form, setForm] = useState<BlogFormState>({
    title: "",
    slug: "",
    authorName: defaultAuthor,
    category: "Community",
    excerpt: "",
    content: "",
    coverUrl: "",
    tags: "",
    published: false,
  });

  const counts = useMemo(() => {
    const published = posts.filter((p) => p.published).length;
    return {
      all: posts.length,
      published,
      draft: posts.length - published,
    };
  }, [posts]);

  const [page, setPage] = useState(1);
  const pageSize = 12;

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (filter === "PUBLISHED" && !post.published) return false;
      if (filter === "DRAFT" && post.published) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.authorName.toLowerCase().includes(q)
      );
    });
  }, [posts, query, filter]);

  const safePage = Math.min(page, Math.max(1, Math.ceil(filteredPosts.length / pageSize)));
  const paginatedPosts = useMemo(
    () => filteredPosts.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filteredPosts, safePage]
  );

  const openCreateModal = () => {
    setError(null);
    setModalError(null);
    setSuccess(null);
    setEditingPost(null);
    setSlugTouched(false);
    setForm({
      title: "",
      slug: "",
      authorName: defaultAuthor,
      category: "Community",
      excerpt: "",
      content: "",
      coverUrl: "",
      tags: "",
      published: false,
    });
    setModalMode("create");
  };

  const openEditModal = (post: AdminBlogRow) => {
    setError(null);
    setModalError(null);
    setSuccess(null);
    setEditingPost(post);
    setSlugTouched(true);
    setForm({
      title: post.title,
      slug: post.slug,
      authorName: post.authorName,
      category: post.category,
      excerpt: post.excerpt,
      content: post.content,
      coverUrl: post.coverUrl ?? "",
      tags: parseTagsToCsv(post.tags),
      published: post.published,
    });
    setModalMode("edit");
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingPost(null);
    setModalError(null);
  };

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: modalMode === "create" && !slugTouched ? slugifyTitle(title) : prev.slug,
    }));
  };

  const submitBlogForm = (desiredPublished: boolean) => {
    setModalError(null);
    setError(null);
    setSuccess(null);

    if (!form.title.trim() || !form.authorName.trim() || !form.category.trim() || !form.excerpt.trim() || !form.content.trim()) {
      setModalError("Please fill in all required fields (title, author, category, excerpt, and content).");
      return;
    }

    const effectiveSlug = (form.slug.trim() || slugifyTitle(form.title));
    if (!effectiveSlug) {
      setModalError("Please provide a valid URL slug.");
      return;
    }

    startTransition(async () => {
      const payload = {
        title: form.title,
        slug: effectiveSlug,
        authorName: form.authorName,
        category: form.category,
        excerpt: form.excerpt,
        content: form.content,
        coverUrl: form.coverUrl || null,
        tags: form.tags,
        published: desiredPublished,
      };

      if (modalMode === "create") {
        const res = await createBlogPost(payload);
        if ("error" in res && res.error) {
          setModalError(res.error);
          return;
        }
        if ("post" in res && res.post) {
          setPosts((prev) => [res.post as AdminBlogRow, ...prev]);
        }
        setSuccess(
          desiredPublished
            ? `Blog "${form.title.trim()}" created and published.`
            : `Draft "${form.title.trim()}" saved successfully.`
        );
        closeModal();
        router.refresh();
      } else if (modalMode === "edit" && editingPost) {
        const res = await updateBlogPost(editingPost.id, payload);
        if ("error" in res && res.error) {
          setModalError(res.error);
          return;
        }
        if ("post" in res && res.post) {
          const updated = res.post as AdminBlogRow;
          setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        }
        setSuccess(`Blog "${form.title.trim()}" updated successfully.`);
        closeModal();
        router.refresh();
      }
    });
  };

  const handleTogglePublish = (post: AdminBlogRow) => {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await toggleBlogPublish(post.id);
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      const nextPublished = "published" in res && typeof res.published === "boolean"
        ? res.published
        : !post.published;

      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? {
                ...p,
                published: nextPublished,
                updatedAt: new Date().toISOString(),
              }
            : p
        )
      );
      setSuccess(
        nextPublished
          ? `Published "${post.title}" to the public blog.`
          : `Unpublished "${post.title}" back to draft.`
      );
      router.refresh();
    });
  };

  const confirmDeletePost = () => {
    if (!deleteTarget) return;
    setError(null);
    setSuccess(null);

    const target = deleteTarget;
    startTransition(async () => {
      const res = await deleteBlogPost(target.id);
      if ("error" in res && res.error) {
        setError(res.error);
        setDeleteTarget(null);
        return;
      }
      setPosts((prev) => prev.filter((p) => p.id !== target.id));
      setDeleteTarget(null);
      setSuccess(`Removed blog "${target.title}".`);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sora text-2xl font-bold text-white flex items-center gap-2">
            <BookOpen className="text-[var(--ch-gold-500)]" /> Blog &amp; Content Management
          </h1>
          <p className="text-gray-400 text-xs mt-1">
            {canPublish
              ? "Super Admin & Admin: create, edit, publish, unpublish, and manage community blog articles."
              : "Content Admin: write articles, edit drafts, and prepare posts for Admin or Super Admin publication."}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Link
            href="/blog"
            className="text-xs font-semibold text-[var(--ch-gold-400)] hover:text-white transition-colors"
          >
            View Public Blog &rarr;
          </Link>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] transition-colors"
          >
            <Plus size={15} /> Create New Blog
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs flex items-center gap-2" role="alert">
          <AlertCircle size={15} className="shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle size={15} className="shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Search & Status Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" size={15} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by blog title or author..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0D0D1F] border border-[var(--ch-border)] text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[var(--ch-gold-500)]"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          {(
            [
              { key: "ALL", label: `All (${counts.all})` },
              { key: "PUBLISHED", label: `Published (${counts.published})` },
              { key: "DRAFT", label: `Draft (${counts.draft})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-2 rounded-xl font-semibold transition-colors ${
                filter === tab.key
                  ? "bg-[var(--ch-gold-500)] text-black"
                  : "bg-[#0D0D1F] text-gray-400 border border-[var(--ch-border)] hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Blogs Table */}
      <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#14142B] text-gray-400 uppercase tracking-wider text-[10px] font-bold border-b border-[var(--ch-border)]">
              <tr>
                <th className="px-6 py-4">Title</th>
                <th className="px-6 py-4">Author</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Created Date</th>
                <th className="px-6 py-4">Updated Date</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ch-border)]">
              {paginatedPosts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-500">
                    No blog posts match your current search or filter.
                  </td>
                </tr>
              ) : (
                paginatedPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 max-w-xs">
                      <span className="font-semibold text-white block text-sm truncate">
                        {post.title}
                      </span>
                      <span className="text-gray-500 text-[11px] font-mono block truncate">
                        /blog/{post.slug}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-300 whitespace-nowrap">
                      {post.authorName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-900/30 text-blue-300 border border-blue-500/30 text-[10px] font-bold">
                        {post.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-400 whitespace-nowrap">
                      {formatDate(post.createdAt)}
                    </td>
                    <td className="px-6 py-4 text-gray-400 whitespace-nowrap">
                      {formatDate(post.updatedAt)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          post.published
                            ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30"
                            : "bg-yellow-950/60 text-yellow-300 border border-yellow-500/30"
                        }`}
                      >
                        {post.published ? (
                          <>
                            <CheckCircle size={11} /> Published
                          </>
                        ) : (
                          <>
                            <Clock size={11} /> Draft
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        {/* View (public link if published, preview modal if draft) */}
                        {post.published ? (
                          <Link
                            href={`/blog/${post.slug}`}
                            target="_blank"
                            className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white transition-colors inline-flex items-center gap-1"
                            title="View published blog"
                          >
                            <Eye size={12} /> View
                          </Link>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setPreviewPost(post)}
                            className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white transition-colors inline-flex items-center gap-1"
                            title="Preview draft"
                          >
                            <Eye size={12} /> View
                          </button>
                        )}

                        {/* Edit */}
                        <button
                          type="button"
                          onClick={() => openEditModal(post)}
                          disabled={isPending}
                          className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white transition-colors inline-flex items-center gap-1 disabled:opacity-40"
                          title="Edit blog"
                        >
                          <Edit2 size={12} /> Edit
                        </button>

                        {/* Publish / Unpublish (Admin & Super Admin ONLY) */}
                        {canPublish && (
                          <button
                            type="button"
                            onClick={() => handleTogglePublish(post)}
                            disabled={isPending}
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors disabled:opacity-40 inline-flex items-center gap-1 ${
                              post.published
                                ? "border-yellow-500/30 text-yellow-300 hover:bg-yellow-500/10"
                                : "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
                            }`}
                          >
                            <Send size={11} />
                            {post.published ? "Unpublish" : "Publish"}
                          </button>
                        )}

                        {/* Remove (Admin & Super Admin ONLY) */}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(post)}
                            disabled={isPending}
                            className="px-2.5 py-1 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors inline-flex items-center gap-1 disabled:opacity-40"
                            title="Remove blog"
                          >
                            <Trash2 size={12} /> Remove
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={safePage}
          pageSize={pageSize}
          totalItems={filteredPosts.length}
          onPageChange={setPage}
        />
      </div>

      {/* Create / Edit Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-[#0D0D1F] border border-[var(--ch-gold-500)]/40 p-6 text-white shadow-2xl my-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="font-sora text-lg font-bold flex items-center gap-2">
                  <BookOpen className="text-[var(--ch-gold-500)]" size={18} />
                  {modalMode === "create" ? "Create New Blog Post" : "Edit Blog Post"}
                </h2>
                <p className="text-gray-400 text-xs mt-0.5">
                  {modalMode === "create"
                    ? "Compose a new article and save it as a draft or publish."
                    : `Editing "${editingPost?.title}"`}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5"
              >
                <X size={18} />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs flex items-center gap-2" role="alert">
                <AlertCircle size={14} className="shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitBlogForm(canPublish ? form.published : editingPost?.published ?? false);
              }}
              className="space-y-4"
            >
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">Blog Title *</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Getting Started with Next.js 15"
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">Slug *</label>
                  <input
                    type="text"
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm({ ...form, slug: e.target.value });
                    }}
                    placeholder="e.g. getting-started-with-nextjs-15"
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs font-mono text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">Author *</label>
                  <input
                    type="text"
                    required
                    value={form.authorName}
                    onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                    placeholder="Author name"
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">Category *</label>
                  <input
                    type="text"
                    required
                    list="blog-categories-list"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g. Community"
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                  <datalist id="blog-categories-list">
                    {DEFAULT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">Cover Image URL</label>
                  <input
                    type="text"
                    value={form.coverUrl}
                    onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                    placeholder="https://... or /image/..."
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={form.tags}
                    onChange={(e) => setForm({ ...form, tags: e.target.value })}
                    placeholder="e.g. nextjs, react, typescript"
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Short Description / Excerpt *</label>
                <textarea
                  required
                  rows={2}
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  placeholder="Brief 1-2 sentence summary displayed on the blog listing page..."
                  className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Blog Content *</label>
                <textarea
                  required
                  rows={7}
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  placeholder="Write the full article content here..."
                  className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)] font-mono leading-relaxed"
                />
              </div>

              {/* Publication Status Control */}
              {canPublish ? (
                <div className="rounded-xl bg-[#05050F] border border-[var(--ch-border)] p-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-gray-300 font-semibold">Publication Status</span>
                  <div className="flex items-center gap-4 text-xs">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="blogPublishedStatus"
                        checked={!form.published}
                        onChange={() => setForm({ ...form, published: false })}
                      />
                      <span>Draft (Hidden)</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="blogPublishedStatus"
                        checked={form.published}
                        onChange={() => setForm({ ...form, published: true })}
                      />
                      <span className="text-emerald-300 font-semibold">Published (Live)</span>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-blue-950/30 border border-blue-500/30 p-3 text-[11px] text-blue-200">
                  Content Editor permissions: New posts are saved as <strong>Draft</strong>. Publishing and unpublishing require Admin or Super Admin approval.
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-3 pt-3 border-t border-[var(--ch-border)]">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </button>

                {canPublish ? (
                  <>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => submitBlogForm(false)}
                      className="px-4 py-2 rounded-lg font-semibold text-xs border border-white/15 text-gray-200 hover:border-[var(--ch-gold-500)] disabled:opacity-50"
                    >
                      {isPending ? "Saving..." : "Save as Draft"}
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="px-5 py-2 rounded-lg font-bold text-xs text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] disabled:opacity-50"
                    >
                      {isPending
                        ? "Saving..."
                        : modalMode === "create"
                        ? form.published
                          ? "Publish Blog"
                          : "Save Blog"
                        : "Save Changes"}
                    </button>
                  </>
                ) : (
                  <button
                    type="submit"
                    disabled={isPending}
                    className="px-5 py-2 rounded-lg font-bold text-xs text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] disabled:opacity-50"
                  >
                    {isPending
                      ? "Saving..."
                      : modalMode === "create"
                      ? "Save as Draft"
                      : editingPost?.published
                      ? "Save Changes"
                      : "Save Draft"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Draft Preview Modal */}
      {previewPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-6 text-white shadow-2xl my-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-yellow-950/60 text-yellow-300 border border-yellow-500/30 mb-2">
                  Draft Preview &bull; {previewPost.category}
                </span>
                <h2 className="font-sora text-xl font-bold text-white">{previewPost.title}</h2>
                <p className="text-xs text-gray-400 mt-1">
                  By {previewPost.authorName} &bull; {previewPost.readMinutes} min read
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewPost(null)}
                aria-label="Close preview"
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-gray-400 italic mb-4 pb-4 border-b border-[var(--ch-border)]">
              {previewPost.excerpt}
            </p>
            <div className="text-sm text-gray-200 leading-relaxed whitespace-pre-wrap max-h-[50vh] overflow-y-auto">
              {previewPost.content}
            </div>
          </div>
        </div>
      )}

      {/* Remove Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0D0D1F] border border-red-500/40 p-6 text-white shadow-2xl">
            <h2 className="font-sora text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Trash2 className="text-red-400" size={18} /> Remove Blog Post?
            </h2>
            <p className="text-xs text-gray-300 leading-relaxed mb-4">
              You are about to permanently remove{" "}
              <strong className="text-white">&ldquo;{deleteTarget.title}&rdquo;</strong>{" "}
              (<span className="font-mono text-gray-400">/blog/{deleteTarget.slug}</span>).
              This action cannot be undone and the post will no longer be accessible.
            </p>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--ch-border)]">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={isPending}
                className="px-4 py-2 rounded-lg text-xs text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeletePost}
                disabled={isPending}
                className="px-4 py-2 rounded-lg font-bold text-xs text-white bg-red-600 hover:bg-red-500 disabled:opacity-50"
              >
                {isPending ? "Removing..." : "Confirm Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
