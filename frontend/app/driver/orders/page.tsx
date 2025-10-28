"use client";
import { useEffect, useState, useCallback, useMemo } from "react";
import { useOrdersStore } from "@entities/order/store";
import type { Driver, ViewMode } from "@entities/order/model";
import OrderCard from "@widgets/driver-orders-view/ui/OrderCard";
import OrderCardSkeleton from "@widgets/driver-orders-view/ui/OrderCardSkeleton";
import ZonesGrid from "@widgets/driver-orders-view/ui/ZonesGrid";
import GpsStatusBadge from "@widgets/driver-orders-view/ui/GpsStatusBadge";
import CitySelect from "@widgets/driver-orders-view/ui/CitySelect";
import OrderFilters from "@widgets/driver-orders-view/ui/OrderFilters";
import AutoAssignmentToggle from "@widgets/driver-orders-view/ui/AutoAssignmentToggle";

export default function DriverOrdersPage() {
  const {
    orders,
    zones,
    driver,
    loading,
    error,
    gpsStatus,
    viewMode,
    selectedZoneId,
    filters,
    getFilteredOrders,
    getOrdersByZone,
    getZoneOrderCounts,
    getDistanceToOrder,
    setDriver,
    setViewMode,
    setSelectedZoneId,
    setFilters,
    setGpsStatus,
    addOrder,
    removeOrder,
    updateOrder,
    initialize,
    refreshOrders
  } = useOrdersStore();

  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [autoAssignment, setAutoAssignment] = useState(false);

  // Инициализация водителя (заглушка) - только один раз
  useEffect(() => {
    const mockDriver: Driver = {
      id: "driver-1",
      name: "Иван Петров",
      phone: "+7 (999) 123-45-67",
      location: { lat: 55.753993, lon: 37.622093 },
      status: "ONLINE",
      carModel: "Hyundai Solaris",
      carColor: "Белый",
      carNumber: "А123ВЕ777",
      city: "Белово" // Дополнительное поле для UI
    };
    setDriver(mockDriver);
  }, []); // Убираем setDriver из зависимостей

  // Инициализация данных - только когда driver изменился
  useEffect(() => {
    console.log('🔄 useEffect для инициализации, driver:', driver, 'loading:', loading);
    if (driver && !loading) {
      console.log('✅ Вызываем initialize');
      initialize();
    } else {
      console.log('❌ Не вызываем initialize, driver:', !!driver, 'loading:', loading);
    }
  }, [driver?.id]); // Только когда ID водителя изменился

  // Обработка принятия заказа - мемоизированная функция
  const handleAcceptOrder = useCallback(async (orderId: string) => {
    setActionLoading(orderId);
    try {
      const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const driverId = 'driver_123'; // В реальном приложении это будет из auth
      
      // Отправляем запрос на принятие заказа
      const response = await fetch(`${API_BASE_URL}/orders/${orderId}/accept`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ driverId }),
      });
      
      if (response.ok) {
        // Обновляем статус заказа
        updateOrder(orderId, { status: "ACCEPTED" });
        
        // Удаляем из списка
        removeOrder(orderId);
        
        alert("Заказ принят!");
      } else {
        const errorData = await response.text();
        throw new Error(`HTTP ${response.status}: ${errorData}`);
      }
    } catch (error) {
      console.error('Ошибка при принятии заказа:', error);
      alert(`Ошибка при принятии заказа: ${error instanceof Error ? error.message : 'Неизвестная ошибка'}`);
    } finally {
      setActionLoading(null);
    }
  }, [updateOrder, removeOrder]);

  // Обработка открытия карты - мемоизированная функция
  const handleOpenMap = useCallback((orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      // Заглушка для открытия карты
      alert(`Открытие карты для заказа ${orderId}\nОт: ${order.fromAddress}\nДо: ${order.toAddress}`);
    }
  }, [orders]);

  // Обработка выбора зоны - мемоизированная функция
  const handleZoneSelect = useCallback((zoneId: string) => {
    setSelectedZoneId(zoneId);
    setViewMode("all"); // Переключаемся на режим "Все заказы" с фильтром по зоне
  }, [setSelectedZoneId, setViewMode]);

  // Получение заказов для отображения - мемоизированное значение
  const displayOrders = useMemo(() => {
    if (selectedZoneId) {
      const zoneOrders = getOrdersByZone(selectedZoneId);
      console.log('🎯 displayOrders (зона):', zoneOrders.length, zoneOrders);
      return zoneOrders;
    }
    const filtered = getFilteredOrders();
    console.log('🎯 displayOrders (все):', filtered.length, filtered);
    return filtered;
  }, [selectedZoneId, orders, getOrdersByZone, getFilteredOrders]);

  // Получение заголовка - мемоизированное значение
  const pageTitle = useMemo(() => {
    if (selectedZoneId && zones) {
      const zone = zones.zones.find(z => z.id === selectedZoneId);
      return `Заказы зоны "${zone?.name || selectedZoneId}"`;
    }
    return viewMode === "all" ? "Все заказы" : "Зоны";
  }, [selectedZoneId, zones, viewMode]);

  // Обработка повторной попытки GPS
  const handleGpsRetry = () => {
    setGpsStatus("loading");
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (driver) {
            setDriver({ 
              ...driver, 
              location: { 
                lat: position.coords.latitude, 
                lon: position.coords.longitude 
              }
            });
          }
          setGpsStatus("ok");
        },
        (error) => {
          setGpsStatus(error.code === 1 ? "denied" : "unavailable");
        },
        { enableHighAccuracy: false, timeout: 5000 }
      );
    }
  };

  if (!driver) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-neon-cyan mx-auto mb-4"></div>
          <div className="text-muted">Загрузка профиля водителя...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* Верхняя панель */}
      <div className="bg-panel/80 backdrop-blur-xl border-b border-neon-cyan/20 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col gap-4">
            {/* Основная строка: Город, GPS, Табы, Тумблер */}
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
              {/* Город и GPS */}
              <div className="flex items-center gap-4">
                <CitySelect driver={driver} />
                <GpsStatusBadge status={gpsStatus} onRetry={handleGpsRetry} />
              </div>

              {/* Табы и тумблер */}
              <div className="flex flex-col sm:flex-row items-center gap-4">
                {/* Табы */}
                <div className="flex bg-panel/60 rounded-lg p-1">
                  <button
                    onClick={() => {
                      setViewMode("all");
                      setSelectedZoneId(null);
                    }}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      viewMode === "all" && !selectedZoneId
                        ? "bg-neon-cyan text-white"
                        : "text-muted hover:text-neon-cyan"
                    }`}
                  >
                    Все заказы
                  </button>
                  <button
                    onClick={() => {
                      setViewMode("zones");
                      setSelectedZoneId(null);
                    }}
                    className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                      viewMode === "zones" && !selectedZoneId
                        ? "bg-neon-cyan text-white"
                        : "text-muted hover:text-neon-cyan"
                    }`}
                  >
                    Зоны
                  </button>
                </div>

                {/* Тумблер автоназначения */}
                <AutoAssignmentToggle 
                  enabled={autoAssignment} 
                  onToggle={setAutoAssignment} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Контент */}
      <div className="max-w-4xl mx-auto p-4">
        {/* Заголовок */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-neon-cyan to-neon-pink bg-clip-text text-transparent">
            {pageTitle}
          </h1>
          {selectedZoneId && (
            <button
              onClick={() => setSelectedZoneId(null)}
              className="mt-2 text-sm text-neon-cyan hover:text-neon-pink transition-colors"
            >
              ← Назад к зонам
            </button>
          )}
        </div>

        {/* Ошибка */}
        {error && (
          <div className="mb-4 p-4 bg-red-500/20 border border-red-500/30 rounded-lg">
            <div className="text-red-300 text-sm">{error}</div>
            <button
              onClick={refreshOrders}
              className="mt-2 text-sm text-neon-cyan hover:text-neon-pink transition-colors"
            >
              Попробовать снова
            </button>
          </div>
        )}

        {/* Фильтры (только для режима "Все заказы") */}
        {viewMode === "all" && !selectedZoneId && (
          <OrderFilters filters={filters} onFiltersChange={setFilters} />
        )}

        {/* Контент */}
        {loading ? (
          // Скелетоны загрузки
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <OrderCardSkeleton key={i} />
            ))}
          </div>
        ) : viewMode === "zones" && !selectedZoneId ? (
          // Сетка зон
          zones ? (
            <ZonesGrid
              zones={zones}
              orderCounts={getZoneOrderCounts()}
              onZoneSelect={handleZoneSelect}
            />
          ) : (
            <div className="text-center py-8">
              <div className="text-muted">Зоны не загружены</div>
            </div>
          )
        ) : (
          // Список заказов
          displayOrders.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-4">📋</div>
              <div className="text-muted">
                {selectedZoneId 
                  ? "Нет заказов в выбранной зоне"
                  : "Нет заказов в вашем городе"
                }
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {displayOrders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  distance={getDistanceToOrder(order.id) || undefined}
                  onAccept={handleAcceptOrder}
                  onOpenMap={handleOpenMap}
                  loading={actionLoading === order.id}
                />
              ))}
            </div>
          )
        )}
      </div>

      {/* Нижняя панель */}
      <div className="fixed bottom-0 left-0 right-0 bg-panel/80 backdrop-blur-xl border-t border-neon-cyan/20 p-4">
        <div className="max-w-4xl mx-auto flex justify-center gap-4">
          <button
            onClick={() => {
              // Заглушка для навигатора
              alert("Открытие внешнего навигатора (в разработке)");
            }}
            className="flex items-center gap-2 px-4 py-2 bg-neon-cyan/20 text-neon-cyan rounded-lg hover:bg-neon-cyan/30 transition-colors"
          >
            <span>🧭</span>
            <span>Навигатор</span>
          </button>
          
          <button
            onClick={refreshOrders}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-neon-purple/20 text-neon-purple rounded-lg hover:bg-neon-purple/30 transition-colors disabled:opacity-50"
          >
            <span>🔄</span>
            <span>Обновить</span>
          </button>
        </div>
      </div>
    </div>
  );
}
