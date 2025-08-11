import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OrderWithRelations } from "@shared/schema";

export default function Admin() {
  const { data: allOrders = [], isLoading: isLoadingAll } = useQuery<OrderWithRelations[]>({
    queryKey: ["/api/admin/orders"],
  });

  const { data: todayShipments = [], isLoading: isLoadingToday } = useQuery<OrderWithRelations[]>({
    queryKey: ["/api/admin/shipments/today"],
  });

  const handleExportCSV = async () => {
    try {
      const response = await fetch('/api/admin/shipments/export');
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `wysylki-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Error exporting CSV:', error);
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Oczekujące';
      case 'confirmed':
        return 'Potwierdzone';
      case 'ready_for_shipment':
        return 'Gotowe';
      case 'shipped':
        return 'Wysłane';
      case 'delivered':
        return 'Dostarczone';
      default:
        return status;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'ready_for_shipment':
        return 'default';
      case 'shipped':
        return 'default';
      case 'delivered':
        return 'default';
      default:
        return 'secondary';
    }
  };

  if (isLoadingAll || isLoadingToday) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-gold border-t-transparent rounded-full" data-testid="loading-spinner" />
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-sm mx-auto animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold" data-testid="text-page-title">Panel administratora</h2>
          <Button 
            onClick={handleExportCSV}
            className="bg-gold text-white px-4 py-2 rounded-lg font-medium text-sm"
            data-testid="button-export-csv"
          >
            <i className="fas fa-download mr-1"></i>
            CSV
          </Button>
        </div>
        
        {/* Stats Cards */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-gold" data-testid="text-today-shipments-count">
              {todayShipments.length}
            </div>
            <div className="text-sm text-gray-600">Dzisiejsze wysyłki</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-2xl font-bold text-gold" data-testid="text-all-orders-count">
              {allOrders.length}
            </div>
            <div className="text-sm text-gray-600">Wszystkie zamówienia</div>
          </Card>
        </div>
        
        {/* Tabs */}
        <Tabs defaultValue="today" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="today" data-testid="tab-today">Dziś</TabsTrigger>
            <TabsTrigger value="all" data-testid="tab-all">Wszystkie</TabsTrigger>
          </TabsList>
          
          <TabsContent value="today" className="mt-4">
            <Card>
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold">Zamówienia na dziś</h3>
              </div>
              
              {todayShipments.length === 0 ? (
                <div className="p-4 text-center text-gray-600" data-testid="text-no-today-shipments">
                  Brak zamówień na dziś
                </div>
              ) : (
                <div className="divide-y divide-gray-100" data-testid="today-shipments-list">
                  {todayShipments.map((order: OrderWithRelations) => (
                    <div key={order.id} className="p-4 hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm" data-testid={`text-today-order-id-${order.id}`}>
                          #{order.id.slice(0, 8)}
                        </span>
                        <Badge variant={getStatusVariant(order.status) as any} data-testid={`badge-today-status-${order.id}`}>
                          {getStatusLabel(order.status)}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div data-testid={`text-today-order-product-${order.id}`}>
                          {order.product.name} - {order.giftPackage}
                        </div>
                        <div data-testid={`text-today-order-customer-${order.id}`}>
                          {order.customer.name} • {parseFloat(order.totalAmount).toFixed(2)} zł
                        </div>
                        <div className="text-xs text-gray-500" data-testid={`text-today-order-address-${order.id}`}>
                          {order.customer.address}, {order.customer.postalCode} {order.customer.city}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>
          
          <TabsContent value="all" className="mt-4">
            <Card>
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold">Wszystkie zamówienia</h3>
              </div>
              
              {allOrders.length === 0 ? (
                <div className="p-4 text-center text-gray-600" data-testid="text-no-orders">
                  Brak zamówień
                </div>
              ) : (
                <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto" data-testid="all-orders-list">
                  {allOrders.map((order: OrderWithRelations) => (
                    <div key={order.id} className="p-4 hover:bg-gray-50">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm" data-testid={`text-all-order-id-${order.id}`}>
                          #{order.id.slice(0, 8)}
                        </span>
                        <Badge variant={getStatusVariant(order.status) as any} data-testid={`badge-all-status-${order.id}`}>
                          {getStatusLabel(order.status)}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1">
                        <div data-testid={`text-all-order-product-${order.id}`}>
                          {order.product.name} - {order.giftPackage}
                        </div>
                        <div data-testid={`text-all-order-customer-${order.id}`}>
                          {order.customer.name} • {parseFloat(order.totalAmount).toFixed(2)} zł
                        </div>
                        <div className="text-xs text-gray-500" data-testid={`text-all-order-shipping-${order.id}`}>
                          Wysyłka: {new Date(order.shippingDate).toLocaleDateString('pl-PL')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
