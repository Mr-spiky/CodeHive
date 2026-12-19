import { getEventBySlug } from "@/lib/data/events";
import { getCurrentUser } from "@/lib/auth";
import { notFound } from "next/navigation";
import { Calendar, MapPin, Clock, Users, Trophy, ExternalLink, CheckCircle, ArrowRight, Gift, Award } from "lucide-react";
import { EventRegisterButton } from "@/components/events/EventRegisterButton";
import Link from "next/link";

export const revalidate = 0;

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [event, user] = await Promise.all([
    getEventBySlug(slug),
    getCurrentUser(),
  ]);

  if (!event) notFound();

  const isCancelled = event.status === "CANCELLED";

  let isRegistered = false;
  if (user) {
    try {
      const { prisma } = await import("@/lib/prisma");
      const reg = await prisma.eventRegistration.findFirst({
        where: { userId: user.id, eventId: event.id },
      });
      isRegistered = !!reg;
    } catch {
      isRegistered = false;
    }
  }

  const startDate = new Date(event.startAt);

  return (
    <main className="min-h-screen bg-[#05050F] pt-28 pb-20 text-white">
      <div className="max-w-5xl mx-auto px-6 lg:px-10">
        {/* Back Link */}
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-xs font-semibold text-gray-400 hover:text-[var(--ch-gold-500)] mb-8 transition-colors"
        >
          &larr; Back to all events
        </Link>

        {/* Hero Header */}
        <div className="rounded-3xl bg-gradient-to-br from-[#1a1505] via-[#0D0D1F] to-[#05050F] border border-[var(--ch-gold-700)]/40 p-8 md:p-12 relative overflow-hidden mb-12">
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-[var(--ch-gold-500)]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="text-xs font-bold tracking-widest uppercase text-black bg-[var(--ch-gold-500)] px-3 py-1 rounded-full">
              {event.category}
            </span>
            {event.featured && !isCancelled && (
              <span className="text-xs font-bold tracking-widest uppercase text-[var(--ch-gold-300)] border border-[var(--ch-gold-500)]/40 px-3 py-1 rounded-full">
                Featured Event
              </span>
            )}
            {isCancelled && (
              <span className="text-xs font-bold tracking-widest uppercase text-red-300 bg-red-950/70 border border-red-500/40 px-3 py-1 rounded-full">
                Cancelled
              </span>
            )}
            {event.status === "COMPLETED" && (
              <span className="text-xs font-bold tracking-widest uppercase text-gray-300 bg-white/10 border border-white/20 px-3 py-1 rounded-full">
                Completed
              </span>
            )}
          </div>

          <h1 className="font-sora text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-3">
            {event.title.toUpperCase()}
          </h1>

          {event.tagline && (
            <p className="text-lg md:text-xl font-semibold text-[var(--ch-gold-300)] mb-6">
              {event.tagline}
            </p>
          )}

          {/* Pillars Bar */}
          {event.pillars && event.pillars.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 md:gap-4 py-3 px-4 rounded-xl bg-black/40 border border-[var(--ch-gold-700)]/30 text-xs md:text-sm font-bold text-gray-300 mb-8">
              {event.pillars.map((pillar, idx) => (
                <span key={pillar} className="flex items-center gap-2 md:gap-4">
                  <span className="text-[var(--ch-gold-400)]">{pillar}</span>
                  {idx < event.pillars!.length - 1 && <span className="text-gray-600">•</span>}
                </span>
              ))}
            </div>
          )}

          {/* Exclusive Perk Callout */}
          {event.exclusivePerk && (
            <div className="flex items-start gap-3 rounded-xl bg-[var(--ch-gold-500)]/10 border border-[var(--ch-gold-500)]/40 px-4 py-3 text-xs md:text-sm text-[var(--ch-gold-200)] mb-6">
              <Gift size={18} className="text-[var(--ch-gold-400)] shrink-0 mt-0.5" />
              <div>
                <span className="font-bold uppercase tracking-wider text-[var(--ch-gold-400)] mr-2">
                  Exclusive Perk:
                </span>
                <span>{event.exclusivePerk}</span>
              </div>
            </div>
          )}

          {/* Quick Meta */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[var(--ch-gold-700)]/20 text-xs text-gray-300 mb-8">
            <div className="flex items-center gap-2.5">
              <Calendar size={16} className="text-[var(--ch-gold-500)] shrink-0" />
              <div>
                <span className="block text-gray-500 text-[10px] uppercase font-bold">Date</span>
                <span>{startDate.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Clock size={16} className="text-[var(--ch-gold-500)] shrink-0" />
              <div>
                <span className="block text-gray-500 text-[10px] uppercase font-bold">Timing</span>
                <span>{event.timing || "Full Day"}</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin size={16} className="text-[var(--ch-gold-500)] shrink-0" />
              <div>
                <span className="block text-gray-500 text-[10px] uppercase font-bold">Location</span>
                <span>{event.venue ? `${event.location} • ${event.venue}` : event.location}</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Users size={16} className="text-[var(--ch-gold-500)] shrink-0" />
              <div>
                <span className="block text-gray-500 text-[10px] uppercase font-bold">
                  {event.participationType ? "Team Size" : "Capacity"}
                </span>
                <span>{event.participationType || (event.capacity ? `${event.capacity} Curated` : "Open")}</span>
              </div>
            </div>
          </div>

          {/* Action CTA buttons */}
          <div className="flex flex-wrap items-center gap-4">
            {!isCancelled && event.registrationLink ? (
              <a
                href={event.registrationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-sm font-bold text-black bg-gradient-to-r from-[var(--ch-gold-700)] to-[var(--ch-gold-500)] hover:scale-105 transition-transform"
              >
                Register on Unstop <ExternalLink size={15} />
              </a>
            ) : null}
            {!isCancelled && event.onlineLink ? (
              <a
                href={event.onlineLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-bold text-blue-300 bg-blue-500/10 border border-blue-500/30 hover:bg-blue-500/20 transition-colors"
              >
                Join Online Link <ExternalLink size={15} />
              </a>
            ) : null}
            {event.badgeLink ? (
              <a
                href={event.badgeLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-bold text-[var(--ch-gold-300)] bg-[var(--ch-gold-500)]/10 border border-[var(--ch-gold-500)]/40 hover:bg-[var(--ch-gold-500)]/20 transition-colors"
              >
                <Award size={15} /> Get Participant Badge
              </a>
            ) : null}
            <a
              href="#details"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold text-gray-300 bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
            >
              Event Details &darr;
            </a>
          </div>
        </div>

        {/* Point to Point Sections */}
        <div id="details" className="space-y-8 mb-12">
          {/* 01 EVENT OVERVIEW */}
          {event.overview && (
            <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-gold-700)]/30 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--ch-gold-500)] text-black font-sora font-extrabold text-sm">
                  01
                </span>
                <h2 className="font-sora text-xl md:text-2xl font-bold text-white tracking-wide">
                  EVENT OVERVIEW
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl bg-black/40 border border-white/5 p-4">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] mb-1">
                    Location
                  </span>
                  <span className="font-sora text-base font-semibold text-white">
                    {event.overview.location}
                  </span>
                </div>
                <div className="rounded-xl bg-black/40 border border-white/5 p-4">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] mb-1">
                    Timing
                  </span>
                  <span className="font-sora text-base font-semibold text-white">
                    {event.overview.timing}
                  </span>
                </div>
                <div className="rounded-xl bg-black/40 border border-white/5 p-4">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] mb-1">
                    Duration
                  </span>
                  <span className="font-sora text-base font-semibold text-white">
                    {event.overview.duration}
                  </span>
                </div>
                <div className="rounded-xl bg-black/40 border border-white/5 p-4">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[var(--ch-gold-400)] mb-1">
                    Format
                  </span>
                  <span className="font-sora text-base font-semibold text-white">
                    {event.overview.format}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 02 CURATED PARTICIPANTS */}
          {event.participants && (
            <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-gold-700)]/30 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--ch-gold-500)] text-black font-sora font-extrabold text-sm">
                  02
                </span>
                <div>
                  <h2 className="font-sora text-xl md:text-2xl font-bold text-white tracking-wide">
                    {event.participants.title || "CURATED PARTICIPANTS"}
                  </h2>
                  <span className="text-xs text-[var(--ch-gold-300)] font-semibold">
                    {event.participants.count} {event.participants.subtitle}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                {event.participants.points.map((pt, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl bg-black/30 border border-white/5 p-4">
                    <CheckCircle size={18} className="text-[var(--ch-gold-500)] shrink-0 mt-0.5" />
                    <span className="text-gray-200 text-sm md:text-base leading-relaxed">{pt}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 03 INSIDE HACKFORGE */}
          {event.insideEvent && (
            <div className="rounded-2xl bg-[#0D0D1F] border border-[var(--ch-gold-700)]/30 p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--ch-gold-500)] text-black font-sora font-extrabold text-sm">
                  03
                </span>
                <h2 className="font-sora text-xl md:text-2xl font-bold text-white tracking-wide">
                  {event.insideEvent.title}
                </h2>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                {event.insideEvent.points.map((pt, i) => (
                  <div key={i} className="flex items-start gap-3 rounded-xl bg-black/30 border border-white/5 p-4">
                    <Trophy size={18} className="text-[var(--ch-gold-500)] shrink-0 mt-0.5" />
                    <span className="text-gray-200 text-sm leading-relaxed">{pt}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 4 Pillars / Highlights Pill Grid */}
        {event.highlights && event.highlights.length > 0 && (
          <div className="mb-12">
            <h3 className="font-sora text-sm uppercase tracking-widest text-gray-400 font-bold mb-4 text-center">
              Event Highlights
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {event.highlights.map((h) => (
                <div
                  key={h}
                  className="rounded-2xl bg-gradient-to-b from-[#171408] to-[#0D0D1F] border border-[var(--ch-gold-700)]/40 p-4 text-center flex items-center justify-center min-h-[90px]"
                >
                  <span className="font-sora text-xs md:text-sm font-extrabold text-[var(--ch-gold-300)] tracking-wide uppercase">
                    {h}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Description / Additional Notes */}
        <div className="rounded-2xl bg-[#0D0D1F]/60 border border-[var(--ch-border)] p-6 md:p-8 mb-12">
          <h3 className="font-sora text-lg font-bold text-white mb-3">About This Event</h3>
          <p className="text-gray-300 leading-relaxed whitespace-pre-wrap text-sm md:text-base">
            {event.description}
          </p>
        </div>

        {/* Registration Box */}
        <div className="rounded-2xl bg-gradient-to-r from-[#191505] to-[#0D0D1F] border border-[var(--ch-gold-500)]/40 p-8 text-center">
          {isCancelled ? (
            <>
              <h3 className="font-sora text-2xl font-bold text-red-300 mb-2">Event Cancelled</h3>
              <p className="text-gray-400 text-sm max-w-lg mx-auto">
                This event has been cancelled and registrations are closed. Explore other upcoming events on the Events page.
              </p>
            </>
          ) : (
            <>
              <h3 className="font-sora text-2xl font-bold text-white mb-2">Ready to Participate?</h3>
              <p className="text-gray-400 text-sm max-w-lg mx-auto mb-6">
                {event.registrationInfo ||
                  "Register your profile now. Shortlisted candidates will receive confirmation and hackathon entry details."}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-4">
                {event.registrationLink && (
                  <a
                    href={event.registrationLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-sm font-bold text-black bg-gradient-to-r from-[var(--ch-gold-700)] to-[var(--ch-gold-500)] hover:scale-105 transition-transform"
                  >
                    Apply via Unstop <ArrowRight size={16} />
                  </a>
                )}
                {event.badgeLink && (
                  <a
                    href={event.badgeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-bold text-[var(--ch-gold-300)] bg-[var(--ch-gold-500)]/10 border border-[var(--ch-gold-500)]/40 hover:bg-[var(--ch-gold-500)]/20 transition-colors"
                  >
                    <Award size={16} /> Get Participant Badge
                  </a>
                )}
              </div>

              <EventRegisterButton eventId={event.id} isLoggedIn={!!user} initialRegistered={isRegistered} />
            </>
          )}
        </div>
      </div>
    </main>
  );
}
