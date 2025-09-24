/**
 * Database query optimization utilities
 * Provides common patterns for efficient database queries
 */

import {
  eq,
  and,
  or,
  desc,
  asc,
  count,
  sql,
  type SQL,
  type AnyColumn,
} from "drizzle-orm";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";

export interface PaginationOptions {
  page?: number;
  limit?: number;
  offset?: number;
}

export interface SortOptions {
  field: string;
  direction: "asc" | "desc";
}

/**
 * Normalize pagination parameters
 */
export function normalizePagination(options: PaginationOptions) {
  const limit = Math.min(Math.max(options.limit || 20, 1), 100);
  const page = Math.max(options.page || 1, 1);
  const offset = options.offset ?? (page - 1) * limit;

  return { limit, page, offset };
}

/**
 * Build optimized post queries with common patterns
 */
export class PostQueryBuilder {
  private _where: SQL[] = [];
  private _orderBy: SQL[] = [desc(posts.createdAt)];
  private _withAuthor = false;
  private _limit = 20;
  private _offset = 0;

  where(condition: SQL) {
    this._where.push(condition);
    return this;
  }

  orderBy(field: AnyColumn, direction: "asc" | "desc" = "desc") {
    const sortFn = direction === "asc" ? asc : desc;
    this._orderBy = [sortFn(field)];
    return this;
  }

  withAuthor(include = true) {
    this._withAuthor = include;
    return this;
  }

  paginate(options: PaginationOptions) {
    const { limit, offset } = normalizePagination(options);
    this._limit = limit;
    this._offset = offset;
    return this;
  }

  async execute() {
    const whereClause =
      this._where.length > 0 ? and(...this._where) : undefined;

    if (this._withAuthor) {
      return await db.query.posts.findMany({
        where: whereClause,
        with: {
          author: {
            columns: {
              id: true,
              username: true,
              createdAt: true,
            },
          },
        },
        orderBy: this._orderBy,
        limit: this._limit,
        offset: this._offset,
      });
    } else {
      return await db
        .select()
        .from(posts)
        .where(whereClause)
        .orderBy(...this._orderBy)
        .limit(this._limit)
        .offset(this._offset);
    }
  }

  async count() {
    const whereClause =
      this._where.length > 0 ? and(...this._where) : undefined;

    const [result] = await db
      .select({ count: count() })
      .from(posts)
      .where(whereClause);

    return result.count;
  }
}

/**
 * Get posts by author with optimized query
 */
export async function getPostsByAuthorOptimized(
  authorId: number,
  options: PaginationOptions & { withAuthor?: boolean } = {}
) {
  const builder = new PostQueryBuilder()
    .where(eq(posts.authorId, authorId))
    .paginate(options);

  if (options.withAuthor) {
    builder.withAuthor(true);
  }

  return await builder.execute();
}

/**
 * Search posts with full-text search simulation
 */
export async function searchPosts(
  searchTerm: string,
  options: PaginationOptions = {}
) {
  const searchCondition = or(
    sql`LOWER(${posts.title}) LIKE LOWER(${"%" + searchTerm + "%"})`,
    sql`LOWER(${posts.content}) LIKE LOWER(${"%" + searchTerm + "%"})`
  );

  const builder = new PostQueryBuilder();

  if (searchCondition) {
    builder.where(searchCondition);
  }

  builder.withAuthor(true).paginate(options);

  return await builder.execute();
}

/**
 * Get popular posts (by like count)
 */
export async function getPopularPosts(options: PaginationOptions = {}) {
  const builder = new PostQueryBuilder()
    .orderBy(posts.likeCount, "desc")
    .withAuthor(true)
    .paginate(options);

  return await builder.execute();
}
