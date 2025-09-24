import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { eq, desc, count } from "drizzle-orm";
import type { PostWithAuthor } from "@/lib/db/types";

export async function getAllPosts(limit: number = 20, offset: number = 0) {
  return await db
    .select()
    .from(posts)
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getPostsWithAuthors(
  limit: number = 20,
  offset: number = 0
): Promise<PostWithAuthor[]> {
  return (await db.query.posts.findMany({
    with: {
      author: {
        columns: {
          id: true,
          username: true,
          createdAt: true,
        },
      },
    },
    orderBy: [desc(posts.createdAt)],
    limit,
    offset,
  })) as PostWithAuthor[];
}

export async function getPostsCount() {
  const [result] = await db.select({ count: count() }).from(posts);
  return result.count;
}

export async function getPostById(postId: number) {
  // Validate input
  if (
    !postId ||
    typeof postId !== "number" ||
    postId <= 0 ||
    !Number.isInteger(postId)
  ) {
    return null;
  }

  const [post] = await db
    .select()
    .from(posts)
    .where(eq(posts.id, postId))
    .limit(1);

  return post || null;
}

export async function getPostsByAuthor(
  authorId: number,
  limit: number = 20,
  offset: number = 0
) {
  // Validate input
  if (
    !authorId ||
    typeof authorId !== "number" ||
    authorId <= 0 ||
    !Number.isInteger(authorId)
  ) {
    return [];
  }

  return await db
    .select()
    .from(posts)
    .where(eq(posts.authorId, authorId))
    .orderBy(desc(posts.createdAt))
    .limit(limit)
    .offset(offset);
}

export async function getPostsByAuthorCount(authorId: number) {
  // Validate input
  if (
    !authorId ||
    typeof authorId !== "number" ||
    authorId <= 0 ||
    !Number.isInteger(authorId)
  ) {
    return 0;
  }

  const [result] = await db
    .select({ count: count() })
    .from(posts)
    .where(eq(posts.authorId, authorId));

  return result.count;
}

export async function getPostWithAuthor(postId: number) {
  // Validate input
  if (
    !postId ||
    typeof postId !== "number" ||
    postId <= 0 ||
    !Number.isInteger(postId)
  ) {
    return null;
  }

  const post = await db.query.posts.findFirst({
    where: eq(posts.id, postId),
    with: {
      author: {
        columns: {
          id: true,
          username: true,
          createdAt: true,
        },
      },
    },
  });

  return post || null;
}
