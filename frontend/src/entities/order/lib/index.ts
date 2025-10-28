/**
 * Утилиты для работы с заказами
 */

import type { Order } from "../model";

/**
 * Проверяет, можно ли принять заказ (проверка статуса)
 */
export function canAcceptOrder(order: Order): boolean {
  return order.status === "PENDING";
}

/**
 * Проверяет, можно ли отменить заказ
 */
export function canCancelOrder(order: Order): boolean {
  return ["PENDING", "ACCEPTED"].includes(order.status);
}

/**
 * Рассчитывает финальную цену заказа с учетом всех факторов
 */
export function calculateFinalPrice(order: Order): number {
  // Базовая цена уже рассчитана в backend
  return order.price;
}

/**
 * Форматирует статус заказа для отображения
 */
export function formatOrderStatus(status: Order["status"]): string {
  const statusMap: Record<Order["status"], string> = {
    PENDING: "Ожидает",
    ACCEPTED: "Принят",
    STARTED: "В пути",
    COMPLETED: "Завершен",
    CANCELLED: "Отменен",
  };
  return statusMap[status] || status;
}

/**
 * Получает класс цвета для статуса
 */
export function getStatusColor(
  status: Order["status"]
): "green" | "blue" | "yellow" | "red" | "gray" {
  switch (status) {
    case "PENDING":
      return "yellow";
    case "ACCEPTED":
    case "STARTED":
      return "blue";
    case "COMPLETED":
      return "green";
    case "CANCELLED":
      return "red";
    default:
      return "gray";
  }
}

