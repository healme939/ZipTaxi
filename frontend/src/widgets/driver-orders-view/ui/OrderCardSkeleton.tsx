"use client";

export default function OrderCardSkeleton() {
  return (
    <div className="bg-panel/80 backdrop-blur-xl border border-line rounded-xl p-4 animate-pulse">
      {/* Адреса */}
      <div className="mb-3">
        <div className="flex items-start gap-2">
          <div className="flex-shrink-0 w-2 h-2 rounded-full bg-gray-600 mt-2"></div>
          <div className="flex-1">
            <div className="h-3 bg-gray-600 rounded w-12 mb-1"></div>
            <div className="h-4 bg-gray-600 rounded w-full"></div>
          </div>
        </div>
        
        <div className="flex items-start gap-2 mt-2">
          <div className="flex-shrink-0 w-2 h-2 rounded-full bg-gray-600 mt-2"></div>
          <div className="flex-1">
            <div className="h-3 bg-gray-600 rounded w-12 mb-1"></div>
            <div className="h-4 bg-gray-600 rounded w-3/4"></div>
          </div>
        </div>
      </div>

      {/* Бейджи */}
      <div className="flex flex-wrap gap-2 mb-3">
        <div className="h-6 bg-gray-600 rounded w-16"></div>
        <div className="h-6 bg-gray-600 rounded w-20"></div>
        <div className="h-6 bg-gray-600 rounded w-14"></div>
      </div>

      {/* Детали */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex gap-4">
          <div className="h-4 bg-gray-600 rounded w-12"></div>
          <div className="h-4 bg-gray-600 rounded w-16"></div>
        </div>
        <div className="h-4 bg-gray-600 rounded w-4"></div>
      </div>

      {/* Кнопки */}
      <div className="flex gap-3">
        <div className="flex-1 h-12 bg-gray-600 rounded-lg"></div>
        <div className="flex-1 h-12 bg-gray-600 rounded-lg"></div>
      </div>
    </div>
  );
}
