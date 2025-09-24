/**
 * Data sanitization utilities for preventing sensitive data leaks
 * This module ensures sensitive fields are never exposed in API responses or logs
 */

import type { User, Post } from "@/lib/db/types";

/**
 * Safe user type that excludes sensitive fields
 */
export type SafeUser = Omit<User, "hashedPassword">;

/**
 * Sanitize user object by removing sensitive fields
 */
export function sanitizeUser(user: User): SafeUser {
  /* eslint-disable-next-line @typescript-eslint/no-unused-vars */
  const { hashedPassword: _, ...safeUser } = user;
  return safeUser;
}

/**
 * Sanitize array of user objects
 */
export function sanitizeUsers(users: User[]): SafeUser[] {
  return users.map(sanitizeUser);
}

/**
 * Safe user with posts type
 */
export type SafeUserWithPosts = SafeUser & {
  posts?: Post[];
};

/**
 * Sanitize user object with posts
 */
export function sanitizeUserWithPosts(
  user: User & { posts?: Post[] }
): SafeUserWithPosts {
  /* eslint-disable-next-line @typescript-eslint/no-unused-vars */
  const { hashedPassword: _, ...safeUser } = user;
  return safeUser;
}

/**
 * Sanitize error messages to prevent data leaks
 */
export function sanitizeError(error: unknown): string {
  if (!error) return "Unknown error occurred";

  // Convert error to string and remove sensitive patterns
  const errorStr = String(
    error && typeof error === "object" && "message" in error
      ? error.message
      : error
  );

  // Remove potential sensitive data patterns
  return errorStr
    .replace(/hashedPassword[^,\s]*/gi, "[REDACTED]")
    .replace(/password[^,\s]*:\s*["'][^"']*["']/gi, "password: [REDACTED]")
    .replace(/token[^,\s]*:\s*["'][^"']*["']/gi, "token: [REDACTED]")
    .replace(/secret[^,\s]*:\s*["'][^"']*["']/gi, "secret: [REDACTED]");
}

/**
 * Safely log errors without exposing sensitive data
 */
export function safeConsoleError(message: string, error?: unknown): void {
  if (error) {
    console.error(message, sanitizeError(error));
  } else {
    console.error(message);
  }
}

/**
 * Database column selections for safe user queries
 */
export const SAFE_USER_COLUMNS = {
  id: true,
  username: true,
  createdAt: true,
  hashedPassword: false, // Explicitly exclude
} as const;

/**
 * Validate that a user object is safe (doesn't contain sensitive fields)
 */
export function isUserSafe(user: unknown): user is SafeUser {
  if (!user || typeof user !== "object") return false;

  const obj = user as Record<string, unknown>;

  return (
    !("hashedPassword" in obj) &&
    "id" in obj &&
    typeof obj.id === "number" &&
    "username" in obj &&
    typeof obj.username === "string"
  );
}

/**
 * Response sanitizer for API endpoints
 */
export function sanitizeApiResponse<T>(data: T): T {
  if (!data || typeof data !== "object") {
    return data;
  }

  // If it's an array, sanitize each item
  if (Array.isArray(data)) {
    return data.map(sanitizeApiResponse) as unknown as T;
  }

  // Remove sensitive fields from object
  const sanitized = { ...data } as Record<string, unknown>;

  // Remove known sensitive fields
  delete sanitized.hashedPassword;
  delete sanitized.password;
  delete sanitized.token;
  delete sanitized.secret;

  // Recursively sanitize nested objects
  for (const [key, value] of Object.entries(sanitized)) {
    if (value && typeof value === "object") {
      sanitized[key] = sanitizeApiResponse(value);
    }
  }

  return sanitized as T;
}
