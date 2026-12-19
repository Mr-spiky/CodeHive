"use server";
import bcrypt from "bcrypt";
import { isDatabaseConfigured, prisma, rawPrisma, runWithDbRetry } from "@/lib/prisma";
import { createSession, deleteSession, getCurrentUser } from "@/lib/auth";
import { Prisma } from "@/generated/prisma";
import type { EventCategory, EventStatus, Role, TeamCategory } from "@/generated/prisma";

export async function signUp(email: string, username: string, name: string, password: string) {
  if (!isDatabaseConfigured) {
    console.error("[Auth] Sign-up aborted: Invalid database environment configuration.");
    return { error: "Authentication service is misconfigured. Please contact an administrator." };
  }

  try {
    const existing = await runWithDbRetry(
      () =>
        rawPrisma.user.findFirst({
          where: {
            OR: [
              { email: { equals: email.trim(), mode: "insensitive" } },
              { username: { equals: username.trim(), mode: "insensitive" } },
            ],
          },
        }),
      "signUp.lookup"
    );
    if (existing) return { error: "Email or username already in use" };

    const hashed = await bcrypt.hash(password, 10);
    const user = await rawPrisma.user.create({
      data: {
        email: email.trim().toLowerCase(),
        username: username.trim(),
        name: name.trim(),
        password: hashed,
      },
    });
    await createSession(user.id, user.email);
    return { success: true };
  } catch (err) {
    console.error("[Auth] Sign-up failed:", err);
    return { error: "Unable to create account right now. Please try again." };
  }
}

export async function signIn(emailOrUsername: string, password: string) {
  const trimmed = emailOrUsername.trim();
  if (!trimmed || !password) {
    return { error: "Email/username and password are required." };
  }

  if (!isDatabaseConfigured) {
    console.error("[Auth] Sign-in aborted: Invalid environment configuration (no direct PostgreSQL URL).");
    return { error: "Authentication service is misconfigured. Please contact an administrator." };
  }

  let user;
  try {
    user = await runWithDbRetry(
      () =>
        rawPrisma.user.findFirst({
          where: {
            OR: [
              { email: { equals: trimmed, mode: "insensitive" } },
              { username: { equals: trimmed, mode: "insensitive" } },
            ],
          },
        }),
      "signIn.userLookup"
    );
  } catch (err: any) {
    const msg = String(err?.message || "");
    const isMissingEngine = msg.includes("could not locate the Query Engine");
    const isDbUnavailable =
      !isMissingEngine &&
      (err?.name === "PrismaClientInitializationError" ||
        err?.code === "P1001" ||
        err?.code === "P1002" ||
        err?.code === "P1017" ||
        msg.includes("Can't reach database server") ||
        msg.includes("Connection terminated"));

    console.error(
      `[Auth] ${isMissingEngine ? "Prisma query engine missing" : isDbUnavailable ? "Database unavailable" : "User lookup failed"}:`,
      { code: err?.code, name: err?.name, message: msg }
    );

    if (isMissingEngine) {
      return { error: "Authentication runtime failed to initialize. Please contact an administrator." };
    }
    if (isDbUnavailable) {
      return { error: "Unable to connect to authentication service. Please try again." };
    }
    return { error: "Authentication lookup error. Please try again." };
  }

  if (!user) {
    console.info("[Auth] Sign-in rejected: user not found.");
    return { error: "Invalid credentials" };
  }

  let passwordValid = false;
  try {
    passwordValid = await bcrypt.compare(password, user.password);
  } catch (err: any) {
    console.error("[Auth] Password verification failed:", {
      userId: user.id,
      name: err?.name,
      message: err?.message,
    });
    return { error: "Authentication verification failed. Please try again." };
  }

  if (!passwordValid) {
    console.info("[Auth] Sign-in rejected: invalid password.", { userId: user.id });
    return { error: "Invalid credentials" };
  }

  if (user.isActive === false) {
    console.info("[Auth] Sign-in rejected: account deactivated.", { userId: user.id });
    return { error: "This account has been deactivated. Please contact an administrator." };
  }

  try {
    await createSession(user.id, user.email);
  } catch (err: any) {
    console.error("[Auth] Session creation failed during sign-in:", {
      userId: user.id,
      reason: err?.message,
    });
    return { error: "Unable to start your session. Please try again." };
  }

  return { success: true, role: user.role };
}

export async function signOut() {
  await deleteSession();
}

export async function getAuthStatus() {
  const user = await getCurrentUser();
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    username: user.username,
    role: user.role,
    email: user.email,
  };
}

// ─────────────────────────────────────────────
// SUPER ADMIN: USER & ROLE MANAGEMENT
// ─────────────────────────────────────────────

export async function getSuperAdminUsers() {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "SUPER_ADMIN") {
    return { error: "Unauthorized. Super Admin access required." };
  }
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });
  return { users };
}

export async function createUserBySuperAdmin(data: {
  username: string;
  email: string;
  name: string;
  password: string;
  role: Role;
}) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "SUPER_ADMIN") {
    return { error: "Unauthorized. Super Admin access required." };
  }

  if (!data.username || !data.email || !data.password || !data.name) {
    return { error: "All fields are required." };
  }

  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { email: data.email.trim().toLowerCase() },
        { username: data.username.trim() },
      ],
    },
  });
  if (existing) return { error: "Username or email is already taken." };

  const hashedPassword = await bcrypt.hash(data.password, 10);
  const createdUser = await prisma.user.create({
    data: {
      username: data.username.trim(),
      email: data.email.trim().toLowerCase(),
      name: data.name.trim(),
      password: hashedPassword,
      role: data.role,
      isActive: true,
    },
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  const { revalidatePath } = await import("next/cache");
  revalidatePath("/admin/users");
  return { success: true, user: createdUser };
}

export async function updateUserRole(userId: string, newRole: Role) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "SUPER_ADMIN") {
    return { error: "Unauthorized. Super Admin access required." };
  }

  if (currentUser.id === userId && newRole !== "SUPER_ADMIN") {
    return { error: "You cannot change your own Super Admin role." };
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role: newRole },
  });

  const { revalidatePath } = await import("next/cache");
  revalidatePath("/admin/users");
  return { success: true };
}

// ─────────────────────────────────────────────
// BLOG MANAGEMENT (Super Admin, Admin, Content Admin)
// ─────────────────────────────────────────────

const BLOG_EDITOR_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN", "CONTENT_ADMIN"];
const BLOG_PUBLISHER_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN"];

function normalizeBlogSlug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function serializeBlogTags(tagsInput?: string): string {
  if (!tagsInput) return JSON.stringify([]);
  const parsed = Array.from(
    new Set(
      tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    )
  );
  return JSON.stringify(parsed);
}

function estimateReadMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function validateBlogPayload(data: {
  title: string;
  slug: string;
  authorName: string;
  excerpt: string;
  content: string;
  category: string;
  coverUrl?: string | null;
}) {
  const title = data.title.trim();
  const slug = normalizeBlogSlug(data.slug || data.title);
  const authorName = data.authorName.trim();
  const excerpt = data.excerpt.trim();
  const content = data.content.trim();
  const category = data.category.trim();
  const coverUrl = data.coverUrl?.trim() || null;

  if (!title) return { error: "Blog title is required." as const };
  if (!slug) return { error: "A valid URL slug is required." as const };
  if (!authorName) return { error: "Author name is required." as const };
  if (!category) return { error: "Category is required." as const };
  if (!excerpt) return { error: "Short description / excerpt is required." as const };
  if (!content) return { error: "Blog content is required." as const };
  if (coverUrl && !/^(https?:\/\/|\/)/i.test(coverUrl)) {
    return { error: "Cover image URL must start with http://, https://, or /." as const };
  }

  return {
    data: { title, slug, authorName, excerpt, content, category, coverUrl },
  };
}

async function revalidateBlogPaths(slugs: string[]) {
  const { revalidatePath } = await import("next/cache");
  revalidatePath("/admin/blogs");
  revalidatePath("/admin/content");
  revalidatePath("/blog");
  for (const slug of new Set(slugs.filter(Boolean))) {
    revalidatePath(`/blog/${slug}`);
  }
}

export interface BlogMutationInput {
  title: string;
  slug: string;
  authorName: string;
  excerpt: string;
  content: string;
  category: string;
  coverUrl?: string | null;
  tags?: string;
  published?: boolean;
}

export async function createBlogPost(input: BlogMutationInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !BLOG_EDITOR_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Blog management access required." };
  }

  const desiredPublished = Boolean(input.published);
  if (desiredPublished && !BLOG_PUBLISHER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Only Admin or Super Admin can publish blogs directly." };
  }

  const validated = validateBlogPayload(input);
  if ("error" in validated) return { error: validated.error };

  const { title, slug, authorName, excerpt, content, category, coverUrl } = validated.data;

  try {
    const existing = await rawPrisma.blogPost.findUnique({ where: { slug } });
    if (existing) {
      return { error: `A blog post with slug "${slug}" already exists.` };
    }

    const post = await rawPrisma.blogPost.create({
      data: {
        title,
        slug,
        authorName,
        excerpt,
        content,
        coverUrl,
        category,
        tags: serializeBlogTags(input.tags),
        readMinutes: estimateReadMinutes(content),
        published: desiredPublished,
        publishedAt: new Date(),
      },
    });

    await revalidateBlogPaths([post.slug]);
    return { success: true, post };
  } catch (err) {
    console.error("createBlogPost error:", err);
    return { error: "Failed to create blog post. Please try again." };
  }
}

export async function updateBlogPost(postId: string, input: BlogMutationInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !BLOG_EDITOR_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Blog management access required." };
  }

  const validated = validateBlogPayload(input);
  if ("error" in validated) return { error: validated.error };

  const { title, slug, authorName, excerpt, content, category, coverUrl } = validated.data;

  try {
    const existing = await rawPrisma.blogPost.findUnique({ where: { id: postId } });
    if (!existing) return { error: "Blog post not found." };

    const desiredPublished =
      typeof input.published === "boolean" ? input.published : existing.published;

    if (
      desiredPublished !== existing.published &&
      !BLOG_PUBLISHER_ROLES.includes(currentUser.role)
    ) {
      return { error: "Unauthorized. Only Admin or Super Admin can publish or unpublish blogs." };
    }

    const duplicate = await rawPrisma.blogPost.findFirst({
      where: { slug, id: { not: postId } },
    });
    if (duplicate) {
      return { error: `Another blog post already uses the slug "${slug}".` };
    }

    const post = await rawPrisma.blogPost.update({
      where: { id: postId },
      data: {
        title,
        slug,
        authorName,
        excerpt,
        content,
        coverUrl,
        category,
        tags:
          typeof input.tags === "string"
            ? serializeBlogTags(input.tags)
            : existing.tags,
        readMinutes: estimateReadMinutes(content),
        published: desiredPublished,
        publishedAt:
          !existing.published && desiredPublished ? new Date() : existing.publishedAt,
      },
    });

    await revalidateBlogPaths([existing.slug, post.slug]);
    return { success: true, post };
  } catch (err) {
    console.error("updateBlogPost error:", err);
    return { error: "Failed to update blog post. Please try again." };
  }
}

export async function toggleBlogPublish(postId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !BLOG_PUBLISHER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Admin or Super Admin access required to publish or unpublish." };
  }

  try {
    const post = await rawPrisma.blogPost.findUnique({ where: { id: postId } });
    if (!post) return { error: "Post not found." };

    const nextPublished = !post.published;
    const updated = await rawPrisma.blogPost.update({
      where: { id: postId },
      data: {
        published: nextPublished,
        publishedAt: nextPublished ? new Date() : post.publishedAt,
      },
    });

    await revalidateBlogPaths([updated.slug]);
    return { success: true, published: updated.published };
  } catch (err) {
    console.error("toggleBlogPublish error:", err);
    return { error: "Failed to update publication status." };
  }
}

export async function deleteBlogPost(postId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !BLOG_PUBLISHER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Only Admin or Super Admin can remove blogs." };
  }

  try {
    const existing = await rawPrisma.blogPost.findUnique({ where: { id: postId } });
    if (!existing) return { error: "Blog post not found." };

    await rawPrisma.blogPost.delete({ where: { id: postId } });
    await revalidateBlogPaths([existing.slug]);
    return { success: true };
  } catch (err) {
    console.error("deleteBlogPost error:", err);
    return { error: "Failed to delete blog post. Please try again." };
  }
}

export async function toggleUserStatus(userId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || currentUser.role !== "SUPER_ADMIN") {
    return { error: "Unauthorized. Super Admin access required." };
  }

  if (currentUser.id === userId) {
    return { error: "You cannot deactivate your own account." };
  }

  const target = await prisma.user.findUnique({ where: { id: userId } });
  if (!target) return { error: "User not found." };

  await prisma.user.update({
    where: { id: userId },
    data: { isActive: !target.isActive },
  });

  const { revalidatePath } = await import("next/cache");
  revalidatePath("/admin/users");
  return { success: true };
}

// ─────────────────────────────────────────────
// EVENTS MANAGEMENT (Super Admin, Admin, Organizer)
// ─────────────────────────────────────────────

const EVENT_MANAGER_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN", "ORGANIZER"];
const EVENT_DELETE_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN"];
const VALID_EVENT_CATEGORIES: EventCategory[] = [
  "HACKATHON",
  "WORKSHOP",
  "MEETUP",
  "WEBINAR",
  "BOOTCAMP",
];
const VALID_EVENT_STATUSES: EventStatus[] = [
  "UPCOMING",
  "LIVE",
  "COMPLETED",
  "CANCELLED",
];

export interface EventOverviewInput {
  location: string;
  timing: string;
  duration: string;
  format: string;
}

export interface EventParticipantsInput {
  title?: string;
  count: string;
  subtitle: string;
  points: string[];
}

export interface EventInsideInput {
  title: string;
  points: string[];
}

export interface EventMutationInput {
  title: string;
  slug: string;
  tagline?: string | null;
  shortDescription?: string | null;
  description: string;
  category: EventCategory;
  location?: string | null;
  venue?: string | null;
  isOnline: boolean;
  onlineLink?: string | null;
  startAt: string;
  endAt: string;
  timing?: string | null;
  duration?: string | null;
  format?: string | null;
  status: EventStatus;
  capacity?: number | null;
  participationType?: string | null;
  bannerUrl?: string | null;
  coverUrl?: string | null;
  registrationLink?: string | null;
  registrationInfo?: string | null;
  badgeLink?: string | null;
  exclusivePerk?: string | null;
  pillars?: string[] | null;
  overview?: EventOverviewInput | null;
  participants?: EventParticipantsInput | null;
  insideEvent?: EventInsideInput | null;
  highlights?: string[] | null;
  featured: boolean;
}

function isValidOptionalUrl(value?: string | null): boolean {
  if (!value) return true;
  return /^(https?:\/\/|\/)/i.test(value.trim());
}

function toOptionalJson(value: unknown): Prisma.InputJsonValue | Prisma.NullableJsonNullValueInput {
  if (value === null || value === undefined) return Prisma.DbNull;
  return value as Prisma.InputJsonValue;
}

function validateEventPayload(input: EventMutationInput) {
  const title = input.title.trim();
  const slug = normalizeBlogSlug(input.slug || input.title);
  const description = input.description.trim();
  const shortDescription = input.shortDescription?.trim() || null;
  const tagline = input.tagline?.trim() || null;
  const isOnline = Boolean(input.isOnline);
  const location = input.location?.trim() || (isOnline ? "Online" : "");
  const venue = input.venue?.trim() || null;
  const onlineLink = input.onlineLink?.trim() || null;
  const timing = input.timing?.trim() || null;
  const duration = input.duration?.trim() || null;
  const format = input.format?.trim() || null;
  const participationType = input.participationType?.trim() || null;
  const bannerUrl = input.bannerUrl?.trim() || null;
  const coverUrl = input.coverUrl?.trim() || null;
  const registrationLink = input.registrationLink?.trim() || null;
  const registrationInfo = input.registrationInfo?.trim() || null;
  const badgeLink = input.badgeLink?.trim() || null;
  const exclusivePerk = input.exclusivePerk?.trim() || null;

  if (!title) return { error: "Event title is required." as const };
  if (!slug) return { error: "A valid URL slug is required." as const };
  if (!description) return { error: "Event description is required." as const };
  if (!VALID_EVENT_CATEGORIES.includes(input.category)) {
    return { error: "Invalid event category." as const };
  }
  if (!VALID_EVENT_STATUSES.includes(input.status)) {
    return { error: "Invalid event status." as const };
  }
  if (!location) {
    return { error: "Location is required for offline events." as const };
  }

  const startAt = new Date(input.startAt);
  const endAt = new Date(input.endAt);
  if (Number.isNaN(startAt.getTime())) {
    return { error: "Valid start date and time is required." as const };
  }
  if (Number.isNaN(endAt.getTime())) {
    return { error: "Valid end date and time is required." as const };
  }
  if (endAt.getTime() < startAt.getTime()) {
    return { error: "End date/time must be after start date/time." as const };
  }

  let capacity: number | null = null;
  if (input.capacity !== undefined && input.capacity !== null && String(input.capacity) !== "") {
    const parsedCap = Number(input.capacity);
    if (!Number.isInteger(parsedCap) || parsedCap < 1) {
      return { error: "Capacity must be a positive whole number." as const };
    }
    capacity = parsedCap;
  }

  const urlFields: [string, string | null][] = [
    ["Banner image URL", bannerUrl],
    ["Cover image URL", coverUrl],
    ["Online event link", onlineLink],
    ["Registration link", registrationLink],
    ["Badge link", badgeLink],
  ];
  for (const [label, val] of urlFields) {
    if (!isValidOptionalUrl(val)) {
      return { error: `${label} must start with http://, https://, or /.` as const };
    }
  }

  const featured = input.status === "CANCELLED" ? false : Boolean(input.featured);

  const pillars =
    input.pillars && input.pillars.length > 0
      ? input.pillars.map((p) => p.trim()).filter(Boolean)
      : null;

  const highlights =
    input.highlights && input.highlights.length > 0
      ? input.highlights.map((h) => h.trim()).filter(Boolean)
      : null;

  const overview =
    input.overview &&
    (input.overview.location?.trim() ||
      input.overview.timing?.trim() ||
      input.overview.duration?.trim() ||
      input.overview.format?.trim())
      ? {
          location: input.overview.location?.trim() || location,
          timing: input.overview.timing?.trim() || timing || "",
          duration: input.overview.duration?.trim() || duration || "",
          format: input.overview.format?.trim() || format || "",
        }
      : null;

  const participants =
    input.participants &&
    (input.participants.count?.trim() ||
      input.participants.subtitle?.trim() ||
      (input.participants.points && input.participants.points.length > 0))
      ? {
          ...(input.participants.title?.trim()
            ? { title: input.participants.title.trim() }
            : {}),
          count: input.participants.count?.trim() || "",
          subtitle: input.participants.subtitle?.trim() || "",
          points: (input.participants.points || []).map((p) => p.trim()).filter(Boolean),
        }
      : null;

  const insideEvent =
    input.insideEvent &&
    (input.insideEvent.title?.trim() ||
      (input.insideEvent.points && input.insideEvent.points.length > 0))
      ? {
          title: input.insideEvent.title?.trim() || "INSIDE THE EVENT",
          points: (input.insideEvent.points || []).map((p) => p.trim()).filter(Boolean),
        }
      : null;

  return {
    data: {
      title,
      slug,
      tagline,
      shortDescription,
      description,
      category: input.category,
      location,
      venue,
      isOnline,
      onlineLink,
      startAt,
      endAt,
      timing,
      duration,
      format,
      status: input.status,
      capacity,
      participationType,
      bannerUrl,
      coverUrl,
      registrationLink,
      registrationInfo,
      badgeLink,
      exclusivePerk,
      pillars,
      overview,
      participants,
      insideEvent,
      highlights,
      featured,
    },
  };
}

async function revalidateEventPaths(slugs: string[]) {
  const { revalidatePath } = await import("next/cache");
  revalidatePath("/admin/events");
  revalidatePath("/admin");
  revalidatePath("/events");
  revalidatePath("/");
  for (const slug of new Set(slugs.filter(Boolean))) {
    revalidatePath(`/events/${slug}`);
  }
}

export async function createEvent(input: EventMutationInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !EVENT_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Event management permissions required." };
  }

  const validated = validateEventPayload(input);
  if ("error" in validated) return { error: validated.error };

  const d = validated.data;

  try {
    const existing = await rawPrisma.event.findUnique({ where: { slug: d.slug } });
    if (existing) {
      return { error: `An event with slug "${d.slug}" already exists.` };
    }

    const event = await rawPrisma.$transaction(async (tx) => {
      if (d.featured) {
        await tx.event.updateMany({
          where: { featured: true },
          data: { featured: false },
        });
      }

      return tx.event.create({
        data: {
          title: d.title,
          slug: d.slug,
          tagline: d.tagline,
          shortDescription: d.shortDescription,
          description: d.description,
          category: d.category,
          location: d.location,
          venue: d.venue,
          isOnline: d.isOnline,
          onlineLink: d.onlineLink,
          startAt: d.startAt,
          endAt: d.endAt,
          timing: d.timing,
          duration: d.duration,
          format: d.format,
          status: d.status,
          capacity: d.capacity,
          participationType: d.participationType,
          bannerUrl: d.bannerUrl,
          coverUrl: d.coverUrl,
          registrationLink: d.registrationLink,
          registrationInfo: d.registrationInfo,
          badgeLink: d.badgeLink,
          exclusivePerk: d.exclusivePerk,
          pillars: toOptionalJson(d.pillars),
          overview: toOptionalJson(d.overview),
          participants: toOptionalJson(d.participants),
          insideEvent: toOptionalJson(d.insideEvent),
          highlights: toOptionalJson(d.highlights),
          featured: d.featured,
          createdById: currentUser.id,
        },
        include: {
          _count: { select: { registrations: true } },
        },
      });
    });

    await revalidateEventPaths([event.slug]);
    return { success: true, event };
  } catch (err) {
    console.error("createEvent error:", err);
    return { error: "Failed to create event. Please try again." };
  }
}

export async function updateEvent(eventId: string, input: EventMutationInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !EVENT_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Event management permissions required." };
  }

  const validated = validateEventPayload(input);
  if ("error" in validated) return { error: validated.error };

  const d = validated.data;

  try {
    const existing = await rawPrisma.event.findUnique({ where: { id: eventId } });
    if (!existing) return { error: "Event not found." };

    const duplicate = await rawPrisma.event.findFirst({
      where: { slug: d.slug, id: { not: eventId } },
    });
    if (duplicate) {
      return { error: `Another event already uses the slug "${d.slug}".` };
    }

    const event = await rawPrisma.$transaction(async (tx) => {
      if (d.featured) {
        await tx.event.updateMany({
          where: { featured: true, id: { not: eventId } },
          data: { featured: false },
        });
      }

      return tx.event.update({
        where: { id: eventId },
        data: {
          title: d.title,
          slug: d.slug,
          tagline: d.tagline,
          shortDescription: d.shortDescription,
          description: d.description,
          category: d.category,
          location: d.location,
          venue: d.venue,
          isOnline: d.isOnline,
          onlineLink: d.onlineLink,
          startAt: d.startAt,
          endAt: d.endAt,
          timing: d.timing,
          duration: d.duration,
          format: d.format,
          status: d.status,
          capacity: d.capacity,
          participationType: d.participationType,
          bannerUrl: d.bannerUrl,
          coverUrl: d.coverUrl,
          registrationLink: d.registrationLink,
          registrationInfo: d.registrationInfo,
          badgeLink: d.badgeLink,
          exclusivePerk: d.exclusivePerk,
          pillars: toOptionalJson(d.pillars),
          overview: toOptionalJson(d.overview),
          participants: toOptionalJson(d.participants),
          insideEvent: toOptionalJson(d.insideEvent),
          highlights: toOptionalJson(d.highlights),
          featured: d.featured,
        },
        include: {
          _count: { select: { registrations: true } },
        },
      });
    });

    await revalidateEventPaths([existing.slug, event.slug]);
    return { success: true, event };
  } catch (err) {
    console.error("updateEvent error:", err);
    return { error: "Failed to update event. Please try again." };
  }
}

export async function updateEventStatus(eventId: string, status: EventStatus) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !EVENT_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Event management permissions required." };
  }
  if (!VALID_EVENT_STATUSES.includes(status)) {
    return { error: "Invalid event status." };
  }

  try {
    const existing = await rawPrisma.event.findUnique({ where: { id: eventId } });
    if (!existing) return { error: "Event not found." };

    const updated = await rawPrisma.event.update({
      where: { id: eventId },
      data: {
        status,
        featured: status === "CANCELLED" ? false : existing.featured,
      },
    });

    await revalidateEventPaths([updated.slug]);
    return { success: true, status: updated.status, featured: updated.featured };
  } catch (err) {
    console.error("updateEventStatus error:", err);
    return { error: "Failed to update event status." };
  }
}

export async function toggleEventFeatured(eventId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !EVENT_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Event management permissions required." };
  }

  try {
    const existing = await rawPrisma.event.findUnique({ where: { id: eventId } });
    if (!existing) return { error: "Event not found." };

    if (!existing.featured && existing.status === "CANCELLED") {
      return { error: "Cannot mark a cancelled event as featured." };
    }

    const nextFeatured = !existing.featured;

    await rawPrisma.$transaction(async (tx) => {
      if (nextFeatured) {
        await tx.event.updateMany({
          where: { featured: true, id: { not: eventId } },
          data: { featured: false },
        });
      }
      await tx.event.update({
        where: { id: eventId },
        data: { featured: nextFeatured },
      });
    });

    await revalidateEventPaths([existing.slug]);
    return { success: true, featured: nextFeatured };
  } catch (err) {
    console.error("toggleEventFeatured error:", err);
    return { error: "Failed to update featured status." };
  }
}

export async function archiveOrDeleteEvent(eventId: string, mode: "cancel" | "delete") {
  const currentUser = await getCurrentUser();
  const allowedRoles = mode === "delete" ? EVENT_DELETE_ROLES : EVENT_MANAGER_ROLES;
  if (!currentUser || !allowedRoles.includes(currentUser.role)) {
    return {
      error:
        mode === "delete"
          ? "Unauthorized. Only Admin or Super Admin can delete events."
          : "Unauthorized. Event management permissions required.",
    };
  }

  try {
    const existing = await rawPrisma.event.findUnique({
      where: { id: eventId },
      include: { _count: { select: { registrations: true } } },
    });
    if (!existing) return { error: "Event not found." };

    if (mode === "delete") {
      if (existing._count.registrations > 0) {
        return {
          error: `This event has ${existing._count.registrations} registration(s) and cannot be permanently deleted. Cancel/Archive it instead to preserve registrations.`,
        };
      }
      await rawPrisma.event.delete({ where: { id: eventId } });
      await revalidateEventPaths([existing.slug]);
      return { success: true, mode: "delete" as const };
    }

    await rawPrisma.event.update({
      where: { id: eventId },
      data: { status: "CANCELLED", featured: false },
    });
    await revalidateEventPaths([existing.slug]);
    return { success: true, mode: "cancel" as const };
  } catch (err) {
    console.error("archiveOrDeleteEvent error:", err);
    return { error: "Failed to remove or archive event. Please try again." };
  }
}

export async function registerForEvent(eventId: string) {
  const user = await import("@/lib/auth").then((m) => m.getCurrentUser());
  if (!user) return { error: "You must be logged in to register for events." };

  const ev = await rawPrisma.event.findUnique({ where: { id: eventId } });
  if (!ev) return { error: "Event not found." };
  if (ev.status === "CANCELLED") {
    return { error: "This event has been cancelled." };
  }

  const existing = await prisma.eventRegistration.findUnique({
    where: { userId_eventId: { userId: user.id, eventId } },
  });
  if (existing) return { error: "You are already registered for this event." };

  await prisma.eventRegistration.create({
    data: { userId: user.id, eventId },
  });

  const { awardXP } = await import("@/lib/hive/xp-engine");
  const res = await awardXP(user.id, 25, "EVENT_REGISTERED", eventId);

  const { revalidatePath } = await import("next/cache");
  revalidatePath("/events");
  revalidatePath(`/events/${ev.slug}`);
  revalidatePath("/admin/events");
  revalidatePath("/hive");

  return { success: true, xpAwarded: 25, newStage: res.newStage, stageChanged: res.stageChanged };
}

export async function enrollInChallenge(challengeId: string) {
  const user = await import("@/lib/auth").then((m) => m.getCurrentUser());
  if (!user) return { error: "You must be logged in to join a challenge." };

  const existing = await prisma.challengeEnrollment.findUnique({
    where: { userId_challengeId: { userId: user.id, challengeId } },
  });
  if (existing) return { error: "You are already participating in this challenge." };

  await prisma.challengeEnrollment.create({
    data: { userId: user.id, challengeId },
  });

  const { revalidatePath } = await import("next/cache");
  revalidatePath("/hive/challenges");

  return { success: true };
}

export async function checkInToChallenge(challengeId: string, day: number, proofUrl?: string) {
  const user = await import("@/lib/auth").then((m) => m.getCurrentUser());
  if (!user) return { error: "You must be logged in to submit a check-in." };

  const challenge = await prisma.challenge.findUnique({ where: { id: challengeId } });
  if (!challenge) return { error: "Challenge not found." };

  const existingCheckIn = await prisma.challengeCheckIn.findUnique({
    where: { userId_challengeId_day: { userId: user.id, challengeId, day } },
  });
  if (existingCheckIn) return { error: `You have already checked in for Day ${day}.` };

  const enrollment = await prisma.challengeEnrollment.upsert({
    where: { userId_challengeId: { userId: user.id, challengeId } },
    create: { userId: user.id, challengeId, currentStreak: 0, longestStreak: 0 },
    update: {},
  });

  const checkIn = await prisma.challengeCheckIn.create({
    data: { userId: user.id, challengeId, day, proofUrl: proofUrl || null },
  });

  const newStreak = enrollment.currentStreak + 1;
  const newLongest = Math.max(enrollment.longestStreak, newStreak);
  const isCompleted = day >= challenge.durationDays;

  await prisma.challengeEnrollment.update({
    where: { id: enrollment.id },
    data: { currentStreak: newStreak, longestStreak: newLongest, completed: isCompleted },
  });

  const { awardXP } = await import("@/lib/hive/xp-engine");
  let totalXpAwarded = challenge.xpPerCheckIn;
  const res = await awardXP(user.id, challenge.xpPerCheckIn, "CHALLENGE_CHECKIN", checkIn.id);
  let finalStage = res.newStage;
  let didStageChange = res.stageChanged;

  if (isCompleted) {
    const bonusRes = await awardXP(user.id, 100, "CHALLENGE_COMPLETED", challengeId);
    totalXpAwarded += 100;
    finalStage = bonusRes.newStage;
    didStageChange = didStageChange || bonusRes.stageChanged;

    const badge = await prisma.badge.findUnique({ where: { slug: "challenge-finisher" } });
    if (badge) {
      await prisma.userBadge.upsert({
        where: { userId_badgeId: { userId: user.id, badgeId: badge.id } },
        create: { userId: user.id, badgeId: badge.id },
        update: {},
      });
    }
  }

  const { revalidatePath } = await import("next/cache");
  revalidatePath("/hive/challenges");
  revalidatePath("/hive");
  revalidatePath("/hive/leaderboard");

  return { success: true, xpAwarded: totalXpAwarded, newStage: finalStage, stageChanged: didStageChange };
}

// ─────────────────────────────────────────────
// TEAM MANAGEMENT (Super Admin & Admin)
// ─────────────────────────────────────────────

const TEAM_MANAGER_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN"];
const VALID_TEAM_CATEGORIES: TeamCategory[] = ["CORE", "ADVISOR", "ORGANIZING_DEPT"];

export interface TeamMemberMutationInput {
  name: string;
  role: string;
  category: TeamCategory;
  bio?: string | null;
  email?: string | null;
  photoUrl?: string | null;
  linkedin?: string | null;
  github?: string | null;
  twitter?: string | null;
  website?: string | null;
  department?: string | null;
  memberCount?: number | null;
  sortOrder?: number;
  isActive?: boolean;
  featured?: boolean;
}

function validateTeamMemberPayload(input: TeamMemberMutationInput) {
  const name = input.name.trim();
  const role = input.role.trim();
  const bio = input.bio?.trim() || null;
  const email = input.email?.trim() || null;
  const photoUrl = input.photoUrl?.trim() || null;
  const linkedin = input.linkedin?.trim() || null;
  const github = input.github?.trim() || null;
  const twitter = input.twitter?.trim() || null;
  const website = input.website?.trim() || null;
  const department = input.department?.trim() || null;

  if (!name) return { error: "Full name is required." as const };
  if (!role) return { error: "Designation / role is required." as const };
  if (!VALID_TEAM_CATEGORIES.includes(input.category)) {
    return { error: "Invalid team category." as const };
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please enter a valid email address." as const };
  }

  const urlChecks: [string, string | null][] = [
    ["Profile image URL", photoUrl],
    ["LinkedIn URL", linkedin],
    ["GitHub URL", github],
    ["Twitter URL", twitter],
    ["Website URL", website],
  ];
  for (const [label, val] of urlChecks) {
    if (!isValidOptionalUrl(val)) {
      return { error: `${label} must start with http://, https://, or /.` as const };
    }
  }

  let memberCount: number | null = null;
  if (
    input.memberCount !== undefined &&
    input.memberCount !== null &&
    String(input.memberCount) !== ""
  ) {
    const parsedCount = Number(input.memberCount);
    if (!Number.isInteger(parsedCount) || parsedCount < 0) {
      return { error: "Member count must be a non-negative whole number." as const };
    }
    memberCount = parsedCount;
  }

  const parsedOrder = Number(input.sortOrder ?? 0);
  if (!Number.isInteger(parsedOrder)) {
    return { error: "Display order must be a whole number." as const };
  }

  return {
    data: {
      name,
      role,
      category: input.category,
      bio,
      email,
      photoUrl,
      linkedin,
      github,
      twitter,
      website,
      department: department || (input.category === "ORGANIZING_DEPT" ? name : null),
      memberCount,
      sortOrder: parsedOrder,
      isActive: input.isActive !== undefined ? Boolean(input.isActive) : true,
      featured: Boolean(input.featured),
    },
  };
}

async function revalidateTeamPaths() {
  const { revalidatePath } = await import("next/cache");
  revalidatePath("/admin/team");
  revalidatePath("/admin");
  revalidatePath("/team");
}

export async function createTeamMember(input: TeamMemberMutationInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !TEAM_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Admin or Super Admin access required." };
  }

  const validated = validateTeamMemberPayload(input);
  if ("error" in validated) return { error: validated.error };

  const d = validated.data;

  try {
    const duplicate = await rawPrisma.teamMember.findFirst({
      where: {
        name: { equals: d.name, mode: "insensitive" },
        role: { equals: d.role, mode: "insensitive" },
        category: d.category,
      },
    });
    if (duplicate) {
      return { error: `A ${d.category} entry for "${d.name}" (${d.role}) already exists.` };
    }

    const member = await rawPrisma.teamMember.create({ data: d });
    await revalidateTeamPaths();
    return { success: true, member };
  } catch (err) {
    console.error("createTeamMember error:", err);
    return { error: "Failed to add team member. Please try again." };
  }
}

export async function updateTeamMember(memberId: string, input: TeamMemberMutationInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !TEAM_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Admin or Super Admin access required." };
  }

  const validated = validateTeamMemberPayload(input);
  if ("error" in validated) return { error: validated.error };

  const d = validated.data;

  try {
    const existing = await rawPrisma.teamMember.findUnique({ where: { id: memberId } });
    if (!existing) return { error: "Team member not found." };

    const duplicate = await rawPrisma.teamMember.findFirst({
      where: {
        id: { not: memberId },
        name: { equals: d.name, mode: "insensitive" },
        role: { equals: d.role, mode: "insensitive" },
        category: d.category,
      },
    });
    if (duplicate) {
      return { error: `Another ${d.category} entry for "${d.name}" (${d.role}) already exists.` };
    }

    const member = await rawPrisma.teamMember.update({
      where: { id: memberId },
      data: d,
    });
    await revalidateTeamPaths();
    return { success: true, member };
  } catch (err) {
    console.error("updateTeamMember error:", err);
    return { error: "Failed to update team member. Please try again." };
  }
}

export async function toggleTeamMemberStatus(memberId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !TEAM_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Admin or Super Admin access required." };
  }

  try {
    const existing = await rawPrisma.teamMember.findUnique({ where: { id: memberId } });
    if (!existing) return { error: "Team member not found." };

    const updated = await rawPrisma.teamMember.update({
      where: { id: memberId },
      data: { isActive: !existing.isActive },
    });
    await revalidateTeamPaths();
    return { success: true, isActive: updated.isActive };
  } catch (err) {
    console.error("toggleTeamMemberStatus error:", err);
    return { error: "Failed to update member status." };
  }
}

export async function updateTeamMemberOrder(memberId: string, sortOrder: number) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !TEAM_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Admin or Super Admin access required." };
  }

  if (!Number.isInteger(sortOrder)) {
    return { error: "Display order must be a whole number." };
  }

  try {
    const existing = await rawPrisma.teamMember.findUnique({ where: { id: memberId } });
    if (!existing) return { error: "Team member not found." };

    const updated = await rawPrisma.teamMember.update({
      where: { id: memberId },
      data: { sortOrder },
    });
    await revalidateTeamPaths();
    return { success: true, sortOrder: updated.sortOrder };
  } catch (err) {
    console.error("updateTeamMemberOrder error:", err);
    return { error: "Failed to update display order." };
  }
}

export async function deleteTeamMember(memberId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !TEAM_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Admin or Super Admin access required." };
  }

  try {
    const existing = await rawPrisma.teamMember.findUnique({ where: { id: memberId } });
    if (!existing) return { error: "Team member not found." };

    await rawPrisma.teamMember.delete({ where: { id: memberId } });
    await revalidateTeamPaths();
    return { success: true };
  } catch (err) {
    console.error("deleteTeamMember error:", err);
    return { error: "Failed to remove team member. Please try again." };
  }
}

// ─────────────────────────────────────────────
// PARTNER MANAGEMENT (Super Admin & Admin)
// ─────────────────────────────────────────────

const PARTNER_MANAGER_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN"];

export interface PartnerMutationInput {
  name: string;
  slug?: string | null;
  category?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  logoUrl: string;
  coverUrl?: string | null;
  website?: string | null;
  linkedin?: string | null;
  instagram?: string | null;
  twitter?: string | null;
  sortOrder?: number;
  featured?: boolean;
  isActive?: boolean;
}

function validatePartnerPayload(input: PartnerMutationInput) {
  const name = input.name.trim();
  const slug = normalizeBlogSlug(input.slug?.trim() || name);
  const category = input.category?.trim() || "Community Partner";
  const shortDescription = input.shortDescription?.trim() || null;
  const description = input.description?.trim() || null;
  const logoUrl = input.logoUrl.trim();
  const coverUrl = input.coverUrl?.trim() || null;
  const website = input.website?.trim() || null;
  const linkedin = input.linkedin?.trim() || null;
  const instagram = input.instagram?.trim() || null;
  const twitter = input.twitter?.trim() || null;

  if (!name) return { error: "Partner / organization name is required." as const };
  if (!slug) return { error: "A valid partner slug is required." as const };
  if (!logoUrl) return { error: "Partner logo URL is required." as const };

  const urlChecks: [string, string | null][] = [
    ["Partner logo URL", logoUrl],
    ["Cover image URL", coverUrl],
    ["Website URL", website],
    ["LinkedIn URL", linkedin],
    ["Instagram URL", instagram],
    ["Twitter URL", twitter],
  ];
  for (const [label, val] of urlChecks) {
    if (!isValidOptionalUrl(val)) {
      return { error: `${label} must start with http://, https://, or /.` as const };
    }
  }

  const parsedOrder = Number(input.sortOrder ?? 0);
  if (!Number.isInteger(parsedOrder)) {
    return { error: "Display order must be a whole number." as const };
  }

  return {
    data: {
      name,
      slug,
      category,
      shortDescription,
      description,
      logoUrl,
      coverUrl,
      website,
      linkedin,
      instagram,
      twitter,
      sortOrder: parsedOrder,
      featured: Boolean(input.featured),
      isActive: input.isActive !== undefined ? Boolean(input.isActive) : true,
    },
  };
}

async function revalidatePartnerPaths() {
  const { revalidatePath } = await import("next/cache");
  revalidatePath("/admin/partners");
  revalidatePath("/admin");
  revalidatePath("/partners");
  revalidatePath("/");
}

export async function createPartner(input: PartnerMutationInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !PARTNER_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Admin or Super Admin access required." };
  }

  const validated = validatePartnerPayload(input);
  if ("error" in validated) return { error: validated.error };

  const d = validated.data;

  try {
    const duplicate = await rawPrisma.partner.findFirst({
      where: {
        OR: [
          { name: { equals: d.name, mode: "insensitive" } },
          { slug: d.slug },
        ],
      },
    });
    if (duplicate) {
      return { error: `A partner with the name "${d.name}" or slug "${d.slug}" already exists.` };
    }

    const partner = await rawPrisma.partner.create({ data: d });
    await revalidatePartnerPaths();
    return { success: true, partner };
  } catch (err) {
    console.error("createPartner error:", err);
    return { error: "Failed to add partner. Please try again." };
  }
}

export async function updatePartner(partnerId: string, input: PartnerMutationInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !PARTNER_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Admin or Super Admin access required." };
  }

  const validated = validatePartnerPayload(input);
  if ("error" in validated) return { error: validated.error };

  const d = validated.data;

  try {
    const existing = await rawPrisma.partner.findUnique({ where: { id: partnerId } });
    if (!existing) return { error: "Partner not found." };

    const duplicate = await rawPrisma.partner.findFirst({
      where: {
        id: { not: partnerId },
        OR: [
          { name: { equals: d.name, mode: "insensitive" } },
          { slug: d.slug },
        ],
      },
    });
    if (duplicate) {
      return { error: `Another partner already uses the name "${d.name}" or slug "${d.slug}".` };
    }

    const partner = await rawPrisma.partner.update({
      where: { id: partnerId },
      data: d,
    });
    await revalidatePartnerPaths();
    return { success: true, partner };
  } catch (err) {
    console.error("updatePartner error:", err);
    return { error: "Failed to update partner. Please try again." };
  }
}

export async function togglePartnerStatus(partnerId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !PARTNER_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Admin or Super Admin access required." };
  }

  try {
    const existing = await rawPrisma.partner.findUnique({ where: { id: partnerId } });
    if (!existing) return { error: "Partner not found." };

    const updated = await rawPrisma.partner.update({
      where: { id: partnerId },
      data: { isActive: !existing.isActive },
    });
    await revalidatePartnerPaths();
    return { success: true, isActive: updated.isActive };
  } catch (err) {
    console.error("togglePartnerStatus error:", err);
    return { error: "Failed to update partner status." };
  }
}

export async function togglePartnerFeatured(partnerId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !PARTNER_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Admin or Super Admin access required." };
  }

  try {
    const existing = await rawPrisma.partner.findUnique({ where: { id: partnerId } });
    if (!existing) return { error: "Partner not found." };

    const updated = await rawPrisma.partner.update({
      where: { id: partnerId },
      data: { featured: !existing.featured },
    });
    await revalidatePartnerPaths();
    return { success: true, featured: updated.featured };
  } catch (err) {
    console.error("togglePartnerFeatured error:", err);
    return { error: "Failed to update featured status." };
  }
}

export async function updatePartnerOrder(partnerId: string, sortOrder: number) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !PARTNER_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Admin or Super Admin access required." };
  }

  if (!Number.isInteger(sortOrder)) {
    return { error: "Display order must be a whole number." };
  }

  try {
    const existing = await rawPrisma.partner.findUnique({ where: { id: partnerId } });
    if (!existing) return { error: "Partner not found." };

    const updated = await rawPrisma.partner.update({
      where: { id: partnerId },
      data: { sortOrder },
    });
    await revalidatePartnerPaths();
    return { success: true, sortOrder: updated.sortOrder };
  } catch (err) {
    console.error("updatePartnerOrder error:", err);
    return { error: "Failed to update display order." };
  }
}

export async function deletePartner(partnerId: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !PARTNER_MANAGER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Admin or Super Admin access required." };
  }

  try {
    const existing = await rawPrisma.partner.findUnique({ where: { id: partnerId } });
    if (!existing) return { error: "Partner not found." };

    await rawPrisma.partner.delete({ where: { id: partnerId } });
    await revalidatePartnerPaths();
    return { success: true };
  } catch (err) {
    console.error("deletePartner error:", err);
    return { error: "Failed to delete partner. Please try again." };
  }
}

// ─────────────────────────────────────────────
// TESTIMONIALS & SUCCESS STORIES MANAGEMENT
// ─────────────────────────────────────────────

const COMMUNITY_EDITOR_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN", "CONTENT_ADMIN"];
const COMMUNITY_PUBLISHER_ROLES: Role[] = ["SUPER_ADMIN", "ADMIN"];
const VALID_STORY_ICONS = ["trophy", "briefcase", "rocket", "users"];

export interface TestimonialMutationInput {
  authorName: string;
  authorRole?: string | null;
  quote: string;
  rating: number;
  avatarUrl?: string | null;
  published?: boolean;
}

export interface SuccessStoryMutationInput {
  title: string;
  summary: string;
  iconKey?: string | null;
  imageUrl?: string | null;
  linkUrl?: string | null;
  published?: boolean;
}

async function revalidateCommunityPaths() {
  const { revalidatePath } = await import("next/cache");
  revalidatePath("/admin/community");
  revalidatePath("/admin/content");
  revalidatePath("/admin");
  revalidatePath("/testimonials");
  revalidatePath("/");
}

function validateTestimonialPayload(input: TestimonialMutationInput) {
  const authorName = input.authorName.trim();
  const authorRole = input.authorRole?.trim() || "Community Member";
  const quote = input.quote.trim();
  const avatarUrl = input.avatarUrl?.trim() || null;
  const rating = Number(input.rating);

  if (!authorName) return { error: "Author name is required." as const };
  if (!quote) return { error: "Testimonial content is required." as const };
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return { error: "Rating must be a whole number between 1 and 5." as const };
  }
  if (!isValidOptionalUrl(avatarUrl)) {
    return { error: "Avatar URL must start with http://, https://, or /." as const };
  }

  return {
    data: {
      authorName,
      authorRole,
      quote,
      rating,
      avatarUrl,
    },
  };
}

function validateSuccessStoryPayload(input: SuccessStoryMutationInput) {
  const title = input.title.trim();
  const summary = input.summary.trim();
  const rawIcon = input.iconKey?.trim().toLowerCase() || "trophy";
  const iconKey = VALID_STORY_ICONS.includes(rawIcon) ? rawIcon : "trophy";
  const imageUrl = input.imageUrl?.trim() || null;
  const linkUrl = input.linkUrl?.trim() || null;

  if (!title) return { error: "Story title is required." as const };
  if (!summary) return { error: "Story summary is required." as const };
  if (!isValidOptionalUrl(imageUrl)) {
    return { error: "Image URL must start with http://, https://, or /." as const };
  }
  if (!isValidOptionalUrl(linkUrl)) {
    return { error: "External link URL must start with http://, https://, or /." as const };
  }

  return {
    data: {
      title,
      summary,
      iconKey,
      imageUrl,
      linkUrl,
    },
  };
}

export async function createTestimonial(input: TestimonialMutationInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !COMMUNITY_EDITOR_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Community content access required." };
  }

  const desiredPublished = Boolean(input.published);
  if (desiredPublished && !COMMUNITY_PUBLISHER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Only Admin or Super Admin can publish testimonials directly." };
  }

  const validated = validateTestimonialPayload(input);
  if ("error" in validated) return { error: validated.error };

  try {
    const testimonial = await rawPrisma.testimonial.create({
      data: {
        ...validated.data,
        published: desiredPublished,
      },
    });
    await revalidateCommunityPaths();
    return { success: true, testimonial };
  } catch (err) {
    console.error("createTestimonial error:", err);
    return { error: "Failed to add testimonial. Please try again." };
  }
}

export async function updateTestimonial(id: string, input: TestimonialMutationInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !COMMUNITY_EDITOR_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Community content access required." };
  }

  const validated = validateTestimonialPayload(input);
  if ("error" in validated) return { error: validated.error };

  try {
    const existing = await rawPrisma.testimonial.findUnique({ where: { id } });
    if (!existing) return { error: "Testimonial not found." };

    const desiredPublished =
      typeof input.published === "boolean" ? input.published : existing.published;

    if (
      desiredPublished !== existing.published &&
      !COMMUNITY_PUBLISHER_ROLES.includes(currentUser.role)
    ) {
      return {
        error: "Unauthorized. Only Admin or Super Admin can publish or unpublish testimonials.",
      };
    }

    const testimonial = await rawPrisma.testimonial.update({
      where: { id },
      data: {
        ...validated.data,
        published: desiredPublished,
      },
    });
    await revalidateCommunityPaths();
    return { success: true, testimonial };
  } catch (err) {
    console.error("updateTestimonial error:", err);
    return { error: "Failed to update testimonial. Please try again." };
  }
}

export async function toggleTestimonialPublish(id: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !COMMUNITY_PUBLISHER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Only Admin or Super Admin can publish or unpublish testimonials." };
  }

  try {
    const existing = await rawPrisma.testimonial.findUnique({ where: { id } });
    if (!existing) return { error: "Testimonial not found." };

    const updated = await rawPrisma.testimonial.update({
      where: { id },
      data: { published: !existing.published },
    });
    await revalidateCommunityPaths();
    return { success: true, published: updated.published };
  } catch (err) {
    console.error("toggleTestimonialPublish error:", err);
    return { error: "Failed to update testimonial publication status." };
  }
}

export async function deleteTestimonial(id: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !COMMUNITY_PUBLISHER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Only Admin or Super Admin can delete testimonials." };
  }

  try {
    const existing = await rawPrisma.testimonial.findUnique({ where: { id } });
    if (!existing) return { error: "Testimonial not found." };

    await rawPrisma.testimonial.delete({ where: { id } });
    await revalidateCommunityPaths();
    return { success: true };
  } catch (err) {
    console.error("deleteTestimonial error:", err);
    return { error: "Failed to delete testimonial. Please try again." };
  }
}

export async function createSuccessStory(input: SuccessStoryMutationInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !COMMUNITY_EDITOR_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Community content access required." };
  }

  const desiredPublished = Boolean(input.published);
  if (desiredPublished && !COMMUNITY_PUBLISHER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Only Admin or Super Admin can publish success stories directly." };
  }

  const validated = validateSuccessStoryPayload(input);
  if ("error" in validated) return { error: validated.error };

  try {
    const story = await rawPrisma.successStory.create({
      data: {
        ...validated.data,
        published: desiredPublished,
      },
    });
    await revalidateCommunityPaths();
    return { success: true, story };
  } catch (err) {
    console.error("createSuccessStory error:", err);
    return { error: "Failed to add success story. Please try again." };
  }
}

export async function updateSuccessStory(id: string, input: SuccessStoryMutationInput) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !COMMUNITY_EDITOR_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Community content access required." };
  }

  const validated = validateSuccessStoryPayload(input);
  if ("error" in validated) return { error: validated.error };

  try {
    const existing = await rawPrisma.successStory.findUnique({ where: { id } });
    if (!existing) return { error: "Success story not found." };

    const desiredPublished =
      typeof input.published === "boolean" ? input.published : existing.published;

    if (
      desiredPublished !== existing.published &&
      !COMMUNITY_PUBLISHER_ROLES.includes(currentUser.role)
    ) {
      return {
        error: "Unauthorized. Only Admin or Super Admin can publish or unpublish success stories.",
      };
    }

    const story = await rawPrisma.successStory.update({
      where: { id },
      data: {
        ...validated.data,
        published: desiredPublished,
      },
    });
    await revalidateCommunityPaths();
    return { success: true, story };
  } catch (err) {
    console.error("updateSuccessStory error:", err);
    return { error: "Failed to update success story. Please try again." };
  }
}

export async function toggleSuccessStoryPublish(id: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !COMMUNITY_PUBLISHER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Only Admin or Super Admin can publish or unpublish success stories." };
  }

  try {
    const existing = await rawPrisma.successStory.findUnique({ where: { id } });
    if (!existing) return { error: "Success story not found." };

    const updated = await rawPrisma.successStory.update({
      where: { id },
      data: { published: !existing.published },
    });
    await revalidateCommunityPaths();
    return { success: true, published: updated.published };
  } catch (err) {
    console.error("toggleSuccessStoryPublish error:", err);
    return { error: "Failed to update success story publication status." };
  }
}

export async function deleteSuccessStory(id: string) {
  const currentUser = await getCurrentUser();
  if (!currentUser || !COMMUNITY_PUBLISHER_ROLES.includes(currentUser.role)) {
    return { error: "Unauthorized. Only Admin or Super Admin can delete success stories." };
  }

  try {
    const existing = await rawPrisma.successStory.findUnique({ where: { id } });
    if (!existing) return { error: "Success story not found." };

    await rawPrisma.successStory.delete({ where: { id } });
    await revalidateCommunityPaths();
    return { success: true };
  } catch (err) {
    console.error("deleteSuccessStory error:", err);
    return { error: "Failed to delete success story. Please try again." };
  }
}
