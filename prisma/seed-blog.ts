// Seed demo blog posts into the live database.
// Topics match CodeHive's theme: dev community, coding, AI, open source, career.
import { PrismaClient } from "../src/generated/prisma";


const posts = [
  {
    slug: "how-to-build-your-first-open-source-contribution",
    title: "How to Make Your First Open Source Contribution (And Not Panic)",
    excerpt:
      "Open source can feel intimidating. This step-by-step guide takes you from finding the right repo to getting your first PR merged — without the overwhelm.",
    category: "Open Source",
    tags: JSON.stringify(["open-source", "github", "beginners", "git"]),
    authorName: "Rohan Verma",
    readMinutes: 7,
    publishedAt: new Date("2026-10-01T09:00:00+05:30"),
    content: `Open source is one of the best ways to grow as a developer — but finding where to start can feel overwhelming. You open GitHub, search "good first issue", and get 80,000 results. Here's how to cut through the noise.

## Step 1: Pick a project you actually use

The best first contribution is to something you already understand. If you use a library daily, you've probably already hit a bug or noticed a docs improvement. That's your in.

## Step 2: Set up locally and read CONTRIBUTING.md

Every serious project has a CONTRIBUTING.md. Read it before you write a single line. It'll tell you how to fork, branch, and submit PRs in a way the maintainers actually want.

## Step 3: Start with documentation

Docs PRs get merged fast because they're low-risk and high-value. Fix a typo, clarify a confusing example, or add a missing step to the setup guide. It counts. It ships. You learn the workflow.

## Step 4: Leave a comment before you code

Found a bug you want to fix? Comment on the issue first: "Hey, I'd like to work on this — is it still open?" This avoids duplicated effort and signals to maintainers that you're engaged.

## Step 5: Keep your PR small

One change per PR. Focused PRs get reviewed faster and merged more reliably. Avoid refactoring everything you touch.

The first merged PR is the hardest. After that, it gets addictive.`,
    published: true,
  },
  {
    slug: "building-consistent-coding-habits-the-45-day-rule",
    title: "The 45-Day Rule: How We Built the Skill Consistency Challenge",
    excerpt:
      "Consistency beats intensity every time. Here's the research and thinking behind CodeHive's 45-day challenge — and why 45 days specifically.",
    category: "Community",
    tags: JSON.stringify(["consistency", "habits", "challenge", "productivity"]),
    authorName: "Arjun Mehta",
    readMinutes: 5,
    publishedAt: new Date("2026-10-08T10:00:00+05:30"),
    content: `Most developers don't fail because they lack talent. They fail because they lack consistency. A 2-hour coding session once a week will never beat 30 minutes every day for 45 days.

## Why 45 days?

Research on habit formation (most notably Phillippa Lally's 2010 UCL study) found that it takes an average of 66 days to form a new habit — but simple behaviours can lock in as early as 18 days, and complex ones closer to 254. We chose 45 as a middle ground: long enough to feel real, short enough to feel achievable.

## What counts as a check-in?

We were intentional here. You need proof of work:
- A GitHub commit (screenshot or link)
- A solved LeetCode/Codeforces problem
- A deployed feature or fix
- A pull request opened or reviewed
- A course lesson completed with notes

Passive consumption (watching a YouTube video without building anything) doesn't count. The goal is active creation.

## The psychology of streaks

Streaks work because losing one hurts more than building one feels good. That's loss aversion, and it's powerful. The challenge UI shows your current streak front-and-centre to make that psychological pressure real.

## What happens after 45 days?

You get the Challenge Finisher badge, XP added to your profile, and more importantly — a daily coding habit you didn't have before.

Start your streak today. Day 1 is always the easiest.`,
    published: true,
  },
  {
    slug: "ai-tools-every-developer-should-know-in-2027",
    title: "AI Tools Every Developer Should Know in 2027",
    excerpt:
      "The AI landscape moves fast. Here's a curated, opinionated list of tools that actually make a difference in a developer's daily workflow — not just demos.",
    category: "AI & Tools",
    tags: JSON.stringify(["ai", "productivity", "tools", "llm", "copilot"]),
    authorName: "Karan Joshi",
    readMinutes: 9,
    publishedAt: new Date("2026-10-14T08:30:00+05:30"),
    content: `Everyone's talking about AI, but most lists are either ads or hype. Here's an honest look at what's actually worth your time in 2027.

## Code Generation & Completion

**GitHub Copilot** remains the standard for inline completions. It's deeply integrated into VS Code, and the newer agent mode lets it plan and execute multi-file changes. Worth the subscription if you're coding 4+ hours a day.

**Cursor** is the editor-level alternative. It offers a chat interface alongside your code, which is useful when you want to explain a change to a codebase you inherited. The "apply to file" feature is genuinely fast.

## Debugging & Understanding Code

**Sourcegraph Cody** excels at codebase-wide questions. "Where is this function called?" or "What does this module do?" across a large repo is where it shines.

## Writing & Documentation

**Notion AI** for drafting technical specs and READMEs. Give it bullet points, get back a structured document. It's not a replacement for thinking, but it removes the blank-page problem.

## What to be careful about

AI tools can make you faster at writing wrong code. The autocomplete doesn't know your business logic. Always read what you accept. Use these tools to reduce typing, not to replace understanding.

## The bottom line

Pick one code generation tool and get fluent in it. Don't switch every week chasing the newest model. Depth of use matters more than width of tools.`,
    published: true,
  },
  {
    slug: "system-design-primer-for-student-developers",
    title: "System Design for Students: Where to Start Without Getting Lost",
    excerpt:
      "System design interviews terrify most students. This no-fluff primer covers the mental models you need before diving into distributed systems theory.",
    category: "Career",
    tags: JSON.stringify(["system-design", "interview", "backend", "architecture"]),
    authorName: "Dr. Suresh Rathi",
    readMinutes: 11,
    publishedAt: new Date("2026-10-19T11:00:00+05:30"),
    content: `System design is where most students feel most underprepared in technical interviews. The good news: it's a learnable skill, not an innate talent.

## Start with mental models, not architectures

Before you learn about Kafka, Cassandra, or CDNs — understand these three concepts:

**1. Latency vs Throughput**
Latency is how long one request takes. Throughput is how many requests you handle per second. Optimising for one often hurts the other. Know which one your system cares about.

**2. Consistency vs Availability (CAP Theorem)**
When a network partition happens, you can either keep serving (availability) or keep data accurate (consistency) — not always both. Most real systems pick a point on this spectrum and live with the trade-off.

**3. Stateless vs Stateful services**
Stateless services scale horizontally with ease (spin up more instances). Stateful ones need coordination. Default to stateless until you have a reason not to.

## The interview framework that works

When asked to design a system:
1. Clarify requirements (2-3 minutes): Who are the users? What's the scale? Read or write heavy?
2. Draw the high-level diagram: client → API gateway → services → DB
3. Deep dive on one component: "Let me go deeper on the database choice"
4. Identify bottlenecks: "At 10M users, this becomes the problem"
5. Propose solutions: caching, sharding, queues

## The most common mistake

Over-engineering in the first 5 minutes. Start simple. Add complexity when you can justify it with scale numbers.

Resources worth your time: the ByteByteGo newsletter, Alex Xu's System Design Interview book, and Grokking the System Design Interview course.`,
    published: true,
  },
  {
    slug: "hackathon-survival-guide-48-hours",
    title: "The 48-Hour Hackathon Survival Guide",
    excerpt:
      "Hackathons are chaotic, sleep-deprived, and one of the best things you can do for your career. Here's how to actually finish — and win.",
    category: "Events",
    tags: JSON.stringify(["hackathon", "teamwork", "project", "tips"]),
    authorName: "Vikram Singh",
    readMinutes: 6,
    publishedAt: new Date("2026-10-22T07:00:00+05:30"),
    content: `I've been to 14 hackathons. I've won 3, shipped 11, and completely failed to finish exactly once. Here's everything I've learned.

## Before it starts

**Pick your stack before you arrive.** A hackathon is not the time to try a new framework. Use what you know. Speed beats novelty.

**Define your MVP in the first hour.** Write down the one core feature that makes your project work. Everything else is a bonus. Build the MVP first, then layer on top.

**Assign roles on day 1.** Even in a 2-person team: who owns the backend? Who owns the frontend? Who handles the presentation? Ambiguity wastes hours.

## During the build

**Commit early and often.** You don't want to lose 6 hours of work to a laptop crash or a bad rebase.

**Fake what you can't build.** If you're pitching a mobile app but only have a web app, that's fine. Judges want to see the idea and a working demo — not production-ready code.

**Sleep at least 4 hours.** This is non-negotiable. Decisions made on 0 sleep are bad decisions. Bad code written at 4am takes 3x longer to debug at 9am.

## The demo

The demo is 70% of winning. A polished 3-minute presentation of a half-finished product beats a rough demo of a complete product almost every time.

Structure: problem → solution → demo → impact → what's next.

Keep the live demo to 90 seconds max. If it can go wrong, it will. Have a recorded backup.

## After the hackathon

Clean up the repo, write a README, and post it on LinkedIn. Even if you didn't win, shipping something you built in 48 hours is genuinely impressive.`,
    published: true,
  },
  {
    slug: "web3-for-web-developers-the-real-learning-path",
    title: "Web3 for Web Developers: The Honest Learning Path",
    excerpt:
      "Forget the hype. If you already know JavaScript, here's exactly what you need to learn to build real decentralised applications — in order.",
    category: "Web3",
    tags: JSON.stringify(["web3", "solidity", "ethereum", "blockchain", "javascript"]),
    authorName: "Ananya Patel",
    readMinutes: 8,
    publishedAt: new Date("2026-10-25T09:00:00+05:30"),
    content: `Web3 has a reputation problem. The space is full of tutorials that teach you to deploy a token in 15 minutes without explaining what's actually happening. Here's a different approach.

## What you already know that applies

If you know JavaScript, you're closer than you think:
- Async/await patterns translate directly to interacting with wallets and contracts
- JSON is how you read from the blockchain (via ABI)
- REST-like thinking applies to reading contract state vs writing transactions

## The actual learning order

**1. Understand the Ethereum model first (1-2 weeks)**
Before writing a line of Solidity, understand: what is a transaction? What is gas? What is the difference between an EOA (externally owned account) and a smart contract? Read the Ethereum docs, not a YouTube tutorial.

**2. Solidity basics (2-3 weeks)**
Start with the official Solidity docs. Build a simple storage contract, then a basic token, then a voting system. CryptoZombies is a genuinely good interactive course.

**3. Hardhat for local development (1 week)**
Hardhat is your local Ethereum network for development. Learn to compile, deploy, and test contracts with it before touching a real testnet.

**4. Ethers.js to connect frontend (1-2 weeks)**
This is where your JavaScript knowledge kicks in hard. Ethers.js is the library that lets your React/Next.js app talk to the blockchain. Learn wallet connection, reading contract state, and sending transactions.

**5. Build something real**
An NFT minting page, a simple DAO voting system, or a basic DeFi swap. It doesn't need to be original — it needs to be yours, built from scratch.

## What to ignore for now

Layer 2s, cross-chain bridges, MEV, and zero-knowledge proofs are real and important — but they're advanced topics. Master the basics first.

The Web3 Bootcamp we're running in March covers exactly this path in 3 focused days.`,
    published: true,
  },
  {
    slug: "from-lurker-to-contributor-building-in-public",
    title: "From Lurker to Contributor: Why Building in Public Changed My Career",
    excerpt:
      "Sharing your work online feels terrifying. Here's why it's the single highest-leverage thing a junior developer can do — and how to start today.",
    category: "Community",
    tags: JSON.stringify(["building-in-public", "community", "twitter", "career", "networking"]),
    authorName: "Divya Nair",
    readMinutes: 5,
    publishedAt: new Date("2026-10-26T08:00:00+05:30"),
    content: `For 18 months after I started coding, I built things in private. I was scared they weren't good enough to share. Then I posted a tweet about a side project — a small CLI tool I'd built to automate something annoying — and everything changed.

## What happened when I posted

The tweet got 400 likes, 3 developers asked if they could contribute, and one of them was a senior engineer at a company I admired. That conversation led to an internship.

The project wasn't impressive. The code wasn't perfect. But it was real, it was mine, and it solved a real problem.

## Why building in public works

**It creates serendipity.** The right person seeing your work at the right time is how most opportunities happen. Keeping your work private makes serendipity impossible.

**It forces clarity.** Explaining what you built and why makes you understand it better. If you can't write 3 sentences about your project, you don't understand it yet.

**It compounds over time.** Every post is a tiny asset. Your profile becomes a portfolio of your thinking and building over time.

## How to start

Start small. Tweet about what you learned today. Share a screenshot of something you built this week. Write a 2-paragraph post about a bug you fixed and what you learned.

You don't need to be an expert to share. You just need to be one step ahead of where someone else is.

Join CodeHive. Post your projects. Check in on the challenge. We're building a community where showing up is the point.`,
    published: true,
  },
];

export async function seedBlog(prisma: PrismaClient) {
  console.log("🌱 Seeding blog posts...");

  for (const post of posts) {
    await prisma.blogPost.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        category: post.category,
        tags: post.tags,
        authorName: post.authorName,
        readMinutes: post.readMinutes,
        published: post.published,
        publishedAt: post.publishedAt,
      },
      create: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        coverUrl: null,
        category: post.category,
        tags: post.tags,
        authorName: post.authorName,
        readMinutes: post.readMinutes,
        published: post.published,
        publishedAt: post.publishedAt,
      },
    });
  }

  console.log(`✅ Seeded ${posts.length} blog posts across ${new Set(posts.map((p) => p.category)).size} categories`);
}

if (process.argv[1]?.includes("seed-blog")) {
  const p = new PrismaClient();
  seedBlog(p)
    .catch((e) => {
      console.error(e);
      process.exit(1);
    })
    .finally(async () => await p.$disconnect());
}
