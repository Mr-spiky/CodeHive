import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { BlogManagementTable, AdminBlogRow } from "@/components/admin/BlogManagementTable";

export default async function AdminBlogsPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login");

  const ALLOWED = ["SUPER_ADMIN", "CONTENT_ADMIN", "ADMIN"];
  if (!ALLOWED.includes(user.role)) {
    redirect("/");
  }

  const rawPosts = await prisma.blogPost.findMany({
    orderBy: { updatedAt: "desc" },
  });

  const posts: AdminBlogRow[] = rawPosts.map((post) => ({
    id: post.id,
    slug: post.slug,
    title: post.title,
    excerpt: post.excerpt,
    content: post.content,
    coverUrl: post.coverUrl,
    category: post.category,
    tags: post.tags,
    authorName: post.authorName,
    readMinutes: post.readMinutes,
    published: post.published,
    publishedAt: post.publishedAt.toISOString(),
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
  }));

  const canManagePublishing = user.role === "SUPER_ADMIN" || user.role === "ADMIN";

  return (
    <BlogManagementTable
      initialPosts={posts}
      canPublish={canManagePublishing}
      canDelete={canManagePublishing}
      defaultAuthor={user.name || user.username}
    />
  );
}

