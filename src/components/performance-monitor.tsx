"use client";

import { useEffect, useState, memo, useRef, useCallback } from "react";

interface PerformanceMonitorProps {
  componentName?: string;
}

export const PerformanceMonitor = memo(
  ({ componentName = "Component" }: PerformanceMonitorProps) => {
    const [stats, setStats] = useState({
      renderCount: 0,
      lastRenderTime: 0,
      averageRenderTime: 0,
    });

    const renderCountRef = useRef(0);
    const totalRenderTimeRef = useRef(0);
    const startTimeRef = useRef<number>(0);

    const updateStats = useCallback(() => {
      startTimeRef.current = performance.now();
      renderCountRef.current += 1;

      // Use setTimeout to avoid immediate state updates during render
      const timeoutId = setTimeout(() => {
        const endTime = performance.now();
        const renderTime = endTime - startTimeRef.current;
        totalRenderTimeRef.current += renderTime;

        setStats({
          renderCount: renderCountRef.current,
          lastRenderTime: renderTime,
          averageRenderTime:
            totalRenderTimeRef.current / renderCountRef.current,
        });
      }, 0);

      return () => clearTimeout(timeoutId);
    }, []);

    useEffect(updateStats, [updateStats]);

    if (process.env.NODE_ENV !== "development") {
      return null;
    }

    return (
      <div className="fixed bottom-4 right-4 bg-black bg-opacity-75 text-white p-2 rounded text-xs z-50">
        <div>{componentName} Stats:</div>
        <div>Renders: {stats.renderCount}</div>
        <div>Last: {stats.lastRenderTime.toFixed(2)}ms</div>
        <div>Avg: {stats.averageRenderTime.toFixed(2)}ms</div>
      </div>
    );
  }
);

PerformanceMonitor.displayName = "PerformanceMonitor";
