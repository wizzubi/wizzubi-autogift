import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { OrderWithRelations } from "@shared/schema";

export default function Confirmation() {
  const { orderId } = useParams<{ orderId: string }>();
  const [, setLocation] = useLocation();

  const { data: order, isLoading } = useQuery<OrderWithRelations>({
    queryKey: ["/api/orders", orderId],
    enabled: !!orderId,
  });

  useEffect(() => {
    // Clear session storage after successful order
    sessionStorage.removeItem('shippingData');
    sessionStorage.removeItem('orderData');
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-gold border-t-transparent rounded-full" data-testid="loading-spinner" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">Zamówienie nie zostało znalezione</p>
          <Button onClick={() => setLocation('/')} data-testid="button-home">
            Powrót do strony głównej
          </Button>
        </div>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-sm mx-auto animate-slide-up text-center">
        {/* Success Icon */}
        <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <i className="fas fa-check text-4xl text-green-600"></i>
        </div>
        
        {/* Success Message */}
        <h2 className="text-2xl font-bold text-dark-gray mb-4" data-testid="text-success-title">
          Dziękujemy!
        </h2>
        <p className="text-gray-600 mb-8 leading-relaxed" data-testid="text-success-message">
          Twoje zamówienie zostało pomyślnie zapisane. 
          Otrzymasz email z potwierdzeniem oraz przypomnienia przed wysyłką.
        </p>
        
        {/* Order Details */}
        <Card className="p-6 mb-8 text-left">
          <h3 className="font-semibold mb-4 text-center">Szczegóły zamówienia</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Numer zamówienia:</span>
              <span className="font-medium" data-testid="text-order-id">
                #{order.id}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Produkt:</span>
              <span className="font-medium" data-testid="text-order-product">
                {order.product.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Data wysyłki:</span>
              <span className="font-medium" data-testid="text-order-shipping-date">
                {new Date(order.shippingDate).toLocaleDateString('pl-PL')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Kwota:</span>
              <span className="font-bold text-gold" data-testid="text-order-amount">
                {parseFloat(order.totalAmount).toFixed(2)} zł
              </span>
            </div>
          </div>
        </Card>
        
        {/* Action Buttons */}
        <div className="space-y-4">
          <Button 
            onClick={() => setLocation(`/orders/${order.customerId}`)}
            className="w-full bg-gold text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:bg-yellow-600 transition-all duration-300"
            data-testid="button-view-orders"
          >
            <i className="fas fa-list mr-2"></i>
            Zobacz swoje zamówienia
          </Button>
          
          <Button 
            onClick={() => setLocation('/')}
            variant="outline"
            className="w-full border-gray-200 bg-white text-dark-gray font-semibold py-4 px-6 rounded-xl shadow-sm hover:bg-gray-50 transition-all duration-300"
            data-testid="button-return-home"
          >
            <i className="fas fa-home mr-2"></i>
            Powrót do strony głównej
          </Button>
        </div>
        
        {/* Contact Info */}
        <Card className="mt-8 p-4 bg-gray-100">
          <p className="text-sm text-gray-600" data-testid="text-contact-info">
            <i className="fas fa-question-circle mr-1"></i>
            Masz pytania? Skontaktuj się z nami: 
            <a href="mailto:pomoc@wizzubi.pl" className="text-gold font-medium ml-1">
              pomoc@wizzubi.pl
            </a>
          </p>
        </Card>
      </div>
    </section>
  );
}
