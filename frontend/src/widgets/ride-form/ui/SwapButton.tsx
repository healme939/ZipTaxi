"use client";
import { useRideStore } from "@entities/ride/store";

export default function SwapButton() {
  const { swap } = useRideStore();

  return (
    <button 
      id="btn_swap" 
      onClick={swap}
      className="group grid h-12 w-12 place-items-center rounded-full border border-neon-cyan/15 bg-panel/60 backdrop-blur-sm shadow-lg hover:scale-110 hover:border-neon-pink/25 transition-all duration-300">
      {/* Повернутые на 90° стрелки */}
      <svg viewBox="0 0 24 24" className="h-6 w-6 text-neon-cyan/60 group-hover:text-neon-pink/60 transition-colors duration-300" aria-hidden="true">
        <path d="M7 7v11l-3-3m3 3 3-3M17 17V6l3 3m-3-3-3 3"
              stroke="currentColor" strokeWidth="2" fill="none"
              strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </button>
  ); 
}
