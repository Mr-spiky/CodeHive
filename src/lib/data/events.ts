// Single source of truth for CodeHive events.
// Edit this file directly on GitHub to add, update, or feature events.
// Changes pushed to GitHub will instantly reflect on the website.

export interface EventSection {
  badge: string;
  title: string;
  points?: string[];
  details?: Record<string, string>;
}

export interface CodeHiveEvent {
  id: string;
  slug: string;
  title: string;
  tagline?: string;
  shortDescription?: string;
  description: string;
  category: "HACKATHON" | "BOOTCAMP" | "WORKSHOP" | "WEBINAR" | "MEETUP";
  location: string;
  venue?: string;
  isOnline: boolean;
  onlineLink?: string;
  startAt: string; // ISO string
  endAt: string;
  timing?: string;
  duration?: string;
  format?: string;
  capacity?: number;
  featured: boolean;
  status: "UPCOMING" | "LIVE" | "COMPLETED" | "CANCELLED";
  bannerUrl?: string;
  coverUrl?: string;
  registrationLink?: string;
  registrationInfo?: string;
  badgeLink?: string;
  exclusivePerk?: string;
  participationType?: string;
  pillars?: string[];
  overview?: {
    location: string;
    timing: string;
    duration: string;
    format: string;
  };
  participants?: {
    title?: string;
    count: string;
    subtitle: string;
    points: string[];
  };
  insideEvent?: {
    title: string;
    points: string[];
  };
  highlights?: string[];
}

export const CODEHIVE_EVENTS: CodeHiveEvent[] = [
  {
    id: "buildsetu-2026",
    slug: "buildsetu-2026",
    title: "BUILDSETU 2026",
    tagline: "National Prototype & AI Hackathon • Powered by Gyan Setu • Community Partner: CodeHive",
    description:
      "Ready to turn your ideas into reality? Participate in BUILDSETU 2026 – National Prototype & AI Hackathon, powered by Gyan Setu, with CodeHive as Community Partner! 100% Online Hackathon — participate from anywhere in India. Individual or teams of 2–4 members (inter-college teams allowed). Registration Deadline: 25 December 2026 | Round 1: 27–30 December 2026 | Final Prototype: 2–8 January 2027. Exclusive Perk: Select CODEHIVE while registering to be eligible for special community certificates. No travel. No geographical barriers. Just build, innovate and showcase!",
    category: "HACKATHON",
    location: "100% Online (Anywhere in India)",
    isOnline: true,
    startAt: "2026-12-27T00:00:00+05:30",
    endAt: "2027-01-08T23:59:59+05:30",
    timing: "Reg. Deadline: 25 Dec 2026",
    duration: "27 Dec 2026 – 8 Jan 2027",
    format: "100% Online Hackathon",
    participationType: "Individual / 2–4 Team",
    featured: true,
    status: "UPCOMING",
    registrationLink: "https://tinyurl.com/buildsetu-unstop",
    badgeLink: "https://buildsetu-badge.netlify.app",
    exclusivePerk:
      "Select CODEHIVE while registering to be eligible for special community certificates.",
    pillars: ["100% ONLINE", "BUILD", "INNOVATE", "SHOWCASE"],
    overview: {
      location: "Anywhere in India (100% Online)",
      timing: "Deadline: 25 December 2026",
      duration: "R1: 27–30 Dec | Final: 2–8 Jan 2027",
      format: "National Prototype & AI Hackathon",
    },
    participants: {
      title: "TEAM & ELIGIBILITY",
      count: "Solo / 2–4",
      subtitle: "Members per Team (Inter-college teams allowed)",
      points: [
        "100% Online Hackathon — participate from anywhere in India",
        "Participate as an Individual or in teams of 2–4 members",
        "Inter-college teams allowed — collaborate across campuses",
        "No travel. No geographical barriers. Just build, innovate and showcase!",
      ],
    },
    insideEvent: {
      title: "TIMELINE, PERKS & RECOGNITION",
      points: [
        "Registration Deadline: 25 December 2026",
        "Round 1: 27–30 December 2026",
        "Final Prototype: 2–8 January 2027",
        "Certificates, national recognition & exclusive CodeHive community certificate benefits",
        "EXCLUSIVE PERK: Select CODEHIVE while registering to be eligible for special community certificates",
        "Claim your official participant badge at buildsetu-badge.netlify.app",
      ],
    },
    highlights: [
      "100% ONLINE HACKATHON",
      "SOLO OR 2–4 MEMBER TEAMS",
      "EXCLUSIVE CODEHIVE PERK",
      "NATIONAL RECOGNITION",
    ],
  },
  {
    id: "hackforge-2026",
    slug: "hackforge",
    title: "Hackforge",
    tagline: "IDEAS INTO IMPACT — AN 8 HOUR HACKATHON",
    description:
      "Hackforge is an intensive 8-hour offline hackathon bringing together 150 curated developers, builders, and innovators in Delhi NCR to turn ideas into real-world impact.",
    category: "HACKATHON",
    location: "Delhi NCR",
    isOnline: false,
    startAt: "2026-12-15T09:00:00+05:30",
    endAt: "2026-12-15T18:00:00+05:30",
    timing: "9:00 AM - 6:00 PM",
    duration: "8 HOURS",
    format: "Offline Technology Event",
    capacity: 150,
    featured: false,
    status: "UPCOMING",
    registrationLink: "https://unstop.com/hackforge-2k26",
    pillars: ["BUILD", "COLLABORATE", "CREATE", "GROW TOGETHER"],
    overview: {
      location: "Delhi NCR",
      timing: "9:00 AM - 6:00 PM",
      duration: "8 HOURS",
      format: "Offline Technology Event",
    },
    participants: {
      count: "150",
      subtitle: "Shortlisted & Curated Attendees",
      points: [
        "Quality profiles selected through registration approval",
        "Students, developers, builders & creators",
        "Diverse backgrounds with a focus on innovation and real-world impact",
      ],
    },
    insideEvent: {
      title: "INSIDE HACKFORGE",
      points: [
        "Work on real-world problems",
        "Challenge-based activities throughout the event",
        "Build meaningful connections with peers, mentors and industry",
        "Fun activities beyond just coding",
        "Goodies and more for all participants",
      ],
    },
    highlights: [
      "150 CURATED PARTICIPANTS",
      "HIGH-QUALITY PARTICIPATION",
      "REAL-WORLD CHALLENGES",
      "NETWORKING OPPORTUNITIES",
    ],
  },
  {
    id: "build-with-ai-2027",
    slug: "build-with-ai-hackathon-2027",
    title: "Build with AI — Hackathon 2027",
    tagline: "48 hours. Real problems. Real AI solutions.",
    description:
      "48 hours. Real problems. Build AI-powered solutions that matter. Open to all skill levels — solo or in teams of up to 4. Prizes worth ₹1,50,000 across categories.",
    category: "HACKATHON",
    location: "Online",
    isOnline: true,
    startAt: "2027-02-08T09:00:00+05:30",
    endAt: "2027-02-10T09:00:00+05:30",
    timing: "48 Hours",
    duration: "48 Hours",
    format: "Online Hackathon",
    capacity: 500,
    featured: false,
    status: "UPCOMING",
    highlights: ["₹1,50,000 IN PRIZES", "AI & LLM MENTORS", "GLOBAL ATTENDEES"],
  },
  {
    id: "fullstack-web3-bootcamp",
    slug: "fullstack-web3-bootcamp",
    title: "Full-Stack Web3 Bootcamp",
    tagline: "Hands-on Solidity, Hardhat, Ethers.js & dApps",
    description:
      "A 3-day intensive bootcamp covering Solidity, Hardhat, Ethers.js and building real dApps on Ethereum. You will deploy your first smart contract on day 1 and ship a mini DeFi project by day 3.",
    category: "BOOTCAMP",
    location: "CodeHive Campus, Delhi NCR",
    isOnline: false,
    startAt: "2027-03-01T09:30:00+05:30",
    endAt: "2027-03-03T17:00:00+05:30",
    timing: "9:30 AM - 5:00 PM",
    duration: "3 Days",
    format: "In-Person Intensive",
    capacity: 60,
    featured: false,
    status: "UPCOMING",
  },
  {
    id: "open-source-sprint-april",
    slug: "open-source-sprint-april",
    title: "Open Source Sprint — April Edition",
    tagline: "Level up your GitHub portfolio with guided OSS contributions",
    description:
      "A community-run weekend where contributors at all levels work together on curated open-source issues. Maintainers from popular Indian OSS projects will be live on call to guide and review PRs.",
    category: "WORKSHOP",
    location: "Online (Discord + GitHub)",
    isOnline: true,
    startAt: "2027-04-05T10:00:00+05:30",
    endAt: "2027-04-06T20:00:00+05:30",
    timing: "Weekend",
    duration: "2 Days",
    format: "Online Sprint",
    capacity: 200,
    featured: false,
    status: "UPCOMING",
  },
  {
    id: "career-in-tech-panel-2026",
    slug: "career-in-tech-panel-2026",
    title: "Career in Tech — Live Panel",
    tagline: "Candid conversations with engineers, PMs, and founders",
    description:
      "Candid conversations with engineers, PMs, and founders at top startups and MNCs. Topics include cracking SDE interviews, breaking into product management, building in public, and navigating layoffs.",
    category: "WEBINAR",
    location: "Online (YouTube Live + Discord)",
    isOnline: true,
    startAt: "2026-11-20T19:00:00+05:30",
    endAt: "2026-11-20T21:00:00+05:30",
    timing: "7:00 PM - 9:00 PM",
    duration: "2 Hours",
    format: "Live Webinar",
    capacity: 500,
    featured: false,
    status: "UPCOMING",
  },
];

function parseJsonField<T>(val: unknown): T | undefined {
  if (val === null || val === undefined) return undefined;
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return undefined;
    }
  }
  return val as T;
}

const STATIC_EVENT_MAP = new Map(CODEHIVE_EVENTS.map((e) => [e.slug, e]));

function mapDbEvent(dbEv: any): CodeHiveEvent {
  const fb = STATIC_EVENT_MAP.get(dbEv.slug);
  return {
    id: dbEv.id,
    slug: dbEv.slug,
    title: dbEv.title,
    tagline: dbEv.tagline ?? fb?.tagline,
    shortDescription: dbEv.shortDescription ?? fb?.shortDescription,
    description: dbEv.description,
    category: (dbEv.category as CodeHiveEvent["category"]) || "MEETUP",
    location: dbEv.location || (dbEv.isOnline ? "Online" : "TBA"),
    venue: dbEv.venue ?? undefined,
    isOnline: dbEv.isOnline,
    onlineLink: dbEv.onlineLink ?? undefined,
    startAt: dbEv.startAt.toISOString(),
    endAt: dbEv.endAt.toISOString(),
    timing: dbEv.timing ?? fb?.timing,
    duration: dbEv.duration ?? fb?.duration,
    format: dbEv.format ?? fb?.format,
    capacity: dbEv.capacity ?? undefined,
    featured: dbEv.featured,
    status: (dbEv.status as CodeHiveEvent["status"]) || "UPCOMING",
    bannerUrl: dbEv.bannerUrl ?? undefined,
    coverUrl: dbEv.coverUrl ?? undefined,
    registrationLink: dbEv.registrationLink ?? fb?.registrationLink,
    registrationInfo: dbEv.registrationInfo ?? undefined,
    badgeLink: dbEv.badgeLink ?? fb?.badgeLink,
    exclusivePerk: dbEv.exclusivePerk ?? fb?.exclusivePerk,
    participationType: dbEv.participationType ?? fb?.participationType,
    pillars: parseJsonField<string[]>(dbEv.pillars) ?? fb?.pillars,
    overview: parseJsonField<CodeHiveEvent["overview"]>(dbEv.overview) ?? fb?.overview,
    participants:
      parseJsonField<CodeHiveEvent["participants"]>(dbEv.participants) ?? fb?.participants,
    insideEvent:
      parseJsonField<CodeHiveEvent["insideEvent"]>(dbEv.insideEvent) ?? fb?.insideEvent,
    highlights: parseJsonField<string[]>(dbEv.highlights) ?? fb?.highlights,
  };
}

/** Pick featured event from an already-fetched event list without extra DB queries. */
export function pickFeaturedEvent(events: CodeHiveEvent[]): CodeHiveEvent | null {
  return (
    events.find((e) => e.featured && e.status !== "CANCELLED") ||
    events.find((e) => e.status === "UPCOMING" || e.status === "LIVE") ||
    null
  );
}

// Primary source of truth is PostgreSQL via Prisma.
// CODEHIVE_EVENTS is used only to bootstrap an empty DB (via seed-events.ts)
// or as an offline/build-time fallback when no DB connection is available.
export async function getAllEvents(): Promise<CodeHiveEvent[]> {
  try {
    const { rawPrisma } = await import("@/lib/prisma");
    const dbEvents = await rawPrisma.event.findMany({ orderBy: { startAt: "asc" } });

    if (!dbEvents || dbEvents.length === 0) {
      return CODEHIVE_EVENTS;
    }

    return dbEvents.map(mapDbEvent);
  } catch {
    return CODEHIVE_EVENTS;
  }
}

export async function getFeaturedEvent(): Promise<CodeHiveEvent | null> {
  try {
    const { rawPrisma } = await import("@/lib/prisma");
    const featured = await rawPrisma.event.findFirst({
      where: { featured: true, status: { not: "CANCELLED" } },
      orderBy: { startAt: "asc" },
    });
    if (featured) return mapDbEvent(featured);

    const active = await rawPrisma.event.findFirst({
      where: { status: { in: ["UPCOMING", "LIVE"] } },
      orderBy: { startAt: "asc" },
    });
    if (active) return mapDbEvent(active);

    const anyCount = await rawPrisma.event.count();
    return anyCount === 0 ? pickFeaturedEvent(CODEHIVE_EVENTS) : null;
  } catch {
    return pickFeaturedEvent(CODEHIVE_EVENTS);
  }
}

export async function getEventBySlug(slug: string): Promise<CodeHiveEvent | null> {
  const candidates = [slug];
  if (slug === "hackforge-2k26") candidates.push("hackforge");
  if (slug === "hackforge") candidates.push("hackforge-2k26");

  try {
    const { rawPrisma } = await import("@/lib/prisma");
    const dbEv = await rawPrisma.event.findFirst({
      where: {
        OR: candidates.map((s) => ({ slug: { equals: s, mode: "insensitive" } })),
      },
    });
    if (dbEv) return mapDbEvent(dbEv);

    const anyCount = await rawPrisma.event.count();
    if (anyCount === 0) {
      return (
        CODEHIVE_EVENTS.find((e) =>
          candidates.some((s) => e.slug.toLowerCase() === s.toLowerCase())
        ) || null
      );
    }
    return null;
  } catch {
    return (
      CODEHIVE_EVENTS.find((e) =>
        candidates.some((s) => e.slug.toLowerCase() === s.toLowerCase())
      ) || null
    );
  }
}

