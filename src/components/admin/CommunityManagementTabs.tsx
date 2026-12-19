"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Briefcase,
  CheckCircle,
  Clock,
  Edit2,
  ExternalLink,
  Eye,
  MessageSquareQuote,
  Plus,
  Rocket,
  Search,
  Send,
  Star,
  Trash2,
  Trophy,
  Users,
  X,
} from "lucide-react";
import {
  createSuccessStory,
  createTestimonial,
  deleteSuccessStory,
  deleteTestimonial,
  toggleSuccessStoryPublish,
  toggleTestimonialPublish,
  updateSuccessStory,
  updateTestimonial,
} from "@/actions";
import { PaginationBar } from "@/components/admin/PaginationBar";

export interface AdminTestimonialRow {
  id: string;
  authorName: string;
  authorRole: string;
  quote: string;
  rating: number;
  avatarUrl: string | null;
  published: boolean;
  createdAt: string;
}

export interface AdminSuccessStoryRow {
  id: string;
  title: string;
  summary: string;
  iconKey: string;
  imageUrl: string | null;
  linkUrl: string | null;
  published: boolean;
  createdAt: string;
}

type ActiveTab = "testimonials" | "stories";
type PublishFilter = "ALL" | "PUBLISHED" | "DRAFT";

const STORY_ICONS = [
  { value: "trophy", label: "Trophy", Icon: Trophy },
  { value: "rocket", label: "Rocket", Icon: Rocket },
  { value: "users", label: "Users / Community", Icon: Users },
  { value: "briefcase", label: "Career / Briefcase", Icon: Briefcase },
];

function getStoryIcon(iconKey: string) {
  return STORY_ICONS.find((i) => i.value === iconKey)?.Icon ?? Trophy;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function CommunityManagementTabs({
  initialTestimonials,
  initialStories,
  canPublish,
  canDelete,
}: {
  initialTestimonials: AdminTestimonialRow[];
  initialStories: AdminSuccessStoryRow[];
  canPublish: boolean;
  canDelete: boolean;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ActiveTab>("testimonials");

  const [testimonials, setTestimonials] =
    useState<AdminTestimonialRow[]>(initialTestimonials);
  const [stories, setStories] = useState<AdminSuccessStoryRow[]>(initialStories);

  const [tQuery, setTQuery] = useState("");
  const [tFilter, setTFilter] = useState<PublishFilter>("ALL");

  const [sQuery, setSQuery] = useState("");
  const [sFilter, setSFilter] = useState<PublishFilter>("ALL");

  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Testimonial Modal state
  const [tModalMode, setTModalMode] = useState<"create" | "edit" | null>(null);
  const [editingTestimonial, setEditingTestimonial] =
    useState<AdminTestimonialRow | null>(null);
  const [tForm, setTForm] = useState({
    authorName: "",
    authorRole: "",
    quote: "",
    rating: 5,
    avatarUrl: "",
    published: false,
  });
  const [viewTestimonial, setViewTestimonial] =
    useState<AdminTestimonialRow | null>(null);
  const [deleteTestimonialTarget, setDeleteTestimonialTarget] =
    useState<AdminTestimonialRow | null>(null);

  // Success Story Modal state
  const [sModalMode, setSModalMode] = useState<"create" | "edit" | null>(null);
  const [editingStory, setEditingStory] = useState<AdminSuccessStoryRow | null>(null);
  const [sForm, setSForm] = useState({
    title: "",
    summary: "",
    iconKey: "trophy",
    imageUrl: "",
    linkUrl: "",
    published: false,
  });
  const [viewStory, setViewStory] = useState<AdminSuccessStoryRow | null>(null);
  const [deleteStoryTarget, setDeleteStoryTarget] =
    useState<AdminSuccessStoryRow | null>(null);

  const [tPage, setTPage] = useState(1);
  const [sPage, setSPage] = useState(1);
  const pageSize = 12;

  const filteredTestimonials = useMemo(() => {
    const q = tQuery.trim().toLowerCase();
    return testimonials.filter((t) => {
      if (tFilter === "PUBLISHED" && !t.published) return false;
      if (tFilter === "DRAFT" && t.published) return false;
      if (!q) return true;
      return (
        t.authorName.toLowerCase().includes(q) ||
        t.authorRole.toLowerCase().includes(q) ||
        t.quote.toLowerCase().includes(q)
      );
    });
  }, [testimonials, tQuery, tFilter]);

  const safeTPage = Math.min(tPage, Math.max(1, Math.ceil(filteredTestimonials.length / pageSize)));
  const paginatedTestimonials = useMemo(
    () => filteredTestimonials.slice((safeTPage - 1) * pageSize, safeTPage * pageSize),
    [filteredTestimonials, safeTPage]
  );

  const filteredStories = useMemo(() => {
    const q = sQuery.trim().toLowerCase();
    return stories.filter((s) => {
      if (sFilter === "PUBLISHED" && !s.published) return false;
      if (sFilter === "DRAFT" && s.published) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
      );
    });
  }, [stories, sQuery, sFilter]);

  const safeSPage = Math.min(sPage, Math.max(1, Math.ceil(filteredStories.length / pageSize)));
  const paginatedStories = useMemo(
    () => filteredStories.slice((safeSPage - 1) * pageSize, safeSPage * pageSize),
    [filteredStories, safeSPage]
  );

  // ── Testimonial handlers ────────────────────────────────────────────────────

  const openCreateTestimonial = () => {
    setError(null);
    setModalError(null);
    setSuccess(null);
    setEditingTestimonial(null);
    setTForm({
      authorName: "",
      authorRole: "",
      quote: "",
      rating: 5,
      avatarUrl: "",
      published: false,
    });
    setTModalMode("create");
  };

  const openEditTestimonial = (t: AdminTestimonialRow) => {
    setError(null);
    setModalError(null);
    setSuccess(null);
    setEditingTestimonial(t);
    setTForm({
      authorName: t.authorName,
      authorRole: t.authorRole,
      quote: t.quote,
      rating: t.rating,
      avatarUrl: t.avatarUrl ?? "",
      published: t.published,
    });
    setTModalMode("edit");
  };

  const submitTestimonial = (desiredPublished: boolean) => {
    setModalError(null);
    setError(null);
    setSuccess(null);

    if (!tForm.authorName.trim() || !tForm.quote.trim()) {
      setModalError("Author name and testimonial content are required.");
      return;
    }

    startTransition(async () => {
      const payload = {
        authorName: tForm.authorName,
        authorRole: tForm.authorRole || null,
        quote: tForm.quote,
        rating: Number(tForm.rating),
        avatarUrl: tForm.avatarUrl || null,
        published: desiredPublished,
      };

      if (tModalMode === "create") {
        const res = await createTestimonial(payload);
        if ("error" in res && res.error) {
          setModalError(res.error);
          return;
        }
        if ("testimonial" in res && res.testimonial) {
          const created: AdminTestimonialRow = {
            ...res.testimonial,
            createdAt: new Date(res.testimonial.createdAt).toISOString(),
          };
          setTestimonials((prev) => [created, ...prev]);
        }
        setSuccess(
          desiredPublished
            ? `Published testimonial from ${tForm.authorName.trim()}.`
            : `Saved testimonial draft from ${tForm.authorName.trim()}.`
        );
        setTModalMode(null);
        router.refresh();
      } else if (tModalMode === "edit" && editingTestimonial) {
        const res = await updateTestimonial(editingTestimonial.id, payload);
        if ("error" in res && res.error) {
          setModalError(res.error);
          return;
        }
        if ("testimonial" in res && res.testimonial) {
          const updated: AdminTestimonialRow = {
            ...res.testimonial,
            createdAt: new Date(res.testimonial.createdAt).toISOString(),
          };
          setTestimonials((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
        }
        setSuccess(`Updated testimonial from ${tForm.authorName.trim()}.`);
        setTModalMode(null);
        setEditingTestimonial(null);
        router.refresh();
      }
    });
  };

  const handleToggleTestimonialPublish = (t: AdminTestimonialRow) => {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await toggleTestimonialPublish(t.id);
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      const nextPub =
        "published" in res && typeof res.published === "boolean"
          ? res.published
          : !t.published;
      setTestimonials((prev) =>
        prev.map((item) => (item.id === t.id ? { ...item, published: nextPub } : item))
      );
      setSuccess(
        nextPub
          ? `Published testimonial by ${t.authorName}.`
          : `Unpublished testimonial by ${t.authorName}.`
      );
      router.refresh();
    });
  };

  const confirmDeleteTestimonial = () => {
    if (!deleteTestimonialTarget) return;
    const target = deleteTestimonialTarget;
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await deleteTestimonial(target.id);
      if ("error" in res && res.error) {
        setError(res.error);
        setDeleteTestimonialTarget(null);
        return;
      }
      setTestimonials((prev) => prev.filter((t) => t.id !== target.id));
      setDeleteTestimonialTarget(null);
      setSuccess(`Deleted testimonial by ${target.authorName}.`);
      router.refresh();
    });
  };

  // ── Success Story handlers ──────────────────────────────────────────────────

  const openCreateStory = () => {
    setError(null);
    setModalError(null);
    setSuccess(null);
    setEditingStory(null);
    setSForm({
      title: "",
      summary: "",
      iconKey: "trophy",
      imageUrl: "",
      linkUrl: "",
      published: false,
    });
    setSModalMode("create");
  };

  const openEditStory = (s: AdminSuccessStoryRow) => {
    setError(null);
    setModalError(null);
    setSuccess(null);
    setEditingStory(s);
    setSForm({
      title: s.title,
      summary: s.summary,
      iconKey: s.iconKey || "trophy",
      imageUrl: s.imageUrl ?? "",
      linkUrl: s.linkUrl ?? "",
      published: s.published,
    });
    setSModalMode("edit");
  };

  const submitStory = (desiredPublished: boolean) => {
    setModalError(null);
    setError(null);
    setSuccess(null);

    if (!sForm.title.trim() || !sForm.summary.trim()) {
      setModalError("Story title and summary are required.");
      return;
    }

    startTransition(async () => {
      const payload = {
        title: sForm.title,
        summary: sForm.summary,
        iconKey: sForm.iconKey,
        imageUrl: sForm.imageUrl || null,
        linkUrl: sForm.linkUrl || null,
        published: desiredPublished,
      };

      if (sModalMode === "create") {
        const res = await createSuccessStory(payload);
        if ("error" in res && res.error) {
          setModalError(res.error);
          return;
        }
        if ("story" in res && res.story) {
          const created: AdminSuccessStoryRow = {
            ...res.story,
            createdAt: new Date(res.story.createdAt).toISOString(),
          };
          setStories((prev) => [created, ...prev]);
        }
        setSuccess(
          desiredPublished
            ? `Published success story "${sForm.title.trim()}".`
            : `Saved success story draft "${sForm.title.trim()}".`
        );
        setSModalMode(null);
        router.refresh();
      } else if (sModalMode === "edit" && editingStory) {
        const res = await updateSuccessStory(editingStory.id, payload);
        if ("error" in res && res.error) {
          setModalError(res.error);
          return;
        }
        if ("story" in res && res.story) {
          const updated: AdminSuccessStoryRow = {
            ...res.story,
            createdAt: new Date(res.story.createdAt).toISOString(),
          };
          setStories((prev) =>
            prev.map((item) => (item.id === updated.id ? updated : item))
          );
        }
        setSuccess(`Updated success story "${sForm.title.trim()}".`);
        setSModalMode(null);
        setEditingStory(null);
        router.refresh();
      }
    });
  };

  const handleToggleStoryPublish = (s: AdminSuccessStoryRow) => {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await toggleSuccessStoryPublish(s.id);
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      const nextPub =
        "published" in res && typeof res.published === "boolean"
          ? res.published
          : !s.published;
      setStories((prev) =>
        prev.map((item) => (item.id === s.id ? { ...item, published: nextPub } : item))
      );
      setSuccess(
        nextPub
          ? `Published success story "${s.title}".`
          : `Unpublished success story "${s.title}".`
      );
      router.refresh();
    });
  };

  const confirmDeleteStory = () => {
    if (!deleteStoryTarget) return;
    const target = deleteStoryTarget;
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await deleteSuccessStory(target.id);
      if ("error" in res && res.error) {
        setError(res.error);
        setDeleteStoryTarget(null);
        return;
      }
      setStories((prev) => prev.filter((s) => s.id !== target.id));
      setDeleteStoryTarget(null);
      setSuccess(`Deleted success story "${target.title}".`);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sora text-2xl font-bold text-white flex items-center gap-2">
            <MessageSquareQuote className="text-[var(--ch-gold-500)]" /> Testimonials &amp; Success Stories
          </h1>
          <p className="text-gray-400 text-xs mt-1">
            {canPublish
              ? "Super Admin & Admin: create, edit, publish, unpublish, and delete member testimonials and success stories."
              : "Content Admin: compose and edit testimonial and success story drafts for Admin or Super Admin publication."}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Link
            href="/testimonials"
            className="text-xs font-semibold text-[var(--ch-gold-400)] hover:text-white transition-colors"
          >
            View Public Page &rarr;
          </Link>
          <button
            type="button"
            onClick={
              activeTab === "testimonials" ? openCreateTestimonial : openCreateStory
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] transition-colors"
          >
            <Plus size={15} />
            {activeTab === "testimonials" ? "Add Testimonial" : "Add Success Story"}
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--ch-border)] pb-3">
        <button
          type="button"
          onClick={() => {
            setError(null);
            setSuccess(null);
            setActiveTab("testimonials");
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "testimonials"
              ? "bg-[var(--ch-gold-500)] text-black"
              : "bg-[#0D0D1F] text-gray-300 border border-[var(--ch-border)] hover:text-white"
          }`}
        >
          Testimonials ({testimonials.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setSuccess(null);
            setActiveTab("stories");
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
            activeTab === "stories"
              ? "bg-[var(--ch-gold-500)] text-black"
              : "bg-[#0D0D1F] text-gray-300 border border-[var(--ch-border)] hover:text-white"
          }`}
        >
          Success Stories ({stories.length})
        </button>
      </div>

      {/* Feedback Alerts */}
      {error && (
        <div
          className="p-3.5 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs flex items-center gap-2"
          role="alert"
        >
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

      {/* ────────────────── TESTIMONIALS SECTION ────────────────── */}
      {activeTab === "testimonials" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
                size={15}
              />
              <input
                type="text"
                value={tQuery}
                onChange={(e) => setTQuery(e.target.value)}
                placeholder="Search testimonials by author, role, or quote..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0D0D1F] border border-[var(--ch-border)] text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[var(--ch-gold-500)]"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              {(["ALL", "PUBLISHED", "DRAFT"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTFilter(key)}
                  className={`px-3.5 py-2 rounded-xl font-semibold transition-colors ${
                    tFilter === key
                      ? "bg-[var(--ch-gold-500)] text-black"
                      : "bg-[#0D0D1F] text-gray-400 border border-[var(--ch-border)] hover:text-white"
                  }`}
                >
                  {key === "ALL" ? "All" : key === "PUBLISHED" ? "Published" : "Draft"}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#14142B] text-gray-400 uppercase tracking-wider text-[10px] font-bold border-b border-[var(--ch-border)]">
                  <tr>
                    <th className="px-5 py-4">Author</th>
                    <th className="px-5 py-4">Designation / Role</th>
                    <th className="px-5 py-4">Testimonial</th>
                    <th className="px-5 py-4">Rating</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Created</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ch-border)]">
                  {paginatedTestimonials.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-10 text-center text-gray-500">
                        No testimonials match your current search or filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedTestimonials.map((t) => (
                      <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-5 py-4 font-semibold text-white whitespace-nowrap">
                          {t.authorName}
                        </td>
                        <td className="px-5 py-4 text-gray-300 whitespace-nowrap">
                          {t.authorRole}
                        </td>
                        <td className="px-5 py-4 text-gray-400 max-w-sm">
                          <span className="line-clamp-2">&ldquo;{t.quote}&rdquo;</span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: t.rating }).map((_, idx) => (
                              <Star
                                key={idx}
                                size={12}
                                className="fill-[var(--ch-gold-500)] text-[var(--ch-gold-500)]"
                              />
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              t.published
                                ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30"
                                : "bg-yellow-950/60 text-yellow-300 border border-yellow-500/30"
                            }`}
                          >
                            {t.published ? (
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
                        <td className="px-5 py-4 text-gray-400 whitespace-nowrap">
                          {formatDate(t.createdAt)}
                        </td>
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setViewTestimonial(t)}
                              className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white inline-flex items-center gap-1"
                            >
                              <Eye size={12} /> View
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditTestimonial(t)}
                              disabled={isPending}
                              className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white inline-flex items-center gap-1 disabled:opacity-40"
                            >
                              <Edit2 size={12} /> Edit
                            </button>
                            {canPublish && (
                              <button
                                type="button"
                                onClick={() => handleToggleTestimonialPublish(t)}
                                disabled={isPending}
                                className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 disabled:opacity-40 ${
                                  t.published
                                    ? "border-yellow-500/30 text-yellow-300 hover:bg-yellow-500/10"
                                    : "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
                                }`}
                              >
                                <Send size={11} />
                                {t.published ? "Unpublish" : "Publish"}
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setDeleteTestimonialTarget(t)}
                                disabled={isPending}
                                className="px-2.5 py-1 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 inline-flex items-center gap-1 disabled:opacity-40"
                              >
                                <Trash2 size={12} /> Delete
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
              page={safeTPage}
              pageSize={pageSize}
              totalItems={filteredTestimonials.length}
              onPageChange={setTPage}
            />
          </div>
        </div>
      )}

      {/* ────────────────── SUCCESS STORIES SECTION ────────────────── */}
      {activeTab === "stories" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
                size={15}
              />
              <input
                type="text"
                value={sQuery}
                onChange={(e) => setSQuery(e.target.value)}
                placeholder="Search success stories by title or summary..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0D0D1F] border border-[var(--ch-border)] text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[var(--ch-gold-500)]"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              {(["ALL", "PUBLISHED", "DRAFT"] as const).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSFilter(key)}
                  className={`px-3.5 py-2 rounded-xl font-semibold transition-colors ${
                    sFilter === key
                      ? "bg-[var(--ch-gold-500)] text-black"
                      : "bg-[#0D0D1F] text-gray-400 border border-[var(--ch-border)] hover:text-white"
                  }`}
                >
                  {key === "ALL" ? "All" : key === "PUBLISHED" ? "Published" : "Draft"}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#14142B] text-gray-400 uppercase tracking-wider text-[10px] font-bold border-b border-[var(--ch-border)]">
                  <tr>
                    <th className="px-5 py-4">Story Title</th>
                    <th className="px-5 py-4">Summary</th>
                    <th className="px-5 py-4">Icon / Media</th>
                    <th className="px-5 py-4">External Link</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Created</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--ch-border)]">
                  {paginatedStories.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-6 py-10 text-center text-gray-500">
                        No success stories match your current search or filter.
                      </td>
                    </tr>
                  ) : (
                    paginatedStories.map((s) => {
                      const StoryIcon = getStoryIcon(s.iconKey);
                      return (
                        <tr key={s.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="px-5 py-4 font-semibold text-white whitespace-nowrap">
                            {s.title}
                          </td>
                          <td className="px-5 py-4 text-gray-400 max-w-sm">
                            <span className="line-clamp-2">{s.summary}</span>
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            {s.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={s.imageUrl}
                                alt={s.title}
                                className="w-9 h-9 rounded-lg object-cover border border-[var(--ch-border)]"
                              />
                            ) : (
                              <span className="w-8 h-8 rounded-lg bg-[var(--ch-gold-500)]/15 border border-[var(--ch-gold-500)]/30 inline-flex items-center justify-center text-[var(--ch-gold-400)]">
                                <StoryIcon size={15} />
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            {s.linkUrl ? (
                              <a
                                href={s.linkUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[var(--ch-gold-400)] hover:underline inline-flex items-center gap-1"
                              >
                                <ExternalLink size={12} /> Open
                              </a>
                            ) : (
                              <span className="text-gray-600">—</span>
                            )}
                          </td>
                          <td className="px-5 py-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                s.published
                                  ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30"
                                  : "bg-yellow-950/60 text-yellow-300 border border-yellow-500/30"
                              }`}
                            >
                              {s.published ? (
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
                          <td className="px-5 py-4 text-gray-400 whitespace-nowrap">
                            {formatDate(s.createdAt)}
                          </td>
                          <td className="px-5 py-4 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setViewStory(s)}
                                className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white inline-flex items-center gap-1"
                              >
                                <Eye size={12} /> View
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditStory(s)}
                                disabled={isPending}
                                className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white inline-flex items-center gap-1 disabled:opacity-40"
                              >
                                <Edit2 size={12} /> Edit
                              </button>
                              {canPublish && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleStoryPublish(s)}
                                  disabled={isPending}
                                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 disabled:opacity-40 ${
                                    s.published
                                      ? "border-yellow-500/30 text-yellow-300 hover:bg-yellow-500/10"
                                      : "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
                                  }`}
                                >
                                  <Send size={11} />
                                  {s.published ? "Unpublish" : "Publish"}
                                </button>
                              )}
                              {canDelete && (
                                <button
                                  type="button"
                                  onClick={() => setDeleteStoryTarget(s)}
                                  disabled={isPending}
                                  className="px-2.5 py-1 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 inline-flex items-center gap-1 disabled:opacity-40"
                                >
                                  <Trash2 size={12} /> Delete
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
            <PaginationBar
              page={safeSPage}
              pageSize={pageSize}
              totalItems={filteredStories.length}
              onPageChange={setSPage}
            />
          </div>
        </div>
      )}

      {/* ────────────────── TESTIMONIAL ADD / EDIT MODAL ────────────────── */}
      {tModalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-[#0D0D1F] border border-[var(--ch-gold-500)]/40 p-6 text-white shadow-2xl my-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="font-sora text-lg font-bold">
                  {tModalMode === "create" ? "Add Testimonial" : "Edit Testimonial"}
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  {tModalMode === "create"
                    ? "Save a member testimonial to the database."
                    : `Editing quote by ${editingTestimonial?.authorName}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTModalMode(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitTestimonial(
                  canPublish ? tForm.published : editingTestimonial?.published ?? false
                );
              }}
              className="space-y-4"
            >
              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Author Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={tForm.authorName}
                    onChange={(e) => setTForm({ ...tForm, authorName: e.target.value })}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Author Role / Designation
                  </label>
                  <input
                    type="text"
                    value={tForm.authorRole}
                    onChange={(e) => setTForm({ ...tForm, authorRole: e.target.value })}
                    placeholder="e.g. SDE-1 at Razorpay"
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Rating (1–5) *
                  </label>
                  <select
                    value={tForm.rating}
                    onChange={(e) =>
                      setTForm({ ...tForm, rating: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>
                        {r} Star{r > 1 ? "s" : ""}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Avatar Image URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={tForm.avatarUrl}
                    onChange={(e) => setTForm({ ...tForm, avatarUrl: e.target.value })}
                    placeholder="https://... or /image/..."
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">
                  Testimonial Content *
                </label>
                <textarea
                  required
                  rows={4}
                  value={tForm.quote}
                  onChange={(e) => setTForm({ ...tForm, quote: e.target.value })}
                  placeholder="Write the member quote..."
                  className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                />
              </div>

              {canPublish ? (
                <div className="rounded-xl bg-[#05050F] border border-[var(--ch-border)] p-3 flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-300">Publication Status</span>
                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={!tForm.published}
                        onChange={() => setTForm({ ...tForm, published: false })}
                      />
                      <span>Draft</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={tForm.published}
                        onChange={() => setTForm({ ...tForm, published: true })}
                      />
                      <span className="text-emerald-300 font-semibold">Published</span>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-blue-950/30 border border-blue-500/30 p-3 text-[11px] text-blue-200">
                  Content Admin permissions: New testimonials are saved as <strong>Draft</strong> for Admin or Super Admin approval.
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--ch-border)]">
                <button
                  type="button"
                  onClick={() => setTModalMode(null)}
                  className="px-4 py-2 rounded-lg text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                {canPublish ? (
                  <>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => submitTestimonial(false)}
                      className="px-4 py-2 rounded-lg font-semibold text-xs border border-white/15 text-gray-200 hover:border-[var(--ch-gold-500)]"
                    >
                      Save as Draft
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="px-5 py-2 rounded-lg font-bold text-xs text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] disabled:opacity-50"
                    >
                      {isPending
                        ? "Saving..."
                        : tModalMode === "create"
                        ? tForm.published
                          ? "Publish"
                          : "Save"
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
                      : tModalMode === "create"
                      ? "Save as Draft"
                      : "Save Changes"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ────────────────── SUCCESS STORY ADD / EDIT MODAL ────────────────── */}
      {sModalMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-[#0D0D1F] border border-[var(--ch-gold-500)]/40 p-6 text-white shadow-2xl my-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="font-sora text-lg font-bold">
                  {sModalMode === "create" ? "Add Success Story" : "Edit Success Story"}
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  {sModalMode === "create"
                    ? "Add a community achievement or outcome story."
                    : `Editing "${editingStory?.title}"`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSModalMode(null)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle size={14} className="shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitStory(
                  canPublish ? sForm.published : editingStory?.published ?? false
                );
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-[11px] text-gray-400 mb-1">
                  Story Title *
                </label>
                <input
                  type="text"
                  required
                  value={sForm.title}
                  onChange={(e) => setSForm({ ...sForm, title: e.target.value })}
                  placeholder="e.g. From 0 to Hired in 90 Days"
                  className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">Summary *</label>
                <textarea
                  required
                  rows={3}
                  value={sForm.summary}
                  onChange={(e) => setSForm({ ...sForm, summary: e.target.value })}
                  placeholder="Describe the member or team outcome..."
                  className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">Icon</label>
                  <select
                    value={sForm.iconKey}
                    onChange={(e) => setSForm({ ...sForm, iconKey: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white"
                  >
                    {STORY_ICONS.map((ic) => (
                      <option key={ic.value} value={ic.value}>
                        {ic.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Image URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={sForm.imageUrl}
                    onChange={(e) => setSForm({ ...sForm, imageUrl: e.target.value })}
                    placeholder="https://... or /image/..."
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-gray-400 mb-1">
                  External Project / Story URL (Optional)
                </label>
                <input
                  type="text"
                  value={sForm.linkUrl}
                  onChange={(e) => setSForm({ ...sForm, linkUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                />
              </div>

              {canPublish ? (
                <div className="rounded-xl bg-[#05050F] border border-[var(--ch-border)] p-3 flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-300">Publication Status</span>
                  <div className="flex items-center gap-4">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={!sForm.published}
                        onChange={() => setSForm({ ...sForm, published: false })}
                      />
                      <span>Draft</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        checked={sForm.published}
                        onChange={() => setSForm({ ...sForm, published: true })}
                      />
                      <span className="text-emerald-300 font-semibold">Published</span>
                    </label>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-blue-950/30 border border-blue-500/30 p-3 text-[11px] text-blue-200">
                  Content Admin permissions: New stories are saved as <strong>Draft</strong> for Admin or Super Admin approval.
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--ch-border)]">
                <button
                  type="button"
                  onClick={() => setSModalMode(null)}
                  className="px-4 py-2 rounded-lg text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                {canPublish ? (
                  <>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => submitStory(false)}
                      className="px-4 py-2 rounded-lg font-semibold text-xs border border-white/15 text-gray-200 hover:border-[var(--ch-gold-500)]"
                    >
                      Save as Draft
                    </button>
                    <button
                      type="submit"
                      disabled={isPending}
                      className="px-5 py-2 rounded-lg font-bold text-xs text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] disabled:opacity-50"
                    >
                      {isPending
                        ? "Saving..."
                        : sModalMode === "create"
                        ? sForm.published
                          ? "Publish"
                          : "Save"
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
                      : sModalMode === "create"
                      ? "Save as Draft"
                      : "Save Changes"}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Testimonial Modal */}
      {viewTestimonial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-6 text-white shadow-2xl space-y-3">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-sora font-bold text-lg">{viewTestimonial.authorName}</h3>
                <p className="text-xs text-[var(--ch-gold-400)]">{viewTestimonial.authorRole}</p>
              </div>
              <button
                type="button"
                onClick={() => setViewTestimonial(null)}
                className="p-1 text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex gap-0.5">
              {Array.from({ length: viewTestimonial.rating }).map((_, idx) => (
                <Star
                  key={idx}
                  size={14}
                  className="fill-[var(--ch-gold-500)] text-[var(--ch-gold-500)]"
                />
              ))}
            </div>
            <p className="text-xs text-gray-200 leading-relaxed">
              &ldquo;{viewTestimonial.quote}&rdquo;
            </p>
          </div>
        </div>
      )}

      {/* View Story Modal */}
      {viewStory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-6 text-white shadow-2xl space-y-3">
            <div className="flex items-start justify-between">
              <h3 className="font-sora font-bold text-lg">{viewStory.title}</h3>
              <button
                type="button"
                onClick={() => setViewStory(null)}
                className="p-1 text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            {viewStory.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={viewStory.imageUrl}
                alt={viewStory.title}
                className="w-full max-h-44 object-cover rounded-xl border border-[var(--ch-border)]"
              />
            )}
            <p className="text-xs text-gray-300 leading-relaxed">{viewStory.summary}</p>
            {viewStory.linkUrl && (
              <a
                href={viewStory.linkUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-[var(--ch-gold-400)] hover:underline"
              >
                <ExternalLink size={13} /> Open External Link
              </a>
            )}
          </div>
        </div>
      )}

      {/* Delete Testimonial Confirmation */}
      {deleteTestimonialTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0D0D1F] border border-red-500/40 p-6 text-white shadow-2xl">
            <h2 className="font-sora text-lg font-bold mb-2 flex items-center gap-2">
              <Trash2 className="text-red-400" size={18} /> Delete Testimonial?
            </h2>
            <p className="text-xs text-gray-300 mb-4">
              Permanently remove the testimonial from{" "}
              <strong className="text-white">{deleteTestimonialTarget.authorName}</strong>?
            </p>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--ch-border)]">
              <button
                type="button"
                onClick={() => setDeleteTestimonialTarget(null)}
                className="px-4 py-2 rounded-lg text-xs text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteTestimonial}
                disabled={isPending}
                className="px-4 py-2 rounded-lg font-bold text-xs text-white bg-red-600 hover:bg-red-500 disabled:opacity-50"
              >
                {isPending ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Story Confirmation */}
      {deleteStoryTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0D0D1F] border border-red-500/40 p-6 text-white shadow-2xl">
            <h2 className="font-sora text-lg font-bold mb-2 flex items-center gap-2">
              <Trash2 className="text-red-400" size={18} /> Delete Success Story?
            </h2>
            <p className="text-xs text-gray-300 mb-4">
              Permanently remove{" "}
              <strong className="text-white">&ldquo;{deleteStoryTarget.title}&rdquo;</strong>?
            </p>
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--ch-border)]">
              <button
                type="button"
                onClick={() => setDeleteStoryTarget(null)}
                className="px-4 py-2 rounded-lg text-xs text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteStory}
                disabled={isPending}
                className="px-4 py-2 rounded-lg font-bold text-xs text-white bg-red-600 hover:bg-red-500 disabled:opacity-50"
              >
                {isPending ? "Deleting..." : "Confirm Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

