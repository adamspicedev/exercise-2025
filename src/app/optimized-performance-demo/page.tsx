import { OptimizedPerformanceDemo } from "@/components/optimized-performance-demo";
import { Suspense } from "react";

export default function OptimizedPerformanceDemoPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">
          Optimized Performance Demo
        </h1>
        <p className="text-gray-600 mt-2">
          Advanced performance optimization with virtualized lists, memoization,
          and real-time monitoring. This demo shows handling of 10,000+ items
          with smooth scrolling and filtering.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600">
                Loading optimized performance demo...
              </p>
            </div>
          </div>
        }
      >
        <OptimizedPerformanceDemo />
      </Suspense>
    </div>
  );
}
