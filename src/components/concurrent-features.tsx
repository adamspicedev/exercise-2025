"use client";

import { useState, useTransition, useDeferredValue, useEffect } from "react";
import { ErrorBoundary } from "./error-boundary";

interface OptimizedSearchProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  debounceMs?: number;
}

export function OptimizedSearch({
  onSearch,
  placeholder = "Search...",
  debounceMs = 300,
}: OptimizedSearchProps) {
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const deferredQuery = useDeferredValue(query);

  // Debounced search effect
  useEffect(() => {
    const timer = setTimeout(() => {
      startTransition(() => {
        onSearch(deferredQuery);
      });
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [deferredQuery, onSearch, debounceMs, startTransition]);

  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className={`w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all ${
          isPending ? "opacity-60 bg-gray-50" : "opacity-100"
        }`}
      />
      {isPending && (
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-blue-600" />
        </div>
      )}
    </div>
  );
}

interface ConcurrentFeaturesDemoProps {
  children: React.ReactNode;
  title?: string;
}

export function ConcurrentFeaturesDemo({
  children,
  title,
}: ConcurrentFeaturesDemoProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(() => {
      setIsVisible(!isVisible);
    });
  };

  return (
    <div className="border border-gray-200 rounded-lg p-6 bg-white">
      <div className="flex items-center justify-between mb-4">
        {title && (
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        )}
        <button
          onClick={handleToggle}
          disabled={isPending}
          className={`px-3 py-1 rounded text-sm font-medium transition-all ${
            isPending
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {isPending ? "Transitioning..." : isVisible ? "Hide" : "Show"}
        </button>
      </div>

      <ErrorBoundary>
        <div
          className={`transition-opacity duration-300 ${
            isPending ? "opacity-50" : "opacity-100"
          }`}
        >
          {isVisible && children}
        </div>
      </ErrorBoundary>
    </div>
  );
}

// Export a hook for using concurrent features in other components
export function useConcurrentState<T>(initialValue: T) {
  const [value, setValue] = useState(initialValue);
  const [isPending, startTransition] = useTransition();
  const deferredValue = useDeferredValue(value);

  const setValueWithTransition = (newValue: T | ((prev: T) => T)) => {
    startTransition(() => {
      setValue(newValue);
    });
  };

  return {
    value,
    deferredValue,
    setValue: setValueWithTransition,
    isPending,
    startTransition,
  };
}
