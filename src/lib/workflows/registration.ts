import { db } from "@/lib/db";
import { users, posts } from "@/lib/db/schema";
import { hashPassword } from "@/lib/auth/utils";
import type { User, Post } from "@/lib/db/types";
import {
  sanitizeUser,
  safeConsoleError,
  type SafeUser,
} from "@/lib/utils/security";
import { Effect, pipe } from "effect";

// Error types for better error handling
class HashPasswordError {
  readonly _tag = "HashPasswordError";
  constructor(readonly message: string) {}
}

class CreateUserError {
  readonly _tag = "CreateUserError";
  constructor(readonly message: string) {}
}

class CreateWelcomePostError {
  readonly _tag = "CreateWelcomePostError";
  constructor(readonly message: string) {}
}

class SendNotificationError {
  readonly _tag = "SendNotificationError";
  constructor(readonly message: string) {}
}

interface NotificationResult {
  sent: boolean;
  messageId: string;
}

interface RegistrationResult {
  success: true;
  user: SafeUser; // Use sanitized user without hashedPassword
  welcomePost: Post;
  notification: NotificationResult;
}

// Effect-based operations
const hashPasswordEffect = (password: string) =>
  Effect.tryPromise({
    try: () => hashPassword(password),
    catch: (error) => {
      safeConsoleError("Failed to hash password:", error);
      return new HashPasswordError("Failed to process password");
    },
  });

const createUserEffect = (username: string, hashedPassword: string) =>
  Effect.tryPromise({
    try: async () => {
      const [user] = await db
        .insert(users)
        .values({
          username,
          hashedPassword,
          createdAt: new Date(),
        })
        .returning();
      return user as User;
    },
    catch: (error) => {
      safeConsoleError("Failed to create user:", error);
      return new CreateUserError("Failed to create user account");
    },
  });

const createWelcomePostEffect = (user: User, username: string) =>
  Effect.tryPromise({
    try: async () => {
      const [post] = await db
        .insert(posts)
        .values({
          title: `Welcome ${username}!`,
          content: `Welcome to our platform, ${username}! We're excited to have you here.`,
          authorId: user.id,
          likeCount: 0,
          createdAt: new Date(),
        })
        .returning();
      return { user, welcomePost: post as Post };
    },
    catch: (error) => {
      console.error("Failed to create welcome post:", error);
      return new CreateWelcomePostError("Failed to create welcome post");
    },
  });

const sendNotificationEffect = (username: string, userId: number) =>
  Effect.tryPromise({
    try: () => sendWelcomeNotification(username, userId),
    catch: (error) => {
      safeConsoleError("Failed to send welcome notification:", error);
      return new SendNotificationError("Failed to send welcome notification");
    },
  });

// Main registration effect - composable pipeline
const registrationEffect = (username: string, password: string) =>
  pipe(
    hashPasswordEffect(password),
    Effect.flatMap((hashedPassword) =>
      createUserEffect(username, hashedPassword)
    ),
    Effect.flatMap((user) =>
      pipe(
        createWelcomePostEffect(user, username),
        Effect.flatMap(({ user, welcomePost }) =>
          pipe(
            sendNotificationEffect(username, user.id),
            Effect.map((notification) => ({
              success: true as const,
              user: sanitizeUser(user), // Sanitize user data to remove hashedPassword
              welcomePost,
              notification,
            }))
          )
        )
      )
    )
  );

// Public API - converts Effect to Promise for compatibility
export async function registerUser(
  username: string,
  password: string
): Promise<RegistrationResult> {
  return Effect.runPromise(registrationEffect(username, password));
}

// Export the Effect version for advanced usage
export const registerUserEffect = registrationEffect;

async function sendWelcomeNotification(
  username: string,
  userId: number
): Promise<NotificationResult> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() > 0.1) {
        resolve({
          sent: true,
          messageId: `msg_${userId}_${Date.now()}`,
        });
      } else {
        reject(new Error("Notification service unavailable"));
      }
    }, 500);
  });
}
