import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { OrderWithRelations } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { Download, Package, Clock, CheckCircle } from "lucide-react";

export default function Admin() {
  const [isExporting, setIsExporting] = useState(false);
  const { toast } = useToast();
  
  const { data: allOrders = [], isLoading: isLoadingAll } = useQuery<OrderWithRelations[]>({
    queryKey: ["/api/admin/orders"],
  });

  const { data: todayShipments = [], isLoading: isLoadingToday } = useQuery<OrderWithRelations[]>({
    queryKey: ["/api/admin/shipments/today"],
  });

  const handleExportCSV = async () => {
    setIsExporting(true);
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
        
        toast({
          title: "Eksport zakończony",
          description: "Plik CSV został pobrany pomyślnie"
        });
      } else {
        throw new Error('Failed to export CSV');
      }
    } catch (error) {
      console.error('Error exporting CSV:', error);
      toast({
        title: "Błąd eksportu",
        description: "Nie udało się pobrać pliku CSV",
        variant: "destructive"
      });
    } finally {
      setIsExporting(false);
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
            disabled={isExporting}
            className="bg-gold hover:bg-gold/90 text-white px-4 py-2 rounded-lg font-medium text-sm disabled:opacity-50"
            data-testid="button-export-csv"
          >
            {isExporting ? (
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
            ) : (
              <Download className="w-4 h-4 mr-2" />
            )}
            {isExporting ? 'Eksportowanie...' : 'Eksportuj CSV'}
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
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="today" data-testid="tab-today">Dziś</TabsTrigger>
            <TabsTrigger value="all" data-testid="tab-all">Wszystkie</TabsTrigger>
            <TabsTrigger value="shoper" data-testid="tab-shoper">Shoper</TabsTrigger>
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
          
          <TabsContent value="shoper" className="mt-4">
            <Card>
              <div className="p-4 border-b border-gray-100">
                <h3 className="font-semibold">Integracja Shoper.pl</h3>
              </div>
              
              <div className="p-4 space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Status integracji</h4>
                  <p className="text-sm text-blue-700 mb-3">
                    Integracja z Shoper.pl pozwala na automatyczne przekazywanie zamówień, synchronizację produktów i generowanie faktur.
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center">
                      <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                      <span>Serwis Shoper gotowy</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-4 h-4 text-yellow-500 mr-2" />
                      <span>Wymagana konfiguracja API</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium mb-2">Wymagane zmienne środowiskowe:</h4>
                  <ul className="text-sm text-gray-600 space-y-1">
                    <li>• <code className="bg-gray-200 px-1 rounded">SHOPER_API_URL</code> - adres API Twojego sklepu</li>
                    <li>• <code className="bg-gray-200 px-1 rounded">SHOPER_API_USERNAME</code> - nazwa użytkownika API</li>
                    <li>• <code className="bg-gray-200 px-1 rounded">SHOPER_API_PASSWORD</code> - hasło API</li>
                  </ul>
                </div>
                
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <h4 className="font-medium text-amber-900 mb-2">Funkcje po konfiguracji:</h4>
                  <ul className="text-sm text-amber-700 space-y-1">
                    <li>✓ Automatyczne przekazywanie zamówień do Shoper</li>
                    <li>✓ Synchronizacja produktów i cen</li>
                    <li>✓ Generowanie profesjonalnych faktur</li>
                    <li>✓ Integracja z systemami płatności Shoper</li>
                    <li>✓ Śledzenie statusów zamówień</li>
                  </ul>
                </div>
                
                <Button 
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  onClick={() => window.open('https://developers.shoper.pl/', '_blank')}
                >
                  <Package className="w-4 h-4 mr-2" />
                  Dokumentacja Shoper API
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}
