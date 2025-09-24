"use client";

import { useState, useMemo, useCallback, memo } from "react";
import { VirtualizedList } from "./virtualized-list";
import { PerformanceMonitor } from "./performance-monitor";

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
const CATEGORIES = [
  "all",
  ...Array.from(new Set(ITEMS.map((item) => item.category))),
];
const ITEM_HEIGHT = 280; // Fixed height for virtualization

// Memoized item component
interface Item {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  tags: string[];
  inStock: boolean;
  rating: number;
}

const VirtualizedItem = memo(({ item }: { item: Item }) => {
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);

  const toggleFavorite = useCallback(() => {
    setIsFavorite((prev) => !prev);
  }, []);

  const discountPrice = item.price * 0.9;

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow h-full flex flex-col">
      <div className="flex justify-between items-start mb-3">
        <h3 className="font-semibold text-lg text-gray-900 truncate">
          {item.name}
        </h3>
        <button
          onClick={toggleFavorite}
          className={`text-xl ml-2 flex-shrink-0 ${
            isFavorite ? "text-red-500" : "text-gray-300"
          }`}
        >
          ♥
        </button>
      </div>

      <div className="text-sm text-gray-600 mb-3 flex-grow">
        {item.description}
      </div>

      <div className="flex justify-between items-center mb-3">
        <span className="text-2xl font-bold text-green-600">
          ${discountPrice.toFixed(0)}
        </span>
        <span
          className={`px-2 py-1 rounded text-xs font-medium ${
            item.inStock
              ? "bg-green-100 text-green-800"
              : "bg-red-100 text-red-800"
          }`}
        >
          {item.inStock ? "In Stock" : "Out of Stock"}
        </span>
      </div>

      <div className="flex items-center mb-3">
        <span className="text-yellow-400 text-lg">
          {"★".repeat(item.rating)}
          {"☆".repeat(5 - item.rating)}
        </span>
        <span className="ml-2 text-sm text-gray-600">({item.rating}/5)</span>
      </div>

      <div className="flex items-center space-x-2 mb-3">
        <span className="text-sm text-gray-600">Tags:</span>
        {item.tags.slice(0, 3).map((tag, index) => (
          <span
            key={index}
            className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between mt-auto">
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setQuantity(Math.max(1, quantity - 1))}
            className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded text-sm hover:bg-gray-300"
            disabled={quantity <= 1}
          >
            -
          </button>
          <span className="px-2 text-sm">{quantity}</span>
          <button
            onClick={() => setQuantity(quantity + 1)}
            className="w-8 h-8 flex items-center justify-center bg-gray-200 rounded text-sm hover:bg-gray-300"
          >
            +
          </button>
        </div>

        <div className="flex space-x-2">
          <button className="px-3 py-1 bg-blue-500 text-white rounded text-sm hover:bg-blue-600">
            More
          </button>
          <button
            disabled={!item.inStock}
            className={`px-3 py-1 rounded text-sm ${
              item.inStock
                ? "bg-green-500 text-white hover:bg-green-600"
                : "bg-gray-300 text-gray-500 cursor-not-allowed"
            }`}
          >
            {item.inStock ? "Add to Cart" : "Add to Cart"}
          </button>
        </div>
      </div>
    </div>
  );
});

VirtualizedItem.displayName = "VirtualizedItem";

export const OptimizedPerformanceDemo = memo(() => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [showInStockOnly, setShowInStockOnly] = useState(false);

  // Memoized filtering and sorting
  const processedItems = useMemo(() => {
    let filtered = ITEMS;

    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase();
      filtered = ITEMS.filter((item) => {
        return (
          item.name.toLowerCase().includes(searchLower) ||
          item.description.toLowerCase().includes(searchLower)
        );
      });
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((item) => item.category === selectedCategory);
    }

    if (showInStockOnly) {
      filtered = filtered.filter((item) => item.inStock);
    }

    const sortedItems = [...filtered].sort((a, b) => {
      switch (sortBy) {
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
  }, [searchTerm, selectedCategory, sortBy, showInStockOnly]);

  // Memoized render function for virtualized list
  const renderItem = useCallback((item: Item) => {
    return <VirtualizedItem item={item} />;
  }, []);

  const keyExtractor = useCallback((item: Item) => item.id, []);

  // Memoized event handlers
  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchTerm(e.target.value);
    },
    []
  );

  const handleCategoryChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setSelectedCategory(e.target.value);
    },
    []
  );

  const handleSortChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      setSortBy(e.target.value);
    },
    []
  );

  const handleStockToggle = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setShowInStockOnly(e.target.checked);
    },
    []
  );

  return (
    <div className="space-y-6">
      <PerformanceMonitor componentName="OptimizedPerformanceDemo" />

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
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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

        <div className="text-sm text-gray-600">
          Showing {processedItems.length} of {ITEMS.length} items (Virtualized
          for performance)
        </div>
      </div>

      {/* Virtualized list for optimal performance */}
      <div className="bg-white rounded-lg shadow-sm">
        <VirtualizedList
          items={processedItems}
          itemHeight={ITEM_HEIGHT}
          containerHeight={600}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          itemsPerRow={4}
          gap={16}
        />
      </div>
    </div>
  );
});

OptimizedPerformanceDemo.displayName = "OptimizedPerformanceDemo";
