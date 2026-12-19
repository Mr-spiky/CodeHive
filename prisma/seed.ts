// Master database seeder — coordinates separated seed modules.
import { PrismaClient } from "../src/generated/prisma";
import { seedUsers } from "./seed-users";
import { seedEvents } from "./seed-events";
import { seedBlog } from "./seed-blog";
import { seedTeam } from "./seed-team";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // 1. Users & Mock Roles
  await seedUsers(prisma);

  // 2. Events
  await seedEvents(prisma);

  // 3. Blog Posts
  await seedBlog(prisma);

  // 4. Team Members
  await seedTeam(prisma);

  // ── CHALLENGE ────────────────────────────────────────────────────────────────

  const challenge = await prisma.challenge.upsert({
    where: { slug: "45-day-coding-challenge" },
    update: {},
    create: {
      slug: "45-day-coding-challenge",
      title: "Skill Consistency Challenge",
      description:
        "Check in daily with real proof of work — a commit, a LeetCode solution, a deployed feature — for 45 days straight. No skipping. Build the habit.",
      durationDays: 45,
      startAt: new Date(),
      endAt: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
      xpPerCheckIn: 10,
    },
  });

  // ── BADGE ────────────────────────────────────────────────────────────────────

  await prisma.badge.upsert({
    where: { slug: "challenge-finisher" },
    update: {},
    create: {
      slug: "challenge-finisher",
      name: "Challenge Finisher",
      description: "Completed a full challenge without breaking the streak.",
      iconKey: "hex-flame",
      criteria: "Complete all check-ins for a challenge",
    },
  });

  await prisma.badge.upsert({
    where: { slug: "early-bird" },
    update: {},
    create: {
      slug: "early-bird",
      name: "Early Bird",
      description: "Registered for an event within 24 hours of it opening.",
      iconKey: "hex-star",
      criteria: "Register for an event within 24 hours of opening",
    },
  });

  console.log(`✅ Seeded challenge: ${challenge.title}`);
  console.log(`✅ Seeded 2 badges`);
  console.log("");
  console.log("NOTE: TeamMember, Testimonial, BlogPost, Partner tables are");
  console.log("intentionally empty — add real content via the Admin Panel.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => await prisma.$disconnect());

