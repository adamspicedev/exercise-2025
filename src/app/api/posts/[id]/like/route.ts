import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { posts } from "@/lib/db/schema";
import { getSession } from "@/lib/auth/utils";
import { eq, sql } from "drizzle-orm";
import { z } from "zod";
import { safeConsoleError } from "@/lib/utils/security";

const likeActionSchema = z.object({
  action: z.enum(["like", "unlike"]),
});

type Payload = {
  action: "like" | "unlike";
};

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  await new Promise((resolve) => setTimeout(resolve, 1000));

  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const resolvedParams = await params;
    const postId = parseInt(resolvedParams.id);

    if (isNaN(postId)) {
      return NextResponse.json({ error: "Invalid post ID" }, { status: 400 });
    }

    let body: Payload;
    try {
      const rawBody = await request.json();
      const validated = likeActionSchema.safeParse(rawBody);

      if (!validated.success) {
        return NextResponse.json(
          { error: "Invalid request body", details: validated.error.issues },
          { status: 400 }
        );
      }

      body = validated.data;
    } catch (error) {
      safeConsoleError("Like/unlike error:", error);
      return NextResponse.json(
        { error: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    // Verify the post exists before updating
    const [existingPost] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    if (!existingPost) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    if (body.action === "like") {
      await db
        .update(posts)
        .set({
          likeCount: sql`${posts.likeCount} + 1`,
        })
        .where(eq(posts.id, postId));
    } else if (body.action === "unlike") {
      await db
        .update(posts)
        .set({
          likeCount: sql`CASE WHEN ${posts.likeCount} > 0 THEN ${posts.likeCount} - 1 ELSE 0 END`,
        })
        .where(eq(posts.id, postId));
    }

    const [updatedPost] = await db
      .select()
      .from(posts)
      .where(eq(posts.id, postId))
      .limit(1);

    return NextResponse.json({
      success: true,
      post: updatedPost,
      message: `Post ${body.action}d successfully`,
    });
  } catch (error) {
    safeConsoleError("Like/unlike error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
