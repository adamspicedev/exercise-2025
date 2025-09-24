/**
 * Error handling utilities for consistent error responses
 */

export class ValidationError extends Error {
  constructor(message: string, public details?: unknown) {
    super(message);
    this.name = "ValidationError";
  }
}

export class AuthorizationError extends Error {
  constructor(message: string = "Unauthorized") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export class NotFoundError extends Error {
  constructor(message: string = "Resource not found") {
    super(message);
    this.name = "NotFoundError";
  }
}

/**
 * Standard error response format for actions
 */
export type ActionResult<T = unknown> =
  | { success: true; data?: T; message?: string }
  | { success: false; error: string; details?: unknown };

/**
 * Handles errors in server actions consistently
 */
export function handleActionError<T = unknown>(
  error: unknown
): ActionResult<T> {
  console.error("Action error:", error);

  if (error instanceof ValidationError) {
    return { success: false, error: error.message, details: error.details };
  }

  if (error instanceof AuthorizationError) {
    return { success: false, error: error.message };
  }

  if (error instanceof NotFoundError) {
    return { success: false, error: error.message };
  }

  // Generic error for unexpected issues
  return { success: false, error: "An unexpected error occurred" };
}

/**
 * Wraps async operations with error handling
 */
export async function safeAsync<T>(
  operation: () => Promise<T>
): Promise<ActionResult<T>> {
  try {
    const result = await operation();
    return { success: true, data: result };
  } catch (error) {
    return handleActionError(error);
  }
}
