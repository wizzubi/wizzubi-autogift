import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { getGiftPackagePrice, getGiftPackageLabel } from "@/lib/products";

interface ShippingData {
  shippingDate: string;
  giftPackage: string;
  message?: string;
  product: {
    id: number;
    name: string;
    description: string;
    price: string;
    image: string;
  };
}

export default function Summary() {
  const [, setLocation] = useLocation();
  const [shippingData, setShippingData] = useState<ShippingData | null>(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const data = sessionStorage.getItem('shippingData');
    if (data) {
      const parsed = JSON.parse(data);
      setShippingData(parsed);
      
      const productPrice = parseFloat(parsed.product.price);
      const packagePrice = getGiftPackagePrice(parsed.giftPackage);
      setTotal(productPrice + packagePrice);
    } else {
      setLocation('/products');
    }
  }, [setLocation]);

  const handleProceedToPayment = () => {
    if (!shippingData) return;
    
    const orderData = {
      ...shippingData,
      total: total.toFixed(2),
    };
    sessionStorage.setItem('orderData', JSON.stringify(orderData));
    setLocation('/payment');
  };

  if (!shippingData) {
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
            onClick={() => setLocation(`/shipping/${shippingData.product.id}`)}
            data-testid="button-back"
          >
            <i className="fas fa-arrow-left text-lg"></i>
          </Button>
          <h2 className="text-xl font-semibold" data-testid="text-page-title">Podsumowanie zamówienia</h2>
          <div className="w-8"></div>
        </div>
        
        {/* Product Details */}
        <div className="bg-white rounded-xl p-6 mb-6 shadow-sm border border-gray-100">
          <div className="flex items-start space-x-4 mb-4">
            <img 
              src={shippingData.product.image}
              alt={shippingData.product.name}
              className="w-20 h-20 object-cover rounded-lg"
              data-testid="img-product"
            />
            <div className="flex-1">
              <h3 className="font-semibold text-lg" data-testid="text-product-name">
                {shippingData.product.name}
              </h3>
              <p className="text-gray-600 text-sm mb-2" data-testid="text-product-description">
                {shippingData.product.description.slice(0, 50)}...
              </p>
              <p className="text-gold font-semibold text-lg" data-testid="text-product-price">
                {parseFloat(shippingData.product.price).toFixed(2)} zł
              </p>
            </div>
          </div>
          
          {/* Order Details */}
          <div className="border-t border-gray-100 pt-4 space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Data wysyłki:</span>
              <span className="font-medium" data-testid="text-shipping-date">
                {new Date(shippingData.shippingDate).toLocaleDateString('pl-PL')}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Pakiet prezentowy:</span>
              <span className="font-medium" data-testid="text-gift-package">
                {getGiftPackageLabel(shippingData.giftPackage)} 
                {getGiftPackagePrice(shippingData.giftPackage) > 0 && 
                  ` (+${getGiftPackagePrice(shippingData.giftPackage)} zł)`
                }
              </span>
            </div>
            {shippingData.message && (
              <div className="flex justify-between">
                <span className="text-gray-600">Wiadomość:</span>
                <span className="font-medium text-sm max-w-48 text-right" data-testid="text-message">
                  {shippingData.message}
                </span>
              </div>
            )}
          </div>
        </div>
        
        {/* Price Breakdown */}
        <div className="bg-white rounded-xl p-6 mb-8 shadow-sm border border-gray-100">
          <h3 className="font-semibold mb-4">Szczegóły płatności</h3>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-gray-600">Produkt:</span>
              <span className="font-medium" data-testid="text-product-cost">
                {parseFloat(shippingData.product.price).toFixed(2)} zł
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Pakiet {getGiftPackageLabel(shippingData.giftPackage)}:</span>
              <span className="font-medium" data-testid="text-package-cost">
                {getGiftPackagePrice(shippingData.giftPackage) > 0 
                  ? `${getGiftPackagePrice(shippingData.giftPackage).toFixed(2)} zł`
                  : 'Gratis'
                }
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Dostawa:</span>
              <span className="font-medium text-green-600" data-testid="text-delivery-cost">Gratis</span>
            </div>
            <div className="border-t border-gray-200 pt-3 flex justify-between">
              <span className="font-semibold text-lg">Razem:</span>
              <span className="font-bold text-xl text-gold" data-testid="text-total-amount">
                {total.toFixed(2)} zł
              </span>
            </div>
          </div>
        </div>
        
        {/* Payment Button */}
        <Button 
          onClick={handleProceedToPayment}
          className="w-full bg-gold text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:bg-yellow-600 transition-all duration-300"
          data-testid="button-proceed-to-payment"
        >
          <i className="fas fa-credit-card mr-2"></i>
          Przejdź do płatności
        </Button>
      </div>
    </section>
  );
}
