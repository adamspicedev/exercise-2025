import { PerformanceDemoList } from "@/components/performance-demo-list";
import { Suspense } from "react";

export default function PerformanceDemoPage() {
  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Performance Demo</h1>
        <p className="text-gray-600 mt-2">
          This page demonstrates optimized rendering of large datasets with
          virtualization and memoization.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading performance demo...</p>
            </div>
          </div>
        }
      >
        <PerformanceDemoList />
      </Suspense>
    </div>
  );
}
