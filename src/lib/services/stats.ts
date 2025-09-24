import { db } from "@/lib/db";
import { users, posts } from "@/lib/db/schema";
import { sum, count, sql } from "drizzle-orm";

/**
 * Optimized statistics service for dashboard
 * Combines multiple stats queries into fewer database calls
 */

export interface DashboardStatsData {
  totalUsers: number;
  totalPosts: number;
  totalLikes: number;
}

/**
 * Get all dashboard statistics in a single optimized call
 */
export async function getDashboardStats(): Promise<DashboardStatsData> {
  // Execute both count queries in parallel
  const [userStats, postStats] = await Promise.all([
    db.select({ count: count() }).from(users),
    db
      .select({
        count: count(),
        totalLikes: sum(posts.likeCount),
      })
      .from(posts),
  ]);

  return {
    totalUsers: userStats[0].count,
    totalPosts: postStats[0].count,
    totalLikes: Number(postStats[0].totalLikes) || 0,
  };
}

/**
 * Get user-specific statistics
 */
export async function getUserStats(userId: number) {
  const [userPosts] = await db
    .select({
      postCount: count(),
      totalLikes: sum(posts.likeCount),
    })
    .from(posts)
    .where(sql`${posts.authorId} = ${userId}`);

  return {
    postCount: userPosts.postCount,
    totalLikes: Number(userPosts.totalLikes) || 0,
  };
}

/**
 * Get trending posts (most liked in the last 30 days)
 */
export async function getTrendingPosts(limit: number = 5) {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  return await db.query.posts.findMany({
    with: {
      author: {
        columns: {
          id: true,
          username: true,
          createdAt: true,
        },
      },
    },
    where: sql`${posts.createdAt} > ${thirtyDaysAgo.getTime()}`,
    orderBy: [sql`${posts.likeCount} DESC`, sql`${posts.createdAt} DESC`],
    limit,
  });
}

/**
 * Get recent activity summary
 */
export async function getRecentActivity() {
  const oneDayAgo = new Date();
  oneDayAgo.setDate(oneDayAgo.getDate() - 1);

  const [recentStats] = await db
    .select({
      newPosts: count(),
    })
    .from(posts)
    .where(sql`${posts.createdAt} > ${oneDayAgo.getTime()}`);

  return {
    newPostsToday: recentStats.newPosts,
  };
}
