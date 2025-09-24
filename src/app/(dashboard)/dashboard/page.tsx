import { getSession } from "@/lib/auth/utils";
import { getUserWithPosts } from "@/lib/data/users";
import { getPostsWithAuthors } from "@/lib/data/posts";
import { UserProfile } from "@/components/user-profile";
import { PostsList } from "@/components/posts-list";
import { DashboardStats } from "@/components/dashboard-stats";
import { CreatePostForm } from "@/components/create-post-form";
import { logoutAction } from "@/lib/auth/actions";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ErrorBoundary } from "@/components/error-boundary";
import { LoadingState, SkeletonCard, SkeletonGrid } from "@/components/loading";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  // Run queries in parallel for better performance
  const [userData, allPosts] = await Promise.all([
    getUserWithPosts(session.userId),
    getPostsWithAuthors(20, 0), // Load first 20 posts
  ]);

  if (!userData) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <form action={logoutAction}>
              <button
                type="submit"
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium"
              >
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <ErrorBoundary>
            <Suspense
              fallback={<LoadingState message="Loading dashboard stats..." />}
            >
              <DashboardStats />
            </Suspense>
          </ErrorBoundary>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-1">
              <ErrorBoundary>
                <Suspense fallback={<SkeletonCard />}>
                  <UserProfile user={userData} />
                </Suspense>
              </ErrorBoundary>

              <div className="mt-6 bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Demo Pages</h3>
                <div className="space-y-2">
                  <a
                    href="/performance-demo"
                    className="block px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                  >
                    Performance Demo
                  </a>
                  <a
                    href="/optimized-performance-demo"
                    className="block px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                  >
                    Optimized Performance Demo
                    <span className="text-xs text-gray-500 block">
                      Virtualized Lists + Monitoring
                    </span>
                  </a>
                </div>
              </div>

              <div className="mt-6 bg-white shadow rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Quick Stats</h3>
                <p className="text-sm text-gray-600">
                  You have {userData?.posts?.length || 0} posts
                </p>
              </div>
            </div>

            <div className="lg:col-span-3">
              <ErrorBoundary>
                <Suspense
                  fallback={<LoadingState message="Loading create form..." />}
                >
                  <CreatePostForm />
                </Suspense>
              </ErrorBoundary>

              <div className="bg-white shadow rounded-lg p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  All Posts
                </h2>
                <ErrorBoundary>
                  <Suspense fallback={<SkeletonGrid count={3} />}>
                    <PostsList posts={allPosts} />
                  </Suspense>
                </ErrorBoundary>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
