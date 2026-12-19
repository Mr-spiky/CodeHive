"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Archive,
  Calendar,
  CheckCircle,
  Edit2,
  ExternalLink,
  Eye,
  MapPin,
  Plus,
  Search,
  Star,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { EventCategory, EventStatus } from "@/generated/prisma";
import {
  archiveOrDeleteEvent,
  createEvent,
  toggleEventFeatured,
  updateEvent,
  updateEventStatus,
} from "@/actions";
import { PaginationBar } from "@/components/admin/PaginationBar";

export interface AdminEventRow {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  shortDescription: string | null;
  description: string;
  bannerUrl: string | null;
  coverUrl: string | null;
  category: EventCategory;
  location: string | null;
  venue: string | null;
  isOnline: boolean;
  onlineLink: string | null;
  startAt: string;
  endAt: string;
  timing: string | null;
  duration: string | null;
  format: string | null;
  status: EventStatus;
  capacity: number | null;
  participationType: string | null;
  registrationLink: string | null;
  registrationInfo: string | null;
  badgeLink: string | null;
  exclusivePerk: string | null;
  pillars: string[] | null;
  overview: {
    location: string;
    timing: string;
    duration: string;
    format: string;
  } | null;
  participants: {
    title?: string;
    count: string;
    subtitle: string;
    points: string[];
  } | null;
  insideEvent: {
    title: string;
    points: string[];
  } | null;
  highlights: string[] | null;
  featured: boolean;
  registrationsCount: number;
}

const CATEGORIES: EventCategory[] = [
  "HACKATHON",
  "WORKSHOP",
  "MEETUP",
  "WEBINAR",
  "BOOTCAMP",
];

const STATUSES: EventStatus[] = ["UPCOMING", "LIVE", "COMPLETED", "CANCELLED"];

interface EventFormState {
  title: string;
  slug: string;
  tagline: string;
  shortDescription: string;
  description: string;
  category: EventCategory;
  location: string;
  venue: string;
  isOnline: boolean;
  onlineLink: string;
  startAtLocal: string;
  endAtLocal: string;
  timing: string;
  duration: string;
  format: string;
  status: EventStatus;
  capacity: string;
  participationType: string;
  bannerUrl: string;
  coverUrl: string;
  registrationLink: string;
  registrationInfo: string;
  badgeLink: string;
  exclusivePerk: string;
  pillarsCsv: string;
  highlightsLines: string;
  overviewLocation: string;
  overviewTiming: string;
  overviewDuration: string;
  overviewFormat: string;
  participantsTitle: string;
  participantsCount: string;
  participantsSubtitle: string;
  participantsPointsLines: string;
  insideTitle: string;
  insidePointsLines: string;
  featured: boolean;
}

function slugifyTitle(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toDatetimeLocalValue(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function defaultFormState(): EventFormState {
  const start = new Date();
  start.setDate(start.getDate() + 7);
  start.setHours(10, 0, 0, 0);
  const end = new Date(start);
  end.setHours(18, 0, 0, 0);

  return {
    title: "",
    slug: "",
    tagline: "",
    shortDescription: "",
    description: "",
    category: "HACKATHON",
    location: "",
    venue: "",
    isOnline: false,
    onlineLink: "",
    startAtLocal: toDatetimeLocalValue(start.toISOString()),
    endAtLocal: toDatetimeLocalValue(end.toISOString()),
    timing: "",
    duration: "",
    format: "",
    status: "UPCOMING",
    capacity: "",
    participationType: "",
    bannerUrl: "",
    coverUrl: "",
    registrationLink: "",
    registrationInfo: "",
    badgeLink: "",
    exclusivePerk: "",
    pillarsCsv: "",
    highlightsLines: "",
    overviewLocation: "",
    overviewTiming: "",
    overviewDuration: "",
    overviewFormat: "",
    participantsTitle: "",
    participantsCount: "",
    participantsSubtitle: "",
    participantsPointsLines: "",
    insideTitle: "",
    insidePointsLines: "",
    featured: false,
  };
}

function normalizeAdminRow(raw: any): AdminEventRow {
  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    tagline: raw.tagline ?? null,
    shortDescription: raw.shortDescription ?? null,
    description: raw.description,
    bannerUrl: raw.bannerUrl ?? null,
    coverUrl: raw.coverUrl ?? null,
    category: raw.category,
    location: raw.location ?? null,
    venue: raw.venue ?? null,
    isOnline: Boolean(raw.isOnline),
    onlineLink: raw.onlineLink ?? null,
    startAt:
      typeof raw.startAt === "string"
        ? raw.startAt
        : new Date(raw.startAt).toISOString(),
    endAt:
      typeof raw.endAt === "string"
        ? raw.endAt
        : new Date(raw.endAt).toISOString(),
    timing: raw.timing ?? null,
    duration: raw.duration ?? null,
    format: raw.format ?? null,
    status: raw.status,
    capacity: raw.capacity ?? null,
    participationType: raw.participationType ?? null,
    registrationLink: raw.registrationLink ?? null,
    registrationInfo: raw.registrationInfo ?? null,
    badgeLink: raw.badgeLink ?? null,
    exclusivePerk: raw.exclusivePerk ?? null,
    pillars: Array.isArray(raw.pillars) ? raw.pillars : null,
    overview: raw.overview ?? null,
    participants: raw.participants ?? null,
    insideEvent: raw.insideEvent ?? null,
    highlights: Array.isArray(raw.highlights) ? raw.highlights : null,
    featured: Boolean(raw.featured),
    registrationsCount:
      typeof raw.registrationsCount === "number"
        ? raw.registrationsCount
        : raw._count?.registrations ?? 0,
  };
}

function statusBadgeClasses(status: EventStatus): string {
  switch (status) {
    case "UPCOMING":
      return "bg-emerald-950/60 text-emerald-300 border-emerald-500/30";
    case "LIVE":
      return "bg-blue-950/60 text-blue-300 border-blue-500/30";
    case "COMPLETED":
      return "bg-gray-800/80 text-gray-300 border-gray-600/40";
    case "CANCELLED":
      return "bg-red-950/60 text-red-300 border-red-500/30";
  }
}

export function EventManagementTable({
  initialEvents,
  canHardDelete,
}: {
  initialEvents: AdminEventRow[];
  canHardDelete: boolean;
}) {
  const router = useRouter();
  const [events, setEvents] = useState<AdminEventRow[]>(initialEvents);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | EventStatus>("ALL");
  const [categoryFilter, setCategoryFilter] = useState<"ALL" | EventCategory>("ALL");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const [modalMode, setModalMode] = useState<"create" | "edit" | null>(null);
  const [editingEvent, setEditingEvent] = useState<AdminEventRow | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [form, setForm] = useState<EventFormState>(defaultFormState);

  const [viewTarget, setViewTarget] = useState<AdminEventRow | null>(null);
  const [removeTarget, setRemoveTarget] = useState<AdminEventRow | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [page, setPage] = useState(1);
  const pageSize = 12;

  const filteredEvents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((ev) => {
      if (statusFilter !== "ALL" && ev.status !== statusFilter) return false;
      if (categoryFilter !== "ALL" && ev.category !== categoryFilter) return false;
      if (featuredOnly && !ev.featured) return false;
      if (!q) return true;
      const locText = `${ev.location ?? ""} ${ev.venue ?? ""} ${ev.isOnline ? "online" : ""}`.toLowerCase();
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.slug.toLowerCase().includes(q) ||
        locText.includes(q)
      );
    });
  }, [events, query, statusFilter, categoryFilter, featuredOnly]);

  const safePage = Math.min(page, Math.max(1, Math.ceil(filteredEvents.length / pageSize)));
  const paginatedEvents = useMemo(
    () => filteredEvents.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filteredEvents, safePage]
  );

  const openCreateModal = () => {
    setError(null);
    setModalError(null);
    setSuccess(null);
    setEditingEvent(null);
    setSlugTouched(false);
    setForm(defaultFormState());
    setModalMode("create");
  };

  const openEditModal = (ev: AdminEventRow) => {
    setError(null);
    setModalError(null);
    setSuccess(null);
    setEditingEvent(ev);
    setSlugTouched(true);
    setForm({
      title: ev.title,
      slug: ev.slug,
      tagline: ev.tagline ?? "",
      shortDescription: ev.shortDescription ?? "",
      description: ev.description,
      category: ev.category,
      location: ev.location ?? "",
      venue: ev.venue ?? "",
      isOnline: ev.isOnline,
      onlineLink: ev.onlineLink ?? "",
      startAtLocal: toDatetimeLocalValue(ev.startAt),
      endAtLocal: toDatetimeLocalValue(ev.endAt),
      timing: ev.timing ?? "",
      duration: ev.duration ?? "",
      format: ev.format ?? "",
      status: ev.status,
      capacity: ev.capacity ? String(ev.capacity) : "",
      participationType: ev.participationType ?? "",
      bannerUrl: ev.bannerUrl ?? "",
      coverUrl: ev.coverUrl ?? "",
      registrationLink: ev.registrationLink ?? "",
      registrationInfo: ev.registrationInfo ?? "",
      badgeLink: ev.badgeLink ?? "",
      exclusivePerk: ev.exclusivePerk ?? "",
      pillarsCsv: ev.pillars ? ev.pillars.join(", ") : "",
      highlightsLines: ev.highlights ? ev.highlights.join("\n") : "",
      overviewLocation: ev.overview?.location ?? "",
      overviewTiming: ev.overview?.timing ?? "",
      overviewDuration: ev.overview?.duration ?? "",
      overviewFormat: ev.overview?.format ?? "",
      participantsTitle: ev.participants?.title ?? "",
      participantsCount: ev.participants?.count ?? "",
      participantsSubtitle: ev.participants?.subtitle ?? "",
      participantsPointsLines: ev.participants?.points
        ? ev.participants.points.join("\n")
        : "",
      insideTitle: ev.insideEvent?.title ?? "",
      insidePointsLines: ev.insideEvent?.points
        ? ev.insideEvent.points.join("\n")
        : "",
      featured: ev.featured,
    });
    setModalMode("edit");
  };

  const closeModal = () => {
    setModalMode(null);
    setEditingEvent(null);
    setModalError(null);
  };

  const handleTitleChange = (title: string) => {
    setForm((prev) => ({
      ...prev,
      title,
      slug: modalMode === "create" && !slugTouched ? slugifyTitle(title) : prev.slug,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);
    setError(null);
    setSuccess(null);

    if (!form.title.trim() || !form.description.trim()) {
      setModalError("Event title and full description are required.");
      return;
    }
    if (!form.isOnline && !form.location.trim()) {
      setModalError("Location is required for offline events.");
      return;
    }
    if (!form.startAtLocal || !form.endAtLocal) {
      setModalError("Start and end dates/times are required.");
      return;
    }

    const pillars = form.pillarsCsv
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const highlights = form.highlightsLines
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const participantsPoints = form.participantsPointsLines
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const insidePoints = form.insidePointsLines
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: form.title,
      slug: form.slug || slugifyTitle(form.title),
      tagline: form.tagline || null,
      shortDescription: form.shortDescription || null,
      description: form.description,
      category: form.category,
      location: form.location || (form.isOnline ? "Online" : ""),
      venue: form.venue || null,
      isOnline: form.isOnline,
      onlineLink: form.onlineLink || null,
      startAt: new Date(form.startAtLocal).toISOString(),
      endAt: new Date(form.endAtLocal).toISOString(),
      timing: form.timing || null,
      duration: form.duration || null,
      format: form.format || null,
      status: form.status,
      capacity: form.capacity.trim() ? Number(form.capacity) : null,
      participationType: form.participationType || null,
      bannerUrl: form.bannerUrl || null,
      coverUrl: form.coverUrl || null,
      registrationLink: form.registrationLink || null,
      registrationInfo: form.registrationInfo || null,
      badgeLink: form.badgeLink || null,
      exclusivePerk: form.exclusivePerk || null,
      pillars: pillars.length > 0 ? pillars : null,
      highlights: highlights.length > 0 ? highlights : null,
      overview:
        form.overviewLocation.trim() ||
        form.overviewTiming.trim() ||
        form.overviewDuration.trim() ||
        form.overviewFormat.trim()
          ? {
              location: form.overviewLocation.trim() || form.location.trim(),
              timing: form.overviewTiming.trim() || form.timing.trim(),
              duration: form.overviewDuration.trim() || form.duration.trim(),
              format: form.overviewFormat.trim() || form.format.trim(),
            }
          : null,
      participants:
        form.participantsCount.trim() ||
        form.participantsSubtitle.trim() ||
        participantsPoints.length > 0
          ? {
              ...(form.participantsTitle.trim()
                ? { title: form.participantsTitle.trim() }
                : {}),
              count: form.participantsCount.trim(),
              subtitle: form.participantsSubtitle.trim(),
              points: participantsPoints,
            }
          : null,
      insideEvent:
        form.insideTitle.trim() || insidePoints.length > 0
          ? {
              title: form.insideTitle.trim() || "INSIDE THE EVENT",
              points: insidePoints,
            }
          : null,
      featured: form.featured,
    };

    startTransition(async () => {
      if (modalMode === "create") {
        const res = await createEvent(payload);
        if ("error" in res && res.error) {
          setModalError(res.error);
          return;
        }
        if ("event" in res && res.event) {
          const created = normalizeAdminRow(res.event);
          setEvents((prev) => {
            const base = created.featured
              ? prev.map((e) => ({ ...e, featured: false }))
              : prev;
            return [created, ...base];
          });
        }
        setSuccess(`Event "${form.title.trim()}" created successfully.`);
        closeModal();
        router.refresh();
      } else if (modalMode === "edit" && editingEvent) {
        const res = await updateEvent(editingEvent.id, payload);
        if ("error" in res && res.error) {
          setModalError(res.error);
          return;
        }
        if ("event" in res && res.event) {
          const updated = normalizeAdminRow(res.event);
          setEvents((prev) =>
            prev.map((e) => {
              if (e.id === updated.id) return updated;
              return updated.featured ? { ...e, featured: false } : e;
            })
          );
        }
        setSuccess(`Event "${form.title.trim()}" updated successfully.`);
        closeModal();
        router.refresh();
      }
    });
  };

  const handleStatusChange = (ev: AdminEventRow, nextStatus: EventStatus) => {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await updateEventStatus(ev.id, nextStatus);
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      setEvents((prev) =>
        prev.map((item) =>
          item.id === ev.id
            ? {
                ...item,
                status: nextStatus,
                featured: nextStatus === "CANCELLED" ? false : item.featured,
              }
            : item
        )
      );
      setSuccess(`Updated "${ev.title}" status to ${nextStatus}.`);
      router.refresh();
    });
  };

  const handleToggleFeatured = (ev: AdminEventRow) => {
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await toggleEventFeatured(ev.id);
      if ("error" in res && res.error) {
        setError(res.error);
        return;
      }
      const nextFeatured =
        "featured" in res && typeof res.featured === "boolean"
          ? res.featured
          : !ev.featured;

      setEvents((prev) =>
        prev.map((item) => {
          if (item.id === ev.id) return { ...item, featured: nextFeatured };
          return nextFeatured ? { ...item, featured: false } : item;
        })
      );
      setSuccess(
        nextFeatured
          ? `"${ev.title}" is now the Featured Event.`
          : `Removed featured status from "${ev.title}".`
      );
      router.refresh();
    });
  };

  const handleRemoveAction = (mode: "cancel" | "delete") => {
    if (!removeTarget) return;
    const target = removeTarget;
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const res = await archiveOrDeleteEvent(target.id, mode);
      if ("error" in res && res.error) {
        setError(res.error);
        setRemoveTarget(null);
        return;
      }
      if (mode === "delete") {
        setEvents((prev) => prev.filter((item) => item.id !== target.id));
        setSuccess(`Permanently removed "${target.title}".`);
      } else {
        setEvents((prev) =>
          prev.map((item) =>
            item.id === target.id
              ? { ...item, status: "CANCELLED", featured: false }
              : item
          )
        );
        setSuccess(`Cancelled / archived "${target.title}". Existing registrations remain intact.`);
      }
      setRemoveTarget(null);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-sora text-2xl font-bold text-white flex items-center gap-2">
            <Calendar className="text-[var(--ch-gold-500)]" /> Events Management
          </h1>
          <p className="text-gray-400 text-xs mt-1">
            Create, edit, feature, cancel/archive, and manage community events stored in PostgreSQL.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Link
            href="/events"
            className="text-xs font-semibold text-[var(--ch-gold-400)] hover:text-white transition-colors"
          >
            View Public Events Page &rarr;
          </Link>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs text-black bg-[var(--ch-gold-500)] hover:bg-[var(--ch-gold-400)] transition-colors"
          >
            <Plus size={15} /> Create New Event
          </button>
        </div>
      </div>

      {/* Feedback Banners */}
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

      {/* Search & Filter Bar */}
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
            placeholder="Search by event title or location..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0D0D1F] border border-[var(--ch-border)] text-xs text-white placeholder:text-gray-500 focus:outline-none focus:border-[var(--ch-gold-500)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "ALL" | EventStatus)}
            aria-label="Filter by status"
            className="px-3 py-2 rounded-xl bg-[#0D0D1F] border border-[var(--ch-border)] text-gray-200 focus:outline-none focus:border-[var(--ch-gold-500)]"
          >
            <option value="ALL">All Statuses</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as "ALL" | EventCategory)}
            aria-label="Filter by category"
            className="px-3 py-2 rounded-xl bg-[#0D0D1F] border border-[var(--ch-border)] text-gray-200 focus:outline-none focus:border-[var(--ch-gold-500)]"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setFeaturedOnly((v) => !v)}
            className={`px-3.5 py-2 rounded-xl font-semibold border inline-flex items-center gap-1.5 transition-colors ${
              featuredOnly
                ? "bg-[var(--ch-gold-500)] text-black border-[var(--ch-gold-500)]"
                : "bg-[#0D0D1F] text-gray-300 border-[var(--ch-border)] hover:text-white"
            }`}
          >
            <Star size={12} /> Featured Only
          </button>
        </div>
      </div>

      {/* Events Table */}
      <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#14142B] text-gray-400 uppercase tracking-wider text-[10px] font-bold border-b border-[var(--ch-border)]">
              <tr>
                <th className="px-5 py-4">Event Title</th>
                <th className="px-5 py-4">Slug</th>
                <th className="px-5 py-4">Category</th>
                <th className="px-5 py-4">Date</th>
                <th className="px-5 py-4">Location</th>
                <th className="px-5 py-4">Registrations</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Featured</th>
                <th className="px-5 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--ch-border)]">
              {paginatedEvents.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-10 text-center text-gray-500">
                    No events match your current search or filters.
                  </td>
                </tr>
              ) : (
                paginatedEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-5 py-4 max-w-[220px]">
                      <span className="font-semibold text-white block text-sm truncate">
                        {ev.title}
                      </span>
                      {ev.tagline && (
                        <span className="text-[11px] text-gray-500 block truncate">
                          {ev.tagline}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 font-mono text-[11px] text-gray-400 whitespace-nowrap">
                      /events/{ev.slug}
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-orange-950/60 text-orange-300 border border-orange-500/30 text-[10px] font-bold">
                        {ev.category}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-gray-300 whitespace-nowrap">
                      <span>
                        {new Date(ev.startAt).toLocaleDateString(undefined, {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                      {ev.timing && (
                        <span className="block text-[11px] text-gray-500">{ev.timing}</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-gray-300 max-w-[180px]">
                      <span className="flex items-center gap-1.5 truncate">
                        <MapPin size={12} className="text-[var(--ch-gold-500)] shrink-0" />
                        <span className="truncate">
                          {ev.isOnline ? ev.location || "Online" : ev.location || "TBA"}
                        </span>
                      </span>
                      {ev.venue && (
                        <span className="block text-[11px] text-gray-500 truncate pl-4">
                          {ev.venue}
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-4 font-mono font-bold text-white whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-gray-300">
                        <Users size={13} className="text-[var(--ch-gold-500)]" />
                        {ev.registrationsCount}
                        {ev.capacity ? ` / ${ev.capacity}` : ""}
                      </span>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <select
                        value={ev.status}
                        disabled={isPending}
                        onChange={(e) =>
                          handleStatusChange(ev, e.target.value as EventStatus)
                        }
                        aria-label={`Change status for ${ev.title}`}
                        className={`px-2.5 py-1 rounded-full border text-[10px] font-bold bg-[#05050F] outline-none cursor-pointer ${statusBadgeClasses(
                          ev.status
                        )}`}
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st} className="bg-[#0D0D1F] text-white">
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-5 py-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(ev)}
                        disabled={isPending || ev.status === "CANCELLED"}
                        title={
                          ev.status === "CANCELLED"
                            ? "Cancelled events cannot be featured"
                            : ev.featured
                            ? "Remove Featured"
                            : "Mark as Featured"
                        }
                        className={`px-2.5 py-1 rounded-full border text-[10px] font-bold inline-flex items-center gap-1 transition-colors disabled:opacity-40 ${
                          ev.featured
                            ? "bg-[var(--ch-gold-500)] text-black border-[var(--ch-gold-500)]"
                            : "border-white/15 text-gray-400 hover:border-[var(--ch-gold-500)] hover:text-white"
                        }`}
                      >
                        <Star size={11} />
                        {ev.featured ? "Featured" : "Set Featured"}
                      </button>
                    </td>
                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setViewTarget(ev)}
                          className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white transition-colors inline-flex items-center gap-1"
                        >
                          <Eye size={12} /> View
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(ev)}
                          disabled={isPending}
                          className="px-2.5 py-1 rounded-lg border border-white/10 hover:border-[var(--ch-gold-500)] text-gray-300 hover:text-white transition-colors inline-flex items-center gap-1 disabled:opacity-40"
                        >
                          <Edit2 size={12} /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setRemoveTarget(ev)}
                          disabled={isPending}
                          className="px-2.5 py-1 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-colors inline-flex items-center gap-1 disabled:opacity-40"
                        >
                          <Trash2 size={12} /> Remove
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
          totalItems={filteredEvents.length}
          onPageChange={setPage}
        />
      </div>

      {/* Create / Edit Event Modal */}
      {modalMode && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-3xl rounded-2xl bg-[#0D0D1F] border border-[var(--ch-gold-500)]/40 p-6 text-white shadow-2xl my-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="font-sora text-lg font-bold flex items-center gap-2">
                  <Calendar className="text-[var(--ch-gold-500)]" size={18} />
                  {modalMode === "create" ? "Create New Event" : "Edit Event"}
                </h2>
                <p className="text-gray-400 text-xs mt-0.5">
                  {modalMode === "create"
                    ? "Create a new event stored directly in PostgreSQL."
                    : `Editing "${editingEvent?.title}" (${editingEvent?.registrationsCount ?? 0} existing registrations preserved)`}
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

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] border-b border-[var(--ch-border)] pb-1.5">
                  Basic Information
                </h3>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Event Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      placeholder="e.g. BUILDSETU 2026"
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
                      placeholder="e.g. buildsetu-2026"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs font-mono text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">Tagline</label>
                    <input
                      type="text"
                      value={form.tagline}
                      onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                      placeholder="e.g. National Prototype & AI Hackathon"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Category *
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({ ...form, category: e.target.value as EventCategory })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    >
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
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
                    placeholder="Concise summary for event cards..."
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Full Description *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Full event description displayed on the event detail page..."
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>
              </div>

              {/* Event Details */}
              <div className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] border-b border-[var(--ch-border)] pb-1.5">
                  Event Details &amp; Schedule
                </h3>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Start Date &amp; Time *
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={form.startAtLocal}
                      onChange={(e) =>
                        setForm({ ...form, startAtLocal: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      End Date &amp; Time *
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={form.endAtLocal}
                      onChange={(e) => setForm({ ...form, endAtLocal: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Display Timing
                    </label>
                    <input
                      type="text"
                      value={form.timing}
                      onChange={(e) => setForm({ ...form, timing: e.target.value })}
                      placeholder="e.g. 9:00 AM - 6:00 PM"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={form.duration}
                      onChange={(e) => setForm({ ...form, duration: e.target.value })}
                      placeholder="e.g. 8 HOURS"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">Format</label>
                    <input
                      type="text"
                      value={form.format}
                      onChange={(e) => setForm({ ...form, format: e.target.value })}
                      placeholder="e.g. 100% Online Hackathon"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3.5 items-end">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Location {form.isOnline ? "" : "*"}
                    </label>
                    <input
                      type="text"
                      required={!form.isOnline}
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      placeholder={form.isOnline ? "Online" : "e.g. Delhi NCR"}
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">Venue</label>
                    <input
                      type="text"
                      value={form.venue}
                      onChange={(e) => setForm({ ...form, venue: e.target.value })}
                      placeholder="e.g. Innovation Auditorium"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-gray-200 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isOnline}
                      onChange={(e) => setForm({ ...form, isOnline: e.target.checked })}
                    />
                    <span>Online Event</span>
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Online Event Link (if applicable)
                  </label>
                  <input
                    type="text"
                    value={form.onlineLink}
                    onChange={(e) => setForm({ ...form, onlineLink: e.target.value })}
                    placeholder="https://meet.google.com/... or Discord link"
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>
              </div>

              {/* Media & Registration */}
              <div className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] border-b border-[var(--ch-border)] pb-1.5">
                  Media &amp; Registration
                </h3>
                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Banner Image URL
                    </label>
                    <input
                      type="text"
                      value={form.bannerUrl}
                      onChange={(e) => setForm({ ...form, bannerUrl: e.target.value })}
                      placeholder="https://... or /image/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Cover Image URL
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

                <div className="grid sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Registration Link
                    </label>
                    <input
                      type="text"
                      value={form.registrationLink}
                      onChange={(e) =>
                        setForm({ ...form, registrationLink: e.target.value })
                      }
                      placeholder="https://unstop.com/..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Capacity
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={form.capacity}
                      onChange={(e) => setForm({ ...form, capacity: e.target.value })}
                      placeholder="Optional max seats"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Participation / Team Size
                    </label>
                    <input
                      type="text"
                      value={form.participationType}
                      onChange={(e) =>
                        setForm({ ...form, participationType: e.target.value })
                      }
                      placeholder="e.g. Individual / 2–4 Team"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-gray-400 mb-1">
                    Registration Information
                  </label>
                  <input
                    type="text"
                    value={form.registrationInfo}
                    onChange={(e) =>
                      setForm({ ...form, registrationInfo: e.target.value })
                    }
                    placeholder="Instructions shown in the registration box..."
                    className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>
              </div>

              {/* Additional Information */}
              <div className="space-y-3">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] border-b border-[var(--ch-border)] pb-1.5">
                  Additional Information (Overview, Highlights, Perks)
                </h3>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Badge Link
                    </label>
                    <input
                      type="text"
                      value={form.badgeLink}
                      onChange={(e) => setForm({ ...form, badgeLink: e.target.value })}
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Exclusive Perk
                    </label>
                    <input
                      type="text"
                      value={form.exclusivePerk}
                      onChange={(e) =>
                        setForm({ ...form, exclusivePerk: e.target.value })
                      }
                      placeholder="e.g. Select CODEHIVE for community certificates..."
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Pillars (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={form.pillarsCsv}
                      onChange={(e) => setForm({ ...form, pillarsCsv: e.target.value })}
                      placeholder="e.g. BUILD, COLLABORATE, CREATE"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-gray-400 mb-1">
                      Highlights (one per line)
                    </label>
                    <textarea
                      rows={2}
                      value={form.highlightsLines}
                      onChange={(e) =>
                        setForm({ ...form, highlightsLines: e.target.value })
                      }
                      placeholder="100% ONLINE HACKATHON&#10;NATIONAL RECOGNITION"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-4 gap-2.5">
                  <input
                    type="text"
                    value={form.overviewLocation}
                    onChange={(e) =>
                      setForm({ ...form, overviewLocation: e.target.value })
                    }
                    placeholder="01 Overview Location"
                    className="px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                  <input
                    type="text"
                    value={form.overviewTiming}
                    onChange={(e) =>
                      setForm({ ...form, overviewTiming: e.target.value })
                    }
                    placeholder="01 Overview Timing"
                    className="px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                  <input
                    type="text"
                    value={form.overviewDuration}
                    onChange={(e) =>
                      setForm({ ...form, overviewDuration: e.target.value })
                    }
                    placeholder="01 Overview Duration"
                    className="px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                  <input
                    type="text"
                    value={form.overviewFormat}
                    onChange={(e) =>
                      setForm({ ...form, overviewFormat: e.target.value })
                    }
                    placeholder="01 Overview Format"
                    className="px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white focus:outline-none focus:border-[var(--ch-gold-500)]"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3.5">
                  <div className="space-y-2">
                    <span className="block text-[11px] text-gray-400">
                      02 Participants Section
                    </span>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={form.participantsTitle}
                        onChange={(e) =>
                          setForm({ ...form, participantsTitle: e.target.value })
                        }
                        placeholder="Section title"
                        className="px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white"
                      />
                      <input
                        type="text"
                        value={form.participantsCount}
                        onChange={(e) =>
                          setForm({ ...form, participantsCount: e.target.value })
                        }
                        placeholder="Count (e.g. 150 or Solo/2-4)"
                        className="px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white"
                      />
                    </div>
                    <input
                      type="text"
                      value={form.participantsSubtitle}
                      onChange={(e) =>
                        setForm({ ...form, participantsSubtitle: e.target.value })
                      }
                      placeholder="Subtitle"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white"
                    />
                    <textarea
                      rows={2}
                      value={form.participantsPointsLines}
                      onChange={(e) =>
                        setForm({ ...form, participantsPointsLines: e.target.value })
                      }
                      placeholder="Bullet points (one per line)"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white"
                    />
                  </div>

                  <div className="space-y-2">
                    <span className="block text-[11px] text-gray-400">
                      03 Inside Event Section
                    </span>
                    <input
                      type="text"
                      value={form.insideTitle}
                      onChange={(e) => setForm({ ...form, insideTitle: e.target.value })}
                      placeholder="Section title (e.g. INSIDE HACKFORGE)"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white"
                    />
                    <textarea
                      rows={4}
                      value={form.insidePointsLines}
                      onChange={(e) =>
                        setForm({ ...form, insidePointsLines: e.target.value })
                      }
                      placeholder="Bullet points (one per line)"
                      className="w-full px-3 py-2 rounded-lg bg-[#05050F] border border-[var(--ch-border)] text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Publishing Controls */}
              <div className="rounded-xl bg-[#05050F] border border-[var(--ch-border)] p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <label className="text-xs text-gray-300 font-semibold">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as EventStatus,
                        featured:
                          e.target.value === "CANCELLED" ? false : form.featured,
                      })
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#0D0D1F] border border-[var(--ch-border)] text-xs text-white"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="inline-flex items-center gap-2 text-xs text-gray-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    disabled={form.status === "CANCELLED"}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  />
                  <span>Mark as Featured Event</span>
                </label>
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
                    ? "Create Event"
                    : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Event Details Modal */}
      {viewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl bg-[#0D0D1F] border border-[var(--ch-border)] p-6 text-white shadow-2xl my-8 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-orange-950/60 text-orange-300 border border-orange-500/30 text-[10px] font-bold">
                    {viewTarget.category}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${statusBadgeClasses(
                      viewTarget.status
                    )}`}
                  >
                    {viewTarget.status}
                  </span>
                  {viewTarget.featured && (
                    <span className="px-2.5 py-0.5 rounded-full bg-[var(--ch-gold-500)] text-black text-[10px] font-bold">
                      Featured
                    </span>
                  )}
                </div>
                <h2 className="font-sora text-xl font-bold">{viewTarget.title}</h2>
                {viewTarget.tagline && (
                  <p className="text-xs text-[var(--ch-gold-300)] mt-0.5">
                    {viewTarget.tagline}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setViewTarget(null)}
                aria-label="Close event preview"
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-black/30 border border-white/5 rounded-xl p-4">
              <div>
                <span className="block text-gray-500 text-[10px] uppercase">Start</span>
                <span>{new Date(viewTarget.startAt).toLocaleString()}</span>
              </div>
              <div>
                <span className="block text-gray-500 text-[10px] uppercase">Location</span>
                <span>
                  {viewTarget.isOnline
                    ? viewTarget.location || "Online"
                    : viewTarget.location || "TBA"}
                </span>
              </div>
              <div>
                <span className="block text-gray-500 text-[10px] uppercase">
                  Registrations
                </span>
                <span>
                  {viewTarget.registrationsCount}
                  {viewTarget.capacity ? ` / ${viewTarget.capacity}` : ""}
                </span>
              </div>
            </div>

            <p className="text-xs text-gray-300 whitespace-pre-wrap leading-relaxed">
              {viewTarget.description}
            </p>

            <div className="flex items-center justify-between pt-3 border-t border-[var(--ch-border)] text-xs">
              <span className="font-mono text-gray-500">/events/{viewTarget.slug}</span>
              <Link
                href={`/events/${viewTarget.slug}`}
                target="_blank"
                className="inline-flex items-center gap-1.5 font-semibold text-[var(--ch-gold-400)] hover:text-white"
              >
                Open Public Event Page <ExternalLink size={13} />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Remove / Cancel Confirmation Modal */}
      {removeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-[#0D0D1F] border border-red-500/40 p-6 text-white shadow-2xl">
            <h2 className="font-sora text-lg font-bold text-white mb-2 flex items-center gap-2">
              <Archive className="text-red-400" size={18} />
              {removeTarget.registrationsCount > 0
                ? "Cancel / Archive Event?"
                : "Cancel or Remove Event?"}
            </h2>
            <p className="text-xs text-gray-300 leading-relaxed mb-3">
              Selected event:{" "}
              <strong className="text-white">&ldquo;{removeTarget.title}&rdquo;</strong> (
              <span className="font-mono text-gray-400">/events/{removeTarget.slug}</span>).
            </p>

            {removeTarget.registrationsCount > 0 ? (
              <div className="p-3 rounded-xl bg-yellow-950/40 border border-yellow-500/30 text-yellow-200 text-xs mb-4">
                This event has{" "}
                <strong>{removeTarget.registrationsCount} registration(s)</strong>. To
                preserve member registration records, permanent deletion is disabled —
                cancelling/archiving will set status to <strong>CANCELLED</strong> and
                hide it from upcoming/featured lists.
              </div>
            ) : (
              <p className="text-xs text-gray-400 mb-4">
                You can either <strong>Cancel / Archive</strong> (set status to CANCELLED)
                or <strong>Delete Permanently</strong> (0 registrations exist).
              </p>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-[var(--ch-border)]">
              <button
                type="button"
                onClick={() => setRemoveTarget(null)}
                disabled={isPending}
                className="px-4 py-2 rounded-lg text-xs text-gray-400 hover:text-white"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleRemoveAction("cancel")}
                disabled={isPending || removeTarget.status === "CANCELLED"}
                className="px-4 py-2 rounded-lg font-semibold text-xs border border-yellow-500/40 text-yellow-300 hover:bg-yellow-500/10 disabled:opacity-40"
              >
                {isPending ? "Updating..." : "Cancel / Archive"}
              </button>
              {canHardDelete && removeTarget.registrationsCount === 0 && (
                <button
                  type="button"
                  onClick={() => handleRemoveAction("delete")}
                  disabled={isPending}
                  className="px-4 py-2 rounded-lg font-bold text-xs text-white bg-red-600 hover:bg-red-500 disabled:opacity-50"
                >
                  {isPending ? "Deleting..." : "Delete Permanently"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
