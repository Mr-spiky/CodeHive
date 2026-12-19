"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle,
  Edit2,
  ExternalLink,
  Eye,
  Globe,
  Handshake,
  Instagram,
  Linkedin,
  Plus,
  Search,
  Star,
  Trash2,
  Twitter,
  X,
  XCircle,
} from "lucide-react";
import {
  createPartner,
  deletePartner,
  togglePartnerFeatured,
  togglePartnerStatus,
  updatePartner,
  updatePartnerOrder,
} from "@/actions";
import { PaginationBar } from "@/components/admin/PaginationBar";

export interface AdminPartnerRow {
  id: string;
  slug: string | null;
  name: string;
  category: string;
  shortDescription: string | null;
  description: string | null;
  logoUrl: string;
  coverUrl: string | null;
  website: string | null;
  linkedin: string | null;
  instagram: string | null;
  twitter: string | null;
  sortOrder: number;
  featured: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const DEFAULT_CATEGORIES = [
  "Community Partner",
  "Technical Sponsor",
  "Educational Platform",
  "Hiring Partner",
  "Ecosystem Partner",
];

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

interface PartnerFormState {
  name: string;
  slug: string;
  category: string;
  shortDescription: string;
  description: string;
  logoUrl: string;
  coverUrl: string;
  website: string;
  linkedin: string;
  instagram: string;
  twitter: string;
  sortOrder: string;
  featured: boolean;
  isActive: boolean;
}

function slugifyName(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function defaultFormState(nextOrder: number): PartnerFormState {
  return {
    name: "",
    slug: "",
    category: "Community Partner",
    shortDescription: "",
    description: "",
    logoUrl: "",
    coverUrl: "",
    website: "",
    linkedin: "",
    instagram: "",
    twitter: "",
    sortOrder: String(nextOrder),
    featured: false,
    isActive: true,
  };
}

function normalizePartnerRow(raw: any): AdminPartnerRow {
  return {
    id: raw.id,
    slug: raw.slug ?? null,
    name: raw.name,
    category: raw.category || "Community Partner",
    shortDescription: raw.shortDescription ?? null,
    description: raw.description ?? null,
    logoUrl: raw.logoUrl,
    coverUrl: raw.coverUrl ?? null,
    website: raw.website ?? null,
    linkedin: raw.linkedin ?? null,
    instagram: raw.instagram ?? null,
    twitter: raw.twitter ?? null,
    sortOrder: raw.sortOrder ?? 0,
    featured: Boolean(raw.featured),
    isActive: raw.isActive ?? true,
    createdAt:
      typeof raw.createdAt === "string"
        ? raw.createdAt
        : new Date(raw.createdAt).toISOString(),
    updatedAt:
      typeof raw.updatedAt === "string"
        ? raw.updatedAt
        : new Date(raw.updatedAt).toISOString(),
  };
}

function formatDate(value: string): string {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function PartnerManagementTable({
  initialPartners,
}: {
  initialPartners: AdminPartnerRow[];
}) {
  const router = useRouter();
  const [partners, setPartners] = useState<AdminPartnerRow[]>(initialPartners);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingPartner, setEditingPartner] = useState<AdminPartnerRow | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState<PartnerFormState>(() => defaultFormState(1));

  const [viewTarget, setViewTarget] = useState<AdminPartnerRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminPartnerRow | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const availableCategories = useMemo(() => {
    const set = new Set(DEFAULT_CATEGORIES);
    for (const p of partners) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [partners]);

  const [page, setPage] = useState(1);
  const pageSize = 12;

  const sortedAndFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...partners]
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
      .filter((p) => {
        if (categoryFilter !== "ALL" && p.category !== categoryFilter) return false;
        if (statusFilter === "ACTIVE" && !p.isActive) return false;
        if (statusFilter === "INACTIVE" && p.isActive) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.shortDescription ?? "").toLowerCase().includes(q) ||
          (p.website ?? "").toLowerCase().includes(q)
        );
      });
  }, [partners, query, categoryFilter, statusFilter]);

  const safePage = Math.min(page, Math.max(1, Math.ceil(sortedAndFiltered.length / pageSize)));
  const paginatedPartners = useMemo(
    () => sortedAndFiltered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [sortedAndFiltered, safePage]
  );

  const openCreateModal = () => {
    setError(null);
    setModalError(null);
    setSuccess(null);
    setEditingPartner(null);
    setSlugTouched(false);
    const maxOrder = partners.reduce((max, p) => Math.max(max, p.sortOrder), 0);
    setForm(defaultFormState(maxOrder + 1));
    setModalMode("create");
  };

  const openEditModal = (p: AdminPartnerRow) => {
    setError(null);
    setModalError(null);
    setSuccess(null);
    setEditingPartner(p);
    setSlugTouched(true);
    setForm({
      name: p.name,
      slug: p.slug ?? slugifyName(p.name),
      category: p.category || "Community Partner",
      shortDescription: p.shortDescription ?? "",
      description: p.description ?? "",
      logoUrl: p.logoUrl,
      coverUrl: p.coverUrl ?? "",
      website: p.website ?? "",
      linkedin: p.linkedin ?? "",
      instagram: p.instagram ?? "",
      twitter: p.twitter ?? "",
      sortOrder: String(p.sortOrder),
      featured: p.featured,
      isActive: p.isActive,
    });
    setModalMode("edit");
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingPartner(null);
    setModalError(null);
  };

  const handleNameChange = (name: string) => {
    setForm((prev) => ({
      ...prev,
      name,
      slug: modalMode === "create" && !slugTouched ? slugifyName(name) : prev.slug,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setError(null);
    setSuccess(null);

    if (!form.name.trim() || !form.logoUrl.trim()) {
      setModalError("Partner / organization name and logo URL are required.");
      return;
    }

    const payload = {
      name: form.name,
      slug: form.slug || slugifyName(form.name),
      category: form.category || "Community Partner",
      shortDescription: form.shortDescription || null,
      description: form.description || null,
      logoUrl: form.logoUrl,
      coverUrl: form.coverUrl || null,
      website: form.website || null,
      linkedin: form.linkedin || null,
      instagram: form.instagram || null,
      twitter: form.twitter || null,
      sortOrder: form.sortOrder.trim() ? Number(form.sortOrder) : 0,
      featured: form.featured,
      isActive: form.isActive,
    };

    startTransition(async () => {
      if (modalMode === "create") {
        const res = await createPartner(payload);
        if ("error" in res && res.error) {
          setModalError(res.error);
          return;
        }
        if ("partner" in res && res.partner) {
          setPartners((prev) => [...prev, normalizePartnerRow(res.partner)]);
        }
        setSuccess(`Partner "${form.name.trim()}" added successfully.`);
        closeModal();
        router.refresh();
      } else if (modalMode === "edit" && editingPartner) {
        const res = await updatePartner(editingPartner.id, payload);
        if ("error" in res && res.error) {
          setModalError(res.error);
          return;
        }
        if ("partner" in res && res.partner) {
          const updated = normalizePartnerRow(res.partner);
          setPartners((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        }
        setSuccess(`Partner "${form.name.trim()}" updated successfully.`);
        closeModal();
        router.refresh();
      }
    });
  };

  const handleToggleStatus = (p: AdminPartnerRow) => {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await togglePartnerStatus(p.id);
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      const nextActive =
        "isActive" in res && typeof res.isActive === "boolean"
          ? res.isActive
          : !p.isActive;
      setPartners((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, isActive: nextActive } : item))
      );
      setSuccess(
        nextActive
          ? `Activated "${p.name}" — now visible publicly.`
          : `Deactivated "${p.name}" — hidden from public pages.`
      );
      router.refresh();
    });
  };

  const handleToggleFeatured = (p: AdminPartnerRow) => {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await togglePartnerFeatured(p.id);
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      const nextFeatured =
        "featured" in res && typeof res.featured === "boolean"
          ? res.featured
          : !p.featured;
      setPartners((prev) =>
        prev.map((item) =>
          item.id === p.id ? { ...item, featured: nextFeatured } : item
        )
      );
      setSuccess(
        nextFeatured
          ? `Marked "${p.name}" as a Featured Partner.`
          : `Unmarked "${p.name}" as featured.`
      );
      router.refresh();
    });
  };

  const handleOrderChange = (p: AdminPartnerRow, nextOrder: number) => {
    if (!Number.isInteger(nextOrder) || nextOrder === p.sortOrder) return;
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await updatePartnerOrder(p.id, nextOrder);
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      setPartners((prev) =>
        prev.map((item) => (item.id === p.id ? { ...item, sortOrder: nextOrder } : item))
      );
      setSuccess(`Updated display order for "${p.name}" to ${nextOrder}.`);
      router.refresh();
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await deletePartner(target.id);
      if ("error" in res && res.error) {
        setError(res.error);
        setDeleteTarget(null);
        return;
      }
      setPartners((prev) => prev.filter((p) => p.id !== target.id));
      setDeleteTarget(null);
      setSuccess(`Deleted partner "${target.name}".`);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sora text-2xl font-bold text-white flex items-center gap-2">
            <Handshake className="text-[var(--ch-gold-500)]" /> Partner Management
          </h1>
          <p className="text-gray-400 text-xs mt-1">
            Super Admin &amp; Admin: manage community partners, sponsors, branding logos, featured placement, and ordering.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Link
            href="/partners"
            className="text-xs font-semibold text-[var(--ch-gold-400)] hover:text-white transition-colors"
          >
            View Public Partners Page &rarr;
          </Link>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] transition-colors"
          >
            <Plus size={15} /> Add Partner
          </button>
        </div>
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

      {/* Search & Filter Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
            size={15}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search partners by name, category, or description..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0D0D1F] border border-[var(--ch-border)] text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[var(--ch-gold-500)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
            className="px-3 py-2 rounded-xl bg-[#0D0D1F] border border-[var(--ch-border)] text-gray-200 focus:outline-none focus:border-[var(--ch-gold-500)]"
          >
            <option value="ALL">All Categories</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            aria-label="Filter by status"
            className="px-3 py-2 rounded-xl bg-[#0D0D1F] border border-[var(--ch-border)] text-gray-200 focus:outline-none focus:border-[var(--ch-gold-500)]"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      </div>

      {/* Partners Table */}
      <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#14142B] text-gray-400 uppercase tracking-wider text-[10px] font-bold border-b border-[var(--ch-border)]">
              <tr>
                <th className="px-5 py-4">Partner</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Website &amp; Socials</th>
                <th className="px-5 py-4">Order</th>
                <th className="px-5 py-4">Featured</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Created</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ch-border)]">
              {paginatedPartners.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-gray-500">
                    No partners found. Click <strong>Add Partner</strong> to add a partner organization.
                  </td>
                </tr>
              ) : (
                paginatedPartners.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-4 max-w-xs">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-black/40 border border-[var(--ch-border)] flex items-center justify-center p-1.5 overflow-hidden shrink-0">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.logoUrl}
                            alt={p.name}
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                        <div className="min-w-0">
                          <span className="font-semibold text-white block text-sm truncate">
                            {p.name}
                          </span>
                          {p.shortDescription && (
                            <span className="block text-[11px] text-gray-400 truncate">
                              {p.shortDescription}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-900/30 text-blue-300 border border-blue-500/30 text-[10px] font-bold">
                        {p.category}
                      </span>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2.5 text-gray-400">
                        {p.website && (
                          <a
                            href={p.website}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-[var(--ch-gold-400)]"
                            title="Website"
                          >
                            <Globe size={14} />
                          </a>
                        )}
                        {p.linkedin && (
                          <a
                            href={p.linkedin}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-[var(--ch-gold-400)]"
                            title="LinkedIn"
                          >
                            <Linkedin size={14} />
                          </a>
                        )}
                        {p.instagram && (
                          <a
                            href={p.instagram}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-[var(--ch-gold-400)]"
                            title="Instagram"
                          >
                            <Instagram size={14} />
                          </a>
                        )}
                        {p.twitter && (
                          <a
                            href={p.twitter}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-[var(--ch-gold-400)]"
                            title="Twitter"
                          >
                            <Twitter size={14} />
                          </a>
                        )}
                        {!p.website && !p.linkedin && !p.instagram && !p.twitter && (
                          <span className="text-gray-600 text-[11px]">—</span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleOrderChange(p, p.sortOrder - 1)}
                          className="w-6 h-6 rounded border border-white/10 text-gray-400 hover:text-white hover:border-[var(--ch-gold-500)] disabled:opacity-40"
                          title="Move earlier"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-mono text-gray-200">
                          {p.sortOrder}
                        </span>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleOrderChange(p, p.sortOrder + 1)}
                          className="w-6 h-6 rounded border border-white/10 text-gray-400 hover:text-white hover:border-[var(--ch-gold-500)] disabled:opacity-40"
                          title="Move later"
                        >
                          +
                        </button>
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(p)}
                        disabled={isPending}
                        className={`px-2.5 py-1 rounded-full border text-[10px] font-bold inline-flex items-center gap-1 transition-colors disabled:opacity-40 ${
                          p.featured
                            ? "bg-[var(--ch-gold-500)] text-black border-[var(--ch-gold-500)]"
                            : "border-white/15 text-gray-400 hover:border-[var(--ch-gold-500)] hover:text-white"
                        }`}
                      >
                        <Star size={11} />
                        {p.featured ? "Featured" : "Standard"}
                      </button>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          p.isActive
                            ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30"
                            : "bg-red-950/60 text-red-300 border border-red-500/30"
                        }`}
                      >
                        {p.isActive ? (
                          <>
                            <CheckCircle size={11} /> Active
                          </>
                        ) : (
                          <>
                            <XCircle size={11} /> Inactive
                          </>
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-400 whitespace-nowrap">
                      {formatDate(p.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setViewTarget(p)}
                          className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white transition-colors inline-flex items-center gap-1"
                        >
                          <Eye size={12} /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          disabled={isPending}
                          className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white transition-colors inline-flex items-center gap-1 disabled:opacity-40"
                        >
                          <Edit2 size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(p)}
                          disabled={isPending}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors disabled:opacity-40 ${
                            p.isActive
                              ? "border-yellow-500/30 text-yellow-300 hover:bg-yellow-500/10"
                              : "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
                          }`}
                        >
                          {p.isActive ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          disabled={isPending}
                          className="px-2.5 py-1 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors inline-flex items-center gap-1 disabled:opacity-40"
                        >
                          <Trash2 size={12} /> Delete
                        </button>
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
          totalItems={sortedAndFiltered.length}
          onPageChange={setPage}
        />
      </div>

      {/* Add / Edit Partner Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-[#0D0D1F] border border-[var(--ch-gold-500)]/40 p-6 text-white shadow-2xl my-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="font-sora text-lg font-bold flex items-center gap-2">
                  <Handshake className="text-[var(--ch-gold-500)]" size={18} />
                  {modalMode === "create" ? "Add Partner" : "Edit Partner"}
                </h2>
                <p className="text-gray-400 text-xs mt-0.5">
                  {modalMode === "create"
                    ? "Add a partner organization to display on /partners and the homepage strip."
                    : `Editing "${editingPartner?.name}"`}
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
              <div
                className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs flex items-center gap-2"
                role="alert"
              >
                <AlertCircle size={14} className="shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Basic Information */}
              <div className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] border-b border-[var(--ch-border)] pb-1.5">
                  Basic Information
                </h3>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Partner / Organization Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="e.g. Gyan Setu"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Slug
                    </label>
                    <input
                      type="text"
                      value={form.slug}
                      onChange={(e) => {
                        setSlugTouched(true);
                        setForm({ ...form, slug: e.target.value });
                      }}
                      placeholder="e.g. gyan-setu"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs font-mono text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Partner Category
                  </label>
                  <input
                    type="text"
                    list="partner-categories-list"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="e.g. Community Partner"
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                  <datalist id="partner-categories-list">
                    {availableCategories.map((cat) => (
                      <option key={cat} value={cat} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Short Description
                  </label>
                  <textarea
                    rows={2}
                    value={form.shortDescription}
                    onChange={(e) =>
                      setForm({ ...form, shortDescription: e.target.value })
                    }
                    placeholder="Brief description shown on partner cards..."
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Detailed Description (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Extended collaboration details..."
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>
              </div>

              {/* Branding */}
              <div className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] border-b border-[var(--ch-border)] pb-1.5">
                  Branding
                </h3>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Partner Logo URL *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.logoUrl}
                      onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                      placeholder="https://... or /image/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Cover / Banner Image URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.coverUrl}
                      onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                      placeholder="https://... or /image/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>
              </div>

              {/* Website and Social Links */}
              <div className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] border-b border-[var(--ch-border)] pb-1.5">
                  Website &amp; Social Information
                </h3>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Website URL
                    </label>
                    <input
                      type="text"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      LinkedIn URL
                    </label>
                    <input
                      type="text"
                      value={form.linkedin}
                      onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                      placeholder="https://linkedin.com/company/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Instagram URL
                    </label>
                    <input
                      type="text"
                      value={form.instagram}
                      onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                      placeholder="https://instagram.com/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Twitter / X URL
                    </label>
                    <input
                      type="text"
                      value={form.twitter}
                      onChange={(e) => setForm({ ...form, twitter: e.target.value })}
                      placeholder="https://twitter.com/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>
              </div>

              {/* Display Settings */}
              <div className="rounded-xl bg-[#05050F] border border-[var(--ch-border)] p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2.5">
                  <label className="text-xs text-gray-300 font-semibold">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: e.target.value })}
                    className="w-20 px-2.5 py-1.5 rounded-lg bg-[#0D0D1F] border border-[var(--ch-border)] text-xs text-white font-mono"
                  />
                </div>

                <div className="flex items-center gap-5 text-xs text-gray-200">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    />
                    <span>Featured Partner</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    />
                    <span>Active (visible publicly)</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--ch-border)]">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-lg text-xs text-gray-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2 rounded-lg font-bold text-xs text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] disabled:opacity-50"
                >
                  {isPending
                    ? "Saving..."
                    : modalMode === "create"
                    ? "Save Partner"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Partner Details Modal */}
      {viewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-xl bg-black/40 border border-[var(--ch-border)] flex items-center justify-center p-2 shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={viewTarget.logoUrl}
                    alt={viewTarget.name}
                    className="max-w-full max-h-full object-contain"
                  />
                </div>
                <div>
                  <h2 className="font-sora text-lg font-bold">{viewTarget.name}</h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="px-2 py-0.5 rounded-full bg-blue-900/30 text-blue-300 border border-blue-500/30 text-[10px] font-bold">
                      {viewTarget.category}
                    </span>
                    {viewTarget.featured && (
                      <span className="px-2 py-0.5 rounded-full bg-[var(--ch-gold-500)] text-black text-[10px] font-bold">
                        Featured
                      </span>
                    )}
                    <span className="text-[10px] text-gray-400 font-mono">
                      Order: {viewTarget.sortOrder}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                aria-label="Close partner details"
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5"
              >
                <X size={18} />
              </button>
            </div>

            {viewTarget.shortDescription && (
              <p className="text-xs text-gray-300">{viewTarget.shortDescription}</p>
            )}
            {viewTarget.description && (
              <p className="text-xs text-gray-400 whitespace-pre-wrap leading-relaxed">
                {viewTarget.description}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--ch-border)] text-xs">
              {viewTarget.website && (
                <a
                  href={viewTarget.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[var(--ch-gold-400)] hover:underline inline-flex items-center gap-1"
                >
                  <ExternalLink size={13} /> Website
                </a>
              )}
              {viewTarget.linkedin && (
                <a
                  href={viewTarget.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-300 hover:text-[var(--ch-gold-400)] inline-flex items-center gap-1"
                >
                  <Linkedin size={13} /> LinkedIn
                </a>
              )}
              {viewTarget.instagram && (
                <a
                  href={viewTarget.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-300 hover:text-[var(--ch-gold-400)] inline-flex items-center gap-1"
                >
                  <Instagram size={13} /> Instagram
                </a>
              )}
              {viewTarget.twitter && (
                <a
                  href={viewTarget.twitter}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-300 hover:text-[var(--ch-gold-400)] inline-flex items-center gap-1"
                >
                  <Twitter size={13} /> Twitter
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0D0D1F] border border-red-500/40 p-6 text-white shadow-2xl">
            <h2 className="font-sora text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Trash2 className="text-red-400" size={18} /> Delete Partner?
            </h2>
            <p className="text-xs text-gray-300 leading-relaxed mb-4">
              You are about to permanently remove{" "}
              <strong className="text-white">&ldquo;{deleteTarget.name}&rdquo;</strong>.
              If you only want to hide them from the public Partners page and homepage,
              cancel and click <strong>Deactivate</strong> instead.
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
                onClick={confirmDelete}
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

