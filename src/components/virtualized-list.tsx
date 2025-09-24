"use client";

import { useMemo, useState, useCallback, memo } from "react";

interface VirtualizedListProps<T> {
  items: T[];
  itemHeight: number;
  containerHeight: number;
  renderItem: (item: T) => React.ReactNode;
  keyExtractor: (item: T) => string | number;
  itemsPerRow?: number;
  gap?: number;
}

const VirtualizedListComponent = <T,>({
  items,
  itemHeight,
  containerHeight,
  renderItem,
  keyExtractor,
  itemsPerRow = 1,
  gap = 16,
}: VirtualizedListProps<T>) => {
  const [scrollTop, setScrollTop] = useState(0);

  const handleScroll = useCallback((e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  }, []);

  const visibleItems = useMemo(() => {
    const totalRows = Math.ceil(items.length / itemsPerRow);
    const rowHeight = itemHeight + gap;

    const containerRowCount = Math.ceil(containerHeight / rowHeight);
    const startRowIndex = Math.floor(scrollTop / rowHeight);
    const endRowIndex = Math.min(
      startRowIndex + containerRowCount + 1, // +1 for buffer
      totalRows
    );

    const visibleRows = [];
    for (let rowIndex = startRowIndex; rowIndex < endRowIndex; rowIndex++) {
      const rowItems = [];
      for (let colIndex = 0; colIndex < itemsPerRow; colIndex++) {
        const itemIndex = rowIndex * itemsPerRow + colIndex;
        if (items[itemIndex]) {
          rowItems.push({
            item: items[itemIndex],
            index: itemIndex,
            key: keyExtractor(items[itemIndex]),
          });
        }
      }
      if (rowItems.length > 0) {
        visibleRows.push({
          rowIndex,
          items: rowItems,
        });
      }
    }

    return visibleRows;
  }, [
    items,
    scrollTop,
    itemHeight,
    containerHeight,
    keyExtractor,
    itemsPerRow,
    gap,
  ]);

  const totalRows = Math.ceil(items.length / itemsPerRow);
  const rowHeight = itemHeight + gap;
  const totalHeight = totalRows * rowHeight;
  const offsetY = Math.floor(scrollTop / rowHeight) * rowHeight;

  return (
    <div
      style={{ height: containerHeight, overflow: "auto" }}
      onScroll={handleScroll}
      className="virtualized-list p-4"
    >
      <div style={{ height: totalHeight, position: "relative" }}>
        <div
          style={{
            transform: `translateY(${offsetY}px)`,
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
          }}
        >
          {visibleItems.map(({ rowIndex, items: rowItems }) => (
            <div
              key={`row-${rowIndex}`}
              style={{
                height: itemHeight,
                marginBottom: gap,
                display: "flex",
                gap: `${gap}px`,
              }}
            >
              {rowItems.map(({ item, key }) => (
                <div
                  key={key}
                  style={{
                    flex: `1 1 ${100 / itemsPerRow}%`,
                    minWidth: 0, // Prevents flex items from overflowing
                  }}
                >
                  {renderItem(item)}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const VirtualizedList = memo(VirtualizedListComponent) as <T>(
  props: VirtualizedListProps<T>
) => React.ReactElement;
