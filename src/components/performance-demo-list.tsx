"use client";

import {
  useState,
  useMemo,
  useCallback,
  memo,
  Suspense,
  useTransition,
  useDeferredValue,
} from "react";
import { PerformanceDemoItem } from "./performance-demo-item";
import { generateMockData } from "@/lib/utils/hydration-safe";

// Generate a large dataset with deterministic values
const ITEMS = generateMockData(5000, (i, random) => ({
  id: i,
  name: `Item ${i}`,
  description: `This is a description for item ${i}. It contains some text that makes each item unique.`,
  price: random.nextInt(10, 1000),
  category: `Category ${i % 10}`,
  tags: [`tag${i % 5}`, `tag${(i + 1) % 5}`, `tag${(i + 2) % 5}`],
  inStock: random.nextBoolean(0.7), // 70% in stock
  rating: random.nextInt(1, 5),
}));

// Memoize categories to avoid recalculation
const CATEGORIES = [
  "all",
  ...Array.from(new Set(ITEMS.map((item) => item.category))),
];

export const PerformanceDemoList = memo(() => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [showInStockOnly, setShowInStockOnly] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Defer expensive filtering operations
  const deferredSearchTerm = useDeferredValue(searchTerm);
  const deferredSelectedCategory = useDeferredValue(selectedCategory);
  const deferredSortBy = useDeferredValue(sortBy);
  const deferredShowInStockOnly = useDeferredValue(showInStockOnly);

  // Memoized and optimized filtering and sorting with deferred values
  const processedItems = useMemo(() => {
    let filtered = ITEMS;

    // Optimize search with early exits and case-insensitive matching
    if (deferredSearchTerm.trim()) {
      const searchLower = deferredSearchTerm.toLowerCase();
      filtered = ITEMS.filter((item) => {
        return (
          item.name.toLowerCase().includes(searchLower) ||
          item.description.toLowerCase().includes(searchLower)
        );
      });
    }

    // Apply category filter
    if (deferredSelectedCategory !== "all") {
      filtered = filtered.filter(
        (item) => item.category === deferredSelectedCategory
      );
    }

    // Apply stock filter
    if (deferredShowInStockOnly) {
      filtered = filtered.filter((item) => item.inStock);
    }

    // Optimized sorting with stable references
    const sortedItems = [...filtered].sort((a, b) => {
      switch (deferredSortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "price":
          return a.price - b.price;
        case "rating":
          return b.rating - a.rating;
        default:
          return 0;
      }
    });

    return sortedItems;
  }, [
    deferredSearchTerm,
    deferredSelectedCategory,
    deferredSortBy,
    deferredShowInStockOnly,
  ]);

  // Memoized event handlers with transitions
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearchTerm(value);
      // Use startTransition for non-urgent filtering
      startTransition(() => {
        // This will trigger deferred value updates
      });
    },
    [startTransition]
  );

  const handleCategoryChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value;
      startTransition(() => {
        setSelectedCategory(value);
      });
    },
    [startTransition]
  );

  const handleSortChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const value = e.target.value;
      startTransition(() => {
        setSortBy(value);
      });
    },
    [startTransition]
  );

  const handleStockToggle = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const checked = e.target.checked;
      startTransition(() => {
        setShowInStockOnly(checked);
      });
    },
    [startTransition]
  );

  return (
    <div className="space-y-6">
      {/* Optimized controls */}
      <div className="bg-white p-4 rounded-lg shadow space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search items..."
              className={`w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-opacity ${
                isPending ? "opacity-60" : "opacity-100"
              }`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category
            </label>
            <select
              value={selectedCategory}
              onChange={handleCategoryChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {CATEGORIES.map((category: string) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sort by
            </label>
            <select
              value={sortBy}
              onChange={handleSortChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="name">Name</option>
              <option value="price">Price</option>
              <option value="rating">Rating</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={showInStockOnly}
                onChange={handleStockToggle}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">In stock only</span>
            </label>
          </div>
        </div>

        <div className="text-sm text-gray-600 flex items-center justify-between">
          <span>
            Showing {processedItems.length} of {ITEMS.length} items
          </span>
          {isPending && (
            <span className="text-blue-600 text-xs flex items-center">
              <svg
                className="animate-spin -ml-1 mr-2 h-3 w-3 text-blue-600"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Filtering...
            </span>
          )}
        </div>
      </div>

      {/* Optimized list with Suspense boundary and transition feedback */}
      <Suspense
        fallback={
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 12 }, (_, i) => (
              <div
                key={i}
                className="bg-gray-200 animate-pulse rounded-lg h-64"
              ></div>
            ))}
          </div>
        }
      >
        <div
          className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 transition-opacity duration-200 ${
            isPending ? "opacity-60" : "opacity-100"
          }`}
        >
          {processedItems.map((item: (typeof ITEMS)[0]) => (
            <PerformanceDemoItem key={item.id} item={item} />
          ))}
        </div>
      </Suspense>
    </div>
  );
});

PerformanceDemoList.displayName = "PerformanceDemoList";
