"use client";
import type { OrderFilters as FilterType } from "@entities/order/model";

type OrderFiltersProps = {
  filters: FilterType;
  onFiltersChange: (filters: Partial<FilterType>) => void;
};

export default function OrderFilters({ filters, onFiltersChange }: OrderFiltersProps) {
  return (
    <div className="bg-panel/60 backdrop-blur-xl border border-line rounded-xl p-4 mb-4">
      <div className="flex flex-wrap gap-4">
        {/* Поиск */}
        <div className="flex-1 min-w-48">
          <input
            type="text"
            placeholder="Поиск по адресу..."
            value={filters.search || ""}
            onChange={(e) => onFiltersChange({ search: e.target.value })}
            className="w-full bg-[#0b1124] border border-line rounded-lg px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none"
          />
        </div>

        {/* Тариф */}
        <select
          value={filters.fareClass || ""}
          onChange={(e) => onFiltersChange({ 
            fareClass: e.target.value as FilterType["fareClass"] || undefined 
          })}
          className="bg-[#0b1124] border border-line rounded-lg px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none"
        >
          <option value="">Все тарифы</option>
          <option value="economy">Эконом</option>
          <option value="comfort">Комфорт</option>
          <option value="business">Бизнес</option>
        </select>

        {/* Способ оплаты */}
        <select
          value={filters.payment || ""}
          onChange={(e) => onFiltersChange({ 
            payment: e.target.value as FilterType["payment"] || undefined 
          })}
          className="bg-[#0b1124] border border-line rounded-lg px-3 py-2 text-sm focus:border-neon-cyan focus:outline-none"
        >
          <option value="">Все способы оплаты</option>
          <option value="cash">Наличные</option>
          <option value="card">Карта</option>
        </select>

        {/* Сброс фильтров */}
        {(filters.search || filters.fareClass || filters.payment) && (
          <button
            onClick={() => onFiltersChange({})}
            className="px-3 py-2 text-sm text-muted hover:text-neon-cyan transition-colors"
          >
            Сбросить
          </button>
        )}
      </div>
    </div>
  );
}
