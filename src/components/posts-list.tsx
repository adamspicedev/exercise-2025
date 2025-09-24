"use client";

import {
  useState,
  useMemo,
  useCallback,
  memo,
  useTransition,
  useDeferredValue,
} from "react";
import { LikeButton } from "./like-button";
import { PostWithAuthor } from "@/lib/db/types";
import { useLocaleDateString } from "@/lib/utils/hydration-safe";

interface PostsListProps {
  posts: PostWithAuthor[];
}

// Memoized post item component to prevent unnecessary re-renders
const PostItem = memo(({ post }: { post: PostWithAuthor }) => {
  const formattedDate = useLocaleDateString(post.createdAt);

  return (
    <div className="bg-white shadow rounded-lg p-6">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{post.title}</h3>
          <p className="text-gray-600 mt-2">{post.content}</p>
          <div className="mt-4 flex items-center text-sm text-gray-500">
            <span>By {post.author?.username || "Unknown"}</span>
            <span className="mx-2">•</span>
            <span>{formattedDate}</span>
          </div>
        </div>
        <div className="flex items-center text-sm text-gray-500">
          <LikeButton postId={post.id} initialLikeCount={post.likeCount} />
        </div>
      </div>
    </div>
  );
});

PostItem.displayName = "PostItem";

export const PostsList = memo(({ posts }: PostsListProps) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "likes">("date");
  const [isPending, startTransition] = useTransition();

  // Use deferred value for expensive filtering operations
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const deferredSortBy = useDeferredValue(sortBy);

  // Optimize search with debouncing and efficient filtering
  const processedPosts = useMemo(() => {
    let filtered = posts;

    // Efficient search without expensive calculations
    if (deferredSearchTerm.trim()) {
      const searchLower = deferredSearchTerm.toLowerCase();
      filtered = posts.filter((post) => {
        return (
          post.title.toLowerCase().includes(searchLower) ||
          post.content.toLowerCase().includes(searchLower) ||
          post.author?.username.toLowerCase().includes(searchLower)
        );
      });
    }

    // Optimized sorting with stable references
    if (deferredSortBy === "likes") {
      filtered = [...filtered].sort((a, b) => b.likeCount - a.likeCount);
    } else {
      // Use getTime() only once per post and cache it
      const postsWithTime = filtered.map((post) => ({
        ...post,
        _sortTime: new Date(post.createdAt).getTime(),
      }));
      filtered = postsWithTime.sort((a, b) => b._sortTime - a._sortTime);
    }

    return filtered;
  }, [posts, deferredSearchTerm, deferredSortBy]);

  // Memoized event handlers with transitions for smooth UI updates
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchTerm(value);
      // Use startTransition for non-urgent updates
      startTransition(() => {
        // This will trigger the deferred value update
      });
    },
    [startTransition]
  );

  const handleSortChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value as "date" | "likes";
      startTransition(() => {
        setSortBy(value);
      });
    },
    [startTransition]
  );

  return (
    <div className="space-y-4">
      <div className="flex gap-4 mb-6">
        <input
          type="text"
          placeholder="Search posts..."
          value={searchTerm}
          onChange={handleSearchChange}
          className={`flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-opacity ${
            isPending ? "opacity-60" : "opacity-100"
          }`}
        />
        <select
          value={sortBy}
          onChange={handleSortChange}
          className={`px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-opacity ${
            isPending ? "opacity-60" : "opacity-100"
          }`}
        >
          <option value="date">Sort by Date</option>
          <option value="likes">Sort by Likes</option>
        </select>
      </div>

      <div
        className={`space-y-4 transition-opacity ${
          isPending ? "opacity-60" : "opacity-100"
        }`}
      >
        {processedPosts.map((post) => (
          <PostItem key={post.id} post={post} />
        ))}
      </div>

      {isPending && (
        <div className="text-sm text-gray-500 text-center py-2">
          Filtering posts...
        </div>
      )}
    </div>
  );
});

PostsList.displayName = "PostsList";
