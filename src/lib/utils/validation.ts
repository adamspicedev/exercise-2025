import { z } from "zod";

/**
 * Validation utility functions for common patterns
 */

/**
 * Safely parse and validate an ID from a string
 */
export function validateId(value: string | null | undefined): number | null {
  if (!value) return null;

  const parsed = parseInt(value, 10);
  if (isNaN(parsed) || parsed <= 0 || !Number.isInteger(parsed)) {
    return null;
  }

  return parsed;
}

/**
 * Safely parse and validate FormData with a Zod schema
 */
export function validateFormData<T>(
  formData: FormData,
  schema: z.ZodSchema<T>
): { success: false; error: string } | { success: true; data: T } {
  try {
    const rawData = Object.fromEntries(formData.entries());

    // Convert string values to appropriate types based on schema
    const processedData: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(rawData)) {
      if (typeof value === "string") {
        // Try to parse as number if it looks like one
        if (/^\d+$/.test(value)) {
          processedData[key] = parseInt(value, 10);
        } else {
          processedData[key] = value === "" ? undefined : value;
        }
      } else {
        processedData[key] = value;
      }
    }

    const validated = schema.safeParse(processedData);
    if (!validated.success) {
      const errorMessage = validated.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join(", ");
      return { success: false, error: errorMessage };
    }

    return { success: true, data: validated.data };
  } catch {
    return { success: false, error: "Invalid form data" };
  }
}

/**
 * Safely parse JSON with a Zod schema
 */
export function validateJson<T>(
  jsonString: string,
  schema: z.ZodSchema<T>
): { success: false; error: string } | { success: true; data: T } {
  try {
    const parsed = JSON.parse(jsonString);
    const validated = schema.safeParse(parsed);

    if (!validated.success) {
      const errorMessage = validated.error.issues
        .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
        .join(", ");
      return { success: false, error: errorMessage };
    }

    return { success: true, data: validated.data };
  } catch {
    return { success: false, error: "Invalid JSON format" };
  }
}

/**
 * Common validation schemas
 */
export const commonSchemas = {
  id: z.number().int().positive("ID must be a positive integer"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must not exceed 20 characters")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores"
    ),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters")
    .max(100, "Password must not exceed 100 characters"),
  email: z.string().email("Invalid email format"),
  nonEmptyString: z.string().min(1, "This field is required"),
  optionalString: z.string().optional(),
  pagination: z.object({
    page: z.number().int().min(1).optional().default(1),
    limit: z.number().int().min(1).max(100).optional().default(10),
  }),
};
