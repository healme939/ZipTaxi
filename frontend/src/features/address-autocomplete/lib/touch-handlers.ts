import { useState } from "react";

import type { AddressItem } from "../model/types";

/**
 * Хук для обработки touch-событий в мобильных устройствах
 */
export function useTouchHandlers(onClick: (item: AddressItem) => void) {
  const [touchStart, setTouchStart] = useState<{
    x: number;
    y: number;
    time: number;
  } | null>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent, index: number) => {
    const touch = e.touches[0];
    setTouchStart({
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    });
    setIsScrolling(false);
    setHoveredIndex(index);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!touchStart) return;

    const touch = e.touches[0];
    const deltaX = Math.abs(touch.clientX - touchStart.x);
    const deltaY = Math.abs(touch.clientY - touchStart.y);

    // Если движение больше 10px, считаем это свайпом
    if (deltaX > 10 || deltaY > 10) {
      setIsScrolling(true);
      setHoveredIndex(null); // Сбрасываем hover при свайпе
    }
  };

  const handleTouchEnd = (e: React.TouchEvent, item: AddressItem) => {
    e.preventDefault();

    if (!touchStart) return;

    const touch = e.changedTouches[0];
    const deltaX = Math.abs(touch.clientX - touchStart.x);
    const deltaY = Math.abs(touch.clientY - touchStart.y);
    const deltaTime = Date.now() - touchStart.time;

    // Проверяем, что это был клик, а не свайп
    const isClick =
      deltaX < 10 && deltaY < 10 && deltaTime < 500 && !isScrolling;

    console.log("📱 Touch end:", {
      deltaX,
      deltaY,
      deltaTime,
      isScrolling,
      isClick,
    });

    if (isClick) {
      onClick(item);
    }

    setTouchStart(null);
    setIsScrolling(false);
    setHoveredIndex(null);
  };

  return {
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    hoveredIndex,
  };
}

