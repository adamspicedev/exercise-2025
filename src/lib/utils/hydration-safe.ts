/**
 * Hydration-safe utilities to prevent server/client mismatches
 */

import { useState, useEffect } from "react";

/**
 * Hook to detect if component is hydrated (client-side)
 * Prevents hydration mismatches for client-only content
 */
export function useIsHydrated() {
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  return isHydrated;
}

/**
 * Consistent date formatting that works on both server and client
 * Uses ISO format to avoid timezone/locale differences
 */
export function formatDate(date: Date | string | number): string {
  const d = new Date(date);

  // Use consistent ISO format that's the same on server and client
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/**
 * Format date for display with fallback for hydration safety
 */
export function formatDateForDisplay(date: Date | string | number): string {
  try {
    return formatDate(date);
  } catch {
    return "Invalid Date";
  }
}

/**
 * Locale-aware date formatting that's hydration-safe
 * Only shows locale-formatted date after hydration
 */
export function useLocaleDateString(date: Date | string | number): string {
  const isHydrated = useIsHydrated();

  if (!isHydrated) {
    // Return consistent format for SSR
    return formatDate(date);
  }

  // Return locale-formatted date after hydration
  try {
    return new Date(date).toLocaleDateString();
  } catch {
    return formatDate(date);
  }
}

/**
 * Deterministic random number generator for SSR consistency
 * Uses seed to generate same "random" values on server and client
 */
export class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    // Linear congruential generator - produces deterministic results
    this.seed = (this.seed * 1664525 + 1013904223) % 4294967296;
    return this.seed / 4294967296;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  nextBoolean(probability: number = 0.5): boolean {
    return this.next() < probability;
  }
}

/**
 * Generate consistent mock data that's the same on server and client
 */
export function generateMockData<T>(
  count: number,
  generator: (index: number, random: SeededRandom) => T,
  seed: number = 12345
): T[] {
  const random = new SeededRandom(seed);

  return Array.from({ length: count }, (_, i) => generator(i, random));
}

/**
 * Safe component wrapper that only renders children after hydration
 * Use for components that have unavoidable hydration mismatches
 */
export function ClientOnly({
  children,
  fallback = null,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}): React.ReactNode {
  const isHydrated = useIsHydrated();

  return isHydrated ? children : fallback;
}
