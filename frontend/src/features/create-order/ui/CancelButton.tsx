"use client";
import { useRideStore } from "@entities/ride/store";
import { useOrderCancellation } from "@features/create-order/model/use-order-cancellation";

export default function CancelButton() {
  const { loading } = useRideStore();
  const { cancelOrder, canCancel } = useOrderCancellation();

  return (
    <button
      disabled={loading || !canCancel}
      onClick={cancelOrder}
      className="group relative inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-red-500 via-red-600 to-red-700 px-6 py-4 font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl disabled:opacity-50 disabled:hover:scale-100">
      <div className="flex items-center justify-center gap-2">
        {loading && (
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        )}
        <svg 
          className="w-5 h-5 transition-transform duration-300 group-hover:rotate-12" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path 
            strokeLinecap="round" 
            strokeLinejoin="round" 
            strokeWidth={2} 
            d="M6 18L18 6M6 6l12 12" 
          />
        </svg>
        <span className="relative z-10">
          {loading ? "Отменяем..." : "Отменить поиск"}
        </span>
      </div>
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-red-500/20 via-red-600/20 to-red-700/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
    </button>
  );
}
