import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { OrderWithRelations } from "@shared/schema";

export default function Orders() {
  const { customerId } = useParams<{ customerId: string }>();
  const [, setLocation] = useLocation();

  const { data: orders = [], isLoading } = useQuery<OrderWithRelations[]>({
    queryKey: ["/api/customers", customerId, "orders"],
    enabled: !!customerId,
  });

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Oczekujące';
      case 'confirmed':
        return 'Potwierdzone';
      case 'ready_for_shipment':
        return 'Gotowe do wysyłki';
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
      case 'pending':
        return 'secondary';
      case 'confirmed':
        return 'default';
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

  if (isLoading) {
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
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setLocation('/')}
            data-testid="button-back"
          >
            <i className="fas fa-arrow-left text-lg"></i>
          </Button>
          <h2 className="text-xl font-semibold" data-testid="text-page-title">Moje zamówienia</h2>
          <div className="w-8"></div>
        </div>
        
        {/* Orders List */}
        {orders.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-shopping-bag text-2xl text-gray-400"></i>
            </div>
            <h3 className="font-semibold text-gray-600 mb-2" data-testid="text-no-orders">
              Brak zamówień
            </h3>
            <p className="text-gray-500 mb-6">Nie masz jeszcze żadnych zamówień</p>
            <Button 
              onClick={() => setLocation('/products')}
              className="bg-gold text-white hover:bg-yellow-600"
              data-testid="button-start-shopping"
            >
              Rozpocznij zakupy
            </Button>
          </div>
        ) : (
          <div className="space-y-4" data-testid="orders-list">
            {orders.map((order: OrderWithRelations) => (
              <Card key={order.id} className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-medium text-sm" data-testid={`text-order-id-${order.id}`}>
                    #{order.id.slice(0, 8)}
                  </span>
                  <Badge variant={getStatusVariant(order.status) as any} data-testid={`badge-status-${order.id}`}>
                    {getStatusLabel(order.status)}
                  </Badge>
                </div>
                
                <div className="flex items-start space-x-3">
                  <img 
                    src={order.product.image}
                    alt={order.product.name}
                    className="w-16 h-16 object-cover rounded-lg"
                    data-testid={`img-order-product-${order.id}`}
                  />
                  <div className="flex-1">
                    <h3 className="font-semibold" data-testid={`text-order-product-${order.id}`}>
                      {order.product.name}
                    </h3>
                    <p className="text-sm text-gray-600" data-testid={`text-order-package-${order.id}`}>
                      Pakiet: {order.giftPackage}
                    </p>
                    <p className="text-sm text-gray-600" data-testid={`text-order-shipping-${order.id}`}>
                      Wysyłka: {new Date(order.shippingDate).toLocaleDateString('pl-PL')}
                    </p>
                    <p className="text-gold font-semibold" data-testid={`text-order-amount-${order.id}`}>
                      {parseFloat(order.totalAmount).toFixed(2)} zł
                    </p>
                  </div>
                </div>
                
                {order.message && (
                  <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700" data-testid={`text-order-message-${order.id}`}>
                      <i className="fas fa-quote-left mr-1"></i>
                      {order.message}
                    </p>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
        
        {/* Add New Order Button */}
        {orders.length > 0 && (
          <div className="mt-8 text-center">
            <Button 
              onClick={() => setLocation('/products')}
              className="bg-gold text-white hover:bg-yellow-600"
              data-testid="button-new-order"
            >
              <i className="fas fa-plus mr-2"></i>
              Nowe zamówienie
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
