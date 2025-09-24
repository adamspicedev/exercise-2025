import {
  createInsertSchema,
  createSelectSchema,
  createUpdateSchema,
} from "drizzle-zod";
import { users, posts } from "./schema";
import z from "zod";

// User schemas
export const insertUserSchema = createInsertSchema(users, {
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must not exceed 20 characters")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores"
    ),
  hashedPassword: z.string().min(1, "Password hash is required"),
});

export const selectUserSchema = createSelectSchema(users);

export const updateUserSchema = insertUserSchema.omit({
  id: true,
  createdAt: true,
  hashedPassword: true,
});

// Post schemas
export const insertPostSchema = createInsertSchema(posts, {
  title: z.string().min(1).max(100),
  content: z.string().min(1),
  authorId: z.number(),
});
export const selectPostSchema = createSelectSchema(posts);
export const updatePostSchema = createUpdateSchema(posts, {
  title: z.string().min(1).max(100).optional(),
  content: z.string().min(1).optional(),
});

// Additional validation schemas
export const idSchema = z
  .number()
  .int()
  .positive("ID must be a positive integer");

export const paginationSchema = z.object({
  page: z
    .number()
    .int()
    .min(1, "Page must be at least 1")
    .optional()
    .default(1),
  limit: z
    .number()
    .int()
    .min(1, "Limit must be at least 1")
    .max(100, "Limit cannot exceed 100")
    .optional()
    .default(10),
});

// Types
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;

// Derived types for optimized queries
export type UserPublic = Omit<User, "hashedPassword">;
export type PostWithAuthor = Post & {
  author: UserPublic;
};
export type UserWithPosts = UserPublic & {
  posts: Post[];
};
