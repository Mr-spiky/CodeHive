"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle,
  Edit2,
  Eye,
  Github,
  Globe,
  Linkedin,
  Mail,
  Plus,
  Search,
  Star,
  Trash2,
  Twitter,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import type { TeamCategory } from "@/generated/prisma";
import {
  createTeamMember,
  deleteTeamMember,
  toggleTeamMemberStatus,
  updateTeamMember,
  updateTeamMemberOrder,
} from "@/actions";
import { PaginationBar } from "@/components/admin/PaginationBar";

export interface AdminTeamRow {
  id: string;
  name: string;
  role: string;
  category: TeamCategory;
  bio: string | null;
  email: string | null;
  photoUrl: string | null;
  linkedin: string | null;
  twitter: string | null;
  github: string | null;
  website: string | null;
  department: string | null;
  memberCount: number | null;
  sortOrder: number;
  isActive: boolean;
  featured: boolean;
  createdAt: string;
  updatedAt: string;
}

const CATEGORIES: { value: TeamCategory; label: string }[] = [
  { value: "CORE", label: "Core Team" },
  { value: "ADVISOR", label: "Advisor / Mentor" },
  { value: "ORGANIZING_DEPT", label: "Organizing Dept" },
];

type StatusFilter = "ALL" | "ACTIVE" | "INACTIVE";

interface TeamFormState {
  name: string;
  role: string;
  category: TeamCategory;
  bio: string;
  email: string;
  photoUrl: string;
  linkedin: string;
  github: string;
  twitter: string;
  website: string;
  department: string;
  memberCount: string;
  sortOrder: string;
  isActive: boolean;
  featured: boolean;
}

function defaultFormState(nextOrder: number): TeamFormState {
  return {
    name: "",
    role: "",
    category: "CORE",
    bio: "",
    email: "",
    photoUrl: "",
    linkedin: "",
    github: "",
    twitter: "",
    website: "",
    department: "",
    memberCount: "",
    sortOrder: String(nextOrder),
    isActive: true,
    featured: false,
  };
}

function normalizeTeamRow(raw: any): AdminTeamRow {
  return {
    id: raw.id,
    name: raw.name,
    role: raw.role,
    category: raw.category,
    bio: raw.bio ?? null,
    email: raw.email ?? null,
    photoUrl: raw.photoUrl ?? null,
    linkedin: raw.linkedin ?? null,
    twitter: raw.twitter ?? null,
    github: raw.github ?? null,
    website: raw.website ?? null,
    department: raw.department ?? null,
    memberCount: raw.memberCount ?? null,
    sortOrder: raw.sortOrder ?? 0,
    isActive: raw.isActive ?? true,
    featured: Boolean(raw.featured),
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

function categoryLabel(cat: TeamCategory): string {
  return CATEGORIES.find((c) => c.value === cat)?.label || cat;
}

function categoryBadgeClass(cat: TeamCategory): string {
  switch (cat) {
    case "CORE":
      return "bg-emerald-950/60 text-emerald-300 border-emerald-500/30";
    case "ADVISOR":
      return "bg-purple-950/60 text-purple-300 border-purple-500/30";
    case "ORGANIZING_DEPT":
      return "bg-blue-950/60 text-blue-300 border-blue-500/30";
  }
}

export function TeamManagementTable({
  initialMembers,
}: {
  initialMembers: AdminTeamRow[];
}) {
  const router = useRouter();
  const [members, setMembers] = useState<AdminTeamRow[]>(initialMembers);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | TeamCategory>("ALL");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("ALL");

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingMember, setEditingMember] = useState<AdminTeamRow | null>(null);
  const [form, setForm] = useState<TeamFormState>(() => defaultFormState(1));

  const [viewTarget, setViewTarget] = useState<AdminTeamRow | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminTeamRow | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [page, setPage] = useState(1);
  const pageSize = 12;

  const sortedAndFiltered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...members]
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
      .filter((m) => {
        if (categoryFilter !== "ALL" && m.category !== categoryFilter) return false;
        if (statusFilter === "ACTIVE" && !m.isActive) return false;
        if (statusFilter === "INACTIVE" && m.isActive) return false;
        if (!q) return true;
        return (
          m.name.toLowerCase().includes(q) ||
          m.role.toLowerCase().includes(q) ||
          (m.department ?? "").toLowerCase().includes(q) ||
          (m.email ?? "").toLowerCase().includes(q) ||
          (m.bio ?? "").toLowerCase().includes(q)
        );
      });
  }, [members, query, categoryFilter, statusFilter]);

  const safePage = Math.min(page, Math.max(1, Math.ceil(sortedAndFiltered.length / pageSize)));
  const paginatedMembers = useMemo(
    () => sortedAndFiltered.slice((safePage - 1) * pageSize, safePage * pageSize),
    [sortedAndFiltered, safePage]
  );

  const openCreateModal = () => {
    setError(null);
    setModalError(null);
    setSuccess(null);
    setEditingMember(null);
    const maxOrder = members.reduce((max, m) => Math.max(max, m.sortOrder), 0);
    setForm(defaultFormState(maxOrder + 1));
    setModalMode("create");
  };

  const openEditModal = (m: AdminTeamRow) => {
    setError(null);
    setModalError(null);
    setSuccess(null);
    setEditingMember(m);
    setForm({
      name: m.name,
      role: m.role,
      category: m.category,
      bio: m.bio ?? "",
      email: m.email ?? "",
      photoUrl: m.photoUrl ?? "",
      linkedin: m.linkedin ?? "",
      github: m.github ?? "",
      twitter: m.twitter ?? "",
      website: m.website ?? "",
      department: m.department ?? "",
      memberCount: m.memberCount !== null ? String(m.memberCount) : "",
      sortOrder: String(m.sortOrder),
      isActive: m.isActive,
      featured: m.featured,
    });
    setModalMode("edit");
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingMember(null);
    setModalError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setError(null);
    setSuccess(null);

    if (!form.name.trim() || !form.role.trim()) {
      setModalError("Full name and designation / role are required.");
      return;
    }

    const payload = {
      name: form.name,
      role: form.role,
      category: form.category,
      bio: form.bio || null,
      email: form.email || null,
      photoUrl: form.photoUrl || null,
      linkedin: form.linkedin || null,
      github: form.github || null,
      twitter: form.twitter || null,
      website: form.website || null,
      department: form.department || null,
      memberCount: form.memberCount.trim() ? Number(form.memberCount) : null,
      sortOrder: form.sortOrder.trim() ? Number(form.sortOrder) : 0,
      isActive: form.isActive,
      featured: form.featured,
    };

    startTransition(async () => {
      if (modalMode === "create") {
        const res = await createTeamMember(payload);
        if ("error" in res && res.error) {
          setModalError(res.error);
          return;
        }
        if ("member" in res && res.member) {
          setMembers((prev) => [...prev, normalizeTeamRow(res.member)]);
        }
        setSuccess(`Added team member "${form.name.trim()}".`);
        closeModal();
        router.refresh();
      } else if (modalMode === "edit" && editingMember) {
        const res = await updateTeamMember(editingMember.id, payload);
        if ("error" in res && res.error) {
          setModalError(res.error);
          return;
        }
        if ("member" in res && res.member) {
          const updated = normalizeTeamRow(res.member);
          setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
        }
        setSuccess(`Updated team member "${form.name.trim()}".`);
        closeModal();
        router.refresh();
      }
    });
  };

  const handleToggleStatus = (m: AdminTeamRow) => {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await toggleTeamMemberStatus(m.id);
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      const nextActive =
        "isActive" in res && typeof res.isActive === "boolean"
          ? res.isActive
          : !m.isActive;
      setMembers((prev) =>
        prev.map((item) => (item.id === m.id ? { ...item, isActive: nextActive } : item))
      );
      setSuccess(
        nextActive
          ? `Activated "${m.name}" — now visible on /team.`
          : `Deactivated "${m.name}" — hidden from /team.`
      );
      router.refresh();
    });
  };

  const handleOrderChange = (m: AdminTeamRow, nextOrder: number) => {
    if (!Number.isInteger(nextOrder) || nextOrder === m.sortOrder) return;
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await updateTeamMemberOrder(m.id, nextOrder);
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      setMembers((prev) =>
        prev.map((item) => (item.id === m.id ? { ...item, sortOrder: nextOrder } : item))
      );
      setSuccess(`Updated display order for "${m.name}" to ${nextOrder}.`);
      router.refresh();
    });
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await deleteTeamMember(target.id);
      if ("error" in res && res.error) {
        setError(res.error);
        setDeleteTarget(null);
        return;
      }
      setMembers((prev) => prev.filter((m) => m.id !== target.id));
      setDeleteTarget(null);
      setSuccess(`Removed "${target.name}" from the team roster.`);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sora text-2xl font-bold text-white flex items-center gap-2">
            <UserCheck className="text-[var(--ch-gold-500)]" /> Team Members Management
          </h1>
          <p className="text-gray-400 text-xs mt-1">
            Super Admin &amp; Admin: add, edit, reorder, activate/deactivate, and manage Core Team, Advisors, and Organizing Departments.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Link
            href="/team"
            className="text-xs font-semibold text-[var(--ch-gold-400)] hover:text-white transition-colors"
          >
            View Public Team Page &rarr;
          </Link>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] transition-colors"
          >
            <Plus size={15} /> Add Member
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
            placeholder="Search by name, role, department, or email..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0D0D1F] border border-[var(--ch-border)] text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[var(--ch-gold-500)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as "ALL" | TeamCategory)
            }
            aria-label="Filter by category"
            className="px-3 py-2 rounded-xl bg-[#0D0D1F] border border-[var(--ch-border)] text-gray-200 focus:outline-none focus:border-[var(--ch-gold-500)]"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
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

      {/* Team Members Table */}
      <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#14142B] text-gray-400 uppercase tracking-wider text-[10px] font-bold border-b border-[var(--ch-border)]">
              <tr>
                <th className="px-5 py-4">Member</th>
                <th className="px-5 py-4">Designation &amp; Bio</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Links</th>
                <th className="px-5 py-4">Display Order</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ch-border)]">
              {paginatedMembers.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-500">
                    No team members match your current search or filters.
                  </td>
                </tr>
              ) : (
                paginatedMembers.map((m) => (
                  <tr key={m.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-[var(--ch-gold-700)]/20 border border-[var(--ch-border)] flex items-center justify-center overflow-hidden shrink-0">
                          {m.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={m.photoUrl}
                              alt={m.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="font-bold text-[var(--ch-gold-400)]">
                              {m.name.charAt(0)}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-white text-sm truncate">
                              {m.name}
                            </span>
                            {m.featured && (
                              <Star
                                size={12}
                                className="text-[var(--ch-gold-400)] shrink-0"
                                aria-label="Featured member"
                              />
                            )}
                          </div>
                          {m.email && (
                            <span className="text-[11px] text-gray-400 block truncate">
                              {m.email}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 max-w-xs">
                      <span className="text-gray-200 font-medium block">{m.role}</span>
                      {m.department && (
                        <span className="block text-[11px] text-gray-400">
                          Dept: {m.department}
                          {m.memberCount !== null ? ` (${m.memberCount} members)` : ""}
                        </span>
                      )}
                      {m.bio && (
                        <span className="block text-[11px] text-gray-500 truncate mt-0.5">
                          {m.bio}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${categoryBadgeClass(
                          m.category
                        )}`}
                      >
                        {categoryLabel(m.category)}
                      </span>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2.5 text-gray-400">
                        {m.linkedin && (
                          <a
                            href={m.linkedin}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-[var(--ch-gold-400)]"
                            title="LinkedIn"
                          >
                            <Linkedin size={14} />
                          </a>
                        )}
                        {m.github && (
                          <a
                            href={m.github}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-[var(--ch-gold-400)]"
                            title="GitHub"
                          >
                            <Github size={14} />
                          </a>
                        )}
                        {m.twitter && (
                          <a
                            href={m.twitter}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-[var(--ch-gold-400)]"
                            title="Twitter"
                          >
                            <Twitter size={14} />
                          </a>
                        )}
                        {m.website && (
                          <a
                            href={m.website}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:text-[var(--ch-gold-400)]"
                            title="Website"
                          >
                            <Globe size={14} />
                          </a>
                        )}
                        {!m.linkedin && !m.github && !m.twitter && !m.website && (
                          <span className="text-gray-600 text-[11px]">—</span>
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleOrderChange(m, m.sortOrder - 1)}
                          className="w-6 h-6 rounded border border-white/10 text-gray-400 hover:text-white hover:border-[var(--ch-gold-500)] disabled:opacity-40"
                          title="Move earlier"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-mono text-gray-200">
                          {m.sortOrder}
                        </span>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => handleOrderChange(m, m.sortOrder + 1)}
                          className="w-6 h-6 rounded border border-white/10 text-gray-400 hover:text-white hover:border-[var(--ch-gold-500)] disabled:opacity-40"
                          title="Move later"
                        >
                          +
                        </button>
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          m.isActive
                            ? "bg-emerald-950/60 text-emerald-300 border border-emerald-500/30"
                            : "bg-red-950/60 text-red-300 border border-red-500/30"
                        }`}
                      >
                        {m.isActive ? (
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

                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setViewTarget(m)}
                          className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white transition-colors inline-flex items-center gap-1"
                        >
                          <Eye size={12} /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(m)}
                          disabled={isPending}
                          className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white transition-colors inline-flex items-center gap-1 disabled:opacity-40"
                        >
                          <Edit2 size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(m)}
                          disabled={isPending}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors disabled:opacity-40 ${
                            m.isActive
                              ? "border-yellow-500/30 text-yellow-300 hover:bg-yellow-500/10"
                              : "border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/10"
                          }`}
                        >
                          {m.isActive ? "Deactivate" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(m)}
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

      {/* Add / Edit Team Member Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-[#0D0D1F] border border-[var(--ch-gold-500)]/40 p-6 text-white shadow-2xl my-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="font-sora text-lg font-bold flex items-center gap-2">
                  <UserCheck className="text-[var(--ch-gold-500)]" size={18} />
                  {modalMode === "create" ? "Add Team Member" : "Edit Team Member"}
                </h2>
                <p className="text-gray-400 text-xs mt-0.5">
                  {modalMode === "create"
                    ? "Add a member, advisor, or organizing department to the team database."
                    : `Editing "${editingMember?.name}"`}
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
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Aarav Mehta"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Designation / Position *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      placeholder="e.g. Head of Technology"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Team Category *
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value as TeamCategory })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c.value} value={c.value}>
                          {c.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Department (Optional)
                    </label>
                    <input
                      type="text"
                      value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })}
                      placeholder="e.g. Technical Team"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Dept Member Count
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.memberCount}
                      onChange={(e) => setForm({ ...form, memberCount: e.target.value })}
                      placeholder="For depts"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Short Bio
                  </label>
                  <textarea
                    rows={3}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    placeholder="Short bio shown in the member details modal..."
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>
              </div>

              {/* Profile Information */}
              <div className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] border-b border-[var(--ch-border)] pb-1.5">
                  Profile &amp; Social Links
                </h3>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Profile Image URL
                    </label>
                    <input
                      type="text"
                      value={form.photoUrl}
                      onChange={(e) => setForm({ ...form, photoUrl: e.target.value })}
                      placeholder="https://... or /image/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@example.com"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      LinkedIn URL
                    </label>
                    <input
                      type="text"
                      value={form.linkedin}
                      onChange={(e) => setForm({ ...form, linkedin: e.target.value })}
                      placeholder="https://linkedin.com/in/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      GitHub URL
                    </label>
                    <input
                      type="text"
                      value={form.github}
                      onChange={(e) => setForm({ ...form, github: e.target.value })}
                      placeholder="https://github.com/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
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
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Portfolio / Website URL
                    </label>
                    <input
                      type="text"
                      value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })}
                      placeholder="https://..."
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
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                    />
                    <span>Active (visible publicly)</span>
                  </label>

                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.featured}
                      onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    />
                    <span>Featured Member</span>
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
                    ? "Save Member"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Member Modal */}
      {viewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-6 text-white shadow-2xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-full bg-[var(--ch-gold-700)]/20 border border-[var(--ch-border)] flex items-center justify-center overflow-hidden shrink-0">
                  {viewTarget.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={viewTarget.photoUrl}
                      alt={viewTarget.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-lg font-bold text-[var(--ch-gold-400)]">
                      {viewTarget.name.charAt(0)}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="font-sora text-lg font-bold">{viewTarget.name}</h2>
                  <p className="text-xs text-[var(--ch-gold-400)]">{viewTarget.role}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`px-2 py-0.5 rounded-full border text-[10px] font-bold ${categoryBadgeClass(
                        viewTarget.category
                      )}`}
                    >
                      {categoryLabel(viewTarget.category)}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      Order: {viewTarget.sortOrder}
                    </span>
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                aria-label="Close member details"
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5"
              >
                <X size={18} />
              </button>
            </div>

            {viewTarget.bio && (
              <p className="text-xs text-gray-300 leading-relaxed">{viewTarget.bio}</p>
            )}

            {viewTarget.email && (
              <p className="text-xs text-gray-400 flex items-center gap-1.5">
                <Mail size={13} className="text-[var(--ch-gold-500)]" />
                {viewTarget.email}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--ch-border)] text-xs">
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
              {viewTarget.github && (
                <a
                  href={viewTarget.github}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-300 hover:text-[var(--ch-gold-400)] inline-flex items-center gap-1"
                >
                  <Github size={13} /> GitHub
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
              {viewTarget.website && (
                <a
                  href={viewTarget.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-gray-300 hover:text-[var(--ch-gold-400)] inline-flex items-center gap-1"
                >
                  <Globe size={13} /> Website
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
              <Trash2 className="text-red-400" size={18} /> Delete Team Member?
            </h2>
            <p className="text-xs text-gray-300 leading-relaxed mb-4">
              You are about to permanently remove{" "}
              <strong className="text-white">&ldquo;{deleteTarget.name}&rdquo;</strong> (
              {deleteTarget.role}). If you only want to hide them from the public Team
              page, cancel and click <strong>Deactivate</strong> instead.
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

