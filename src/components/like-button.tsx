"use client";

import { useMutation } from "@tanstack/react-query";
import { useState, useCallback, memo, useTransition } from "react";

interface LikeButtonProps {
  postId: number;
  initialLikeCount: number;
}

export const LikeButton = memo(
  ({ postId, initialLikeCount }: LikeButtonProps) => {
    const [liked, setLiked] = useState(false);
    const [optimisticCount, setOptimisticCount] = useState(initialLikeCount);
    const [isPending, startTransition] = useTransition();

    // Memoized mutation function to prevent recreation
    const mutationFn = useCallback(
      async ({ action }: { action: "like" | "unlike" }) => {
        const response = await fetch(`/api/posts/${postId}/like`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            action,
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to update like");
        }

        return response.json();
      },
      [postId]
    );

    // Memoized mutation callbacks
    const onMutate = useCallback(
      async ({ action }: { action: "like" | "unlike" }) => {
        setLiked(action === "like");
        setOptimisticCount((prev) =>
          action === "like" ? prev + 1 : Math.max(0, prev - 1)
        );
      },
      []
    );

    const onError = useCallback(
      (error: Error) => {
        console.error(
          "Like mutation failed (non-sensitive):",
          error?.message || "Unknown error"
        );
        setLiked(!liked);
        setOptimisticCount(initialLikeCount);
      },
      [liked, initialLikeCount]
    );

    const likeMutation = useMutation({
      mutationFn,
      onMutate,
      onError,
    });

    const handleClick = useCallback(() => {
      const action = liked ? "unlike" : "like";
      startTransition(() => {
        likeMutation.mutate({ action });
      });
    }, [liked, likeMutation, startTransition]);

    return (
      <button
        onClick={handleClick}
        disabled={likeMutation.isPending || isPending}
        className={`flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-medium transition-all
        ${
          liked
            ? "bg-red-100 text-red-700 hover:bg-red-200"
            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }
        ${
          likeMutation.isPending || isPending
            ? "opacity-50 cursor-not-allowed scale-95"
            : "hover:scale-105"
        }
      `}
      >
        <span>{liked ? "❤️" : "🤍"}</span>
        <span>{optimisticCount}</span>
        {likeMutation.isPending && <span className="animate-spin">⏳</span>}
      </button>
    );
  }
);

LikeButton.displayName = "LikeButton";
