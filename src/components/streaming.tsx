import { Suspense } from "react";
import { getPostsWithAuthors } from "@/lib/data/posts";
import { PostsList } from "./posts-list";
import { SkeletonGrid } from "./loading";
import { ErrorBoundary } from "./error-boundary";

// This is a React Server Component that streams posts
async function PostsStream() {
  // Simulate a delay to demonstrate streaming
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const posts = await getPostsWithAuthors(20, 0);
  return <PostsList posts={posts} />;
}

// Streaming wrapper that shows immediate UI and streams in content
export function StreamingPosts() {
  return (
    <div className="bg-white shadow rounded-lg p-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4">All Posts</h2>
      <ErrorBoundary>
        <Suspense fallback={<SkeletonGrid count={3} />}>
          <PostsStream />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}

// Higher-order component for streaming any async content
interface StreamingContainerProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  title?: string;
  className?: string;
}

export function StreamingContainer({
  children,
  fallback = <SkeletonGrid count={2} />,
  title,
  className = "bg-white shadow rounded-lg p-6",
}: StreamingContainerProps) {
  return (
    <div className={className}>
      {title && (
        <h2 className="text-xl font-semibold text-gray-900 mb-4">{title}</h2>
      )}
      <ErrorBoundary>
        <Suspense fallback={fallback}>{children}</Suspense>
      </ErrorBoundary>
    </div>
  );
}
