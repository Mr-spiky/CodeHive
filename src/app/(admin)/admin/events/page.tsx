import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import {
  EventManagementTable,
  AdminEventRow,
} from "@/components/admin/EventManagementTable";

export default async function AdminEventsPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");

  const ALLOWED = ["SUPER_ADMIN", "ADMIN", "ORGANIZER"];
  if (!ALLOWED.includes(user.role)) {
    redirect(user.role === "CONTENT_ADMIN" ? "/admin/content" : "/");
  }

  const rawEvents = await prisma.event.findMany({
    orderBy: { startAt: "asc" },
    include: {
      _count: {
        select: { registrations: true },
      },
    },
  });

  const events: AdminEventRow[] = rawEvents.map((ev) => ({
    id: ev.id,
    slug: ev.slug,
    title: ev.title,
    tagline: ev.tagline,
    shortDescription: ev.shortDescription,
    description: ev.description,
    bannerUrl: ev.bannerUrl,
    coverUrl: ev.coverUrl,
    category: ev.category,
    location: ev.location,
    venue: ev.venue,
    isOnline: ev.isOnline,
    onlineLink: ev.onlineLink,
    startAt: ev.startAt.toISOString(),
    endAt: ev.endAt.toISOString(),
    timing: ev.timing,
    duration: ev.duration,
    format: ev.format,
    status: ev.status,
    capacity: ev.capacity,
    participationType: ev.participationType,
    registrationLink: ev.registrationLink,
    registrationInfo: ev.registrationInfo,
    badgeLink: ev.badgeLink,
    exclusivePerk: ev.exclusivePerk,
    pillars: Array.isArray(ev.pillars) ? (ev.pillars as string[]) : null,
    overview: (ev.overview as AdminEventRow["overview"]) ?? null,
    participants: (ev.participants as AdminEventRow["participants"]) ?? null,
    insideEvent: (ev.insideEvent as AdminEventRow["insideEvent"]) ?? null,
    highlights: Array.isArray(ev.highlights) ? (ev.highlights as string[]) : null,
    featured: ev.featured,
    registrationsCount: ev._count.registrations,
  }));

  const canHardDelete = user.role === "SUPER_ADMIN" || user.role === "ADMIN";

  return (
    <EventManagementTable
      initialEvents={events}
      canHardDelete={canHardDelete}
    />
  );
}

