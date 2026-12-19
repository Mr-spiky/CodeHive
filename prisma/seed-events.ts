import { Prisma, PrismaClient } from "../src/generated/prisma";
import { CODEHIVE_EVENTS } from "../src/lib/data/events";

function toJsonInput(value: unknown): Prisma.InputJsonValue | undefined {
  if (value === undefined || value === null) return undefined;
  return value as Prisma.InputJsonValue;
}

export async function seedEvents(prisma: PrismaClient) {
  console.log("🌱 Seeding events (non-destructive backfill)...");

  for (const ev of CODEHIVE_EVENTS) {
    const existing = await prisma.event.findUnique({ where: { slug: ev.slug } });

    if (!existing) {
      await prisma.event.create({
        data: {
          slug: ev.slug,
          title: ev.title,
          tagline: ev.tagline ?? null,
          shortDescription: ev.shortDescription ?? null,
          description: ev.description,
          bannerUrl: ev.bannerUrl ?? null,
          coverUrl: ev.coverUrl ?? null,
          category: ev.category,
          location: ev.location,
          venue: ev.venue ?? null,
          isOnline: ev.isOnline,
          onlineLink: ev.onlineLink ?? null,
          startAt: new Date(ev.startAt),
          endAt: new Date(ev.endAt),
          timing: ev.timing ?? null,
          duration: ev.duration ?? null,
          format: ev.format ?? null,
          status: ev.status,
          capacity: ev.capacity ?? null,
          participationType: ev.participationType ?? null,
          registrationLink: ev.registrationLink ?? null,
          registrationInfo: ev.registrationInfo ?? null,
          badgeLink: ev.badgeLink ?? null,
          exclusivePerk: ev.exclusivePerk ?? null,
          pillars: toJsonInput(ev.pillars),
          overview: toJsonInput(ev.overview),
          participants: toJsonInput(ev.participants),
          insideEvent: toJsonInput(ev.insideEvent),
          highlights: toJsonInput(ev.highlights),
          featured: ev.featured,
          createdById: "system",
        },
      });
    } else {
      // Backfill ONLY missing rich fields; preserve admin edits, status, featured & registrations
      await prisma.event.update({
        where: { id: existing.id },
        data: {
          tagline: existing.tagline ?? ev.tagline ?? null,
          shortDescription: existing.shortDescription ?? ev.shortDescription ?? null,
          timing: existing.timing ?? ev.timing ?? null,
          duration: existing.duration ?? ev.duration ?? null,
          format: existing.format ?? ev.format ?? null,
          participationType: existing.participationType ?? ev.participationType ?? null,
          registrationLink: existing.registrationLink ?? ev.registrationLink ?? null,
          badgeLink: existing.badgeLink ?? ev.badgeLink ?? null,
          exclusivePerk: existing.exclusivePerk ?? ev.exclusivePerk ?? null,
          pillars: existing.pillars === null ? toJsonInput(ev.pillars) : undefined,
          overview: existing.overview === null ? toJsonInput(ev.overview) : undefined,
          participants: existing.participants === null ? toJsonInput(ev.participants) : undefined,
          insideEvent: existing.insideEvent === null ? toJsonInput(ev.insideEvent) : undefined,
          highlights: existing.highlights === null ? toJsonInput(ev.highlights) : undefined,
        },
      });
    }
  }

  console.log(`✅ Verified/seeded ${CODEHIVE_EVENTS.length} events`);
}

