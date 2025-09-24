"use server";

import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { updateUserSchema } from "@/lib/db/types";
import { getSession, hashPassword, verifyPassword } from "@/lib/auth/utils";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import z from "zod";
import { safeConsoleError } from "@/lib/utils/security";

const updateProfileSchema = updateUserSchema.extend({
  currentPassword: z.string().optional(),
  newPassword: z.string().optional(),
});

export async function updateProfileAction(formData: FormData) {
  try {
    const session = await getSession();
    if (!session) {
      return { error: "Unauthorized" };
    }

    const rawData = {
      username: formData.get("username")?.toString(),
      hashedPassword: formData.get("hashedPassword")?.toString(),
      currentPassword: formData.get("currentPassword")?.toString(),
      newPassword: formData.get("newPassword")?.toString(),
    };

    const validated = updateProfileSchema.safeParse(rawData);
    if (!validated.success) {
      return { error: "Invalid input data" };
    }

    const { username, currentPassword, newPassword } = validated.data;

    const updateData: Partial<{
      username: string;
      hashedPassword: string;
    }> = {};

    if (username) {
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.username, username))
        .limit(1);

      if (existingUser.length > 0 && existingUser[0].id !== session.userId) {
        return { error: "Username already taken" };
      }

      updateData.username = username;
    }

    if (newPassword && currentPassword) {
      // Get current user to verify password
      const [currentUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, session.userId))
        .limit(1);

      if (!currentUser) {
        return { error: "User not found" };
      }

      // Verify current password
      const isValidPassword = await verifyPassword(
        currentPassword,
        currentUser.hashedPassword
      );
      if (!isValidPassword) {
        return { error: "Current password is incorrect" };
      }

      const newHashedPassword = await hashPassword(newPassword);
      updateData.hashedPassword = newHashedPassword;
    } else if (newPassword && !currentPassword) {
      return { error: "Current password is required to set a new password" };
    }

    if (Object.keys(updateData).length > 0) {
      await db
        .update(users)
        .set(updateData)
        .where(eq(users.id, session.userId));
    }

    revalidatePath("/dashboard");
    return { success: true, message: "Profile updated successfully" };
  } catch (error) {
    safeConsoleError("Profile update error:", error);
    return { error: "Failed to update profile" };
  }
}
