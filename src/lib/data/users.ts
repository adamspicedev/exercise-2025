import { db } from "@/lib/db";
import { users, posts } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";

export async function getUserById(userId: number) {
  // Validate input
  if (
    !userId ||
    typeof userId !== "number" ||
    userId <= 0 ||
    !Number.isInteger(userId)
  ) {
    return null;
  }

  const [user] = await db
    .select({
      id: users.id,
      username: users.username,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return user;
}

export async function getUserWithPosts(userId: number) {
  // Validate input
  if (
    !userId ||
    typeof userId !== "number" ||
    userId <= 0 ||
    !Number.isInteger(userId)
  ) {
    return null;
  }

  // Use Drizzle's relational query to avoid N+1
  const user = await db.query.users.findFirst({
    where: eq(users.id, userId),
    columns: {
      id: true,
      username: true,
      createdAt: true,
      // Explicitly exclude hashedPassword for security
      hashedPassword: false,
    },
    with: {
      posts: {
        orderBy: [desc(posts.createdAt)],
      },
    },
  });

  return user || null;
}
