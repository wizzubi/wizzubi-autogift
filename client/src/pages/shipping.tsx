import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Product } from "@shared/schema";
import { MOCK_PRODUCTS, getGiftPackagePrice } from "@/lib/products";

const shippingSchema = z.object({
  shippingDate: z.string().min(1, "Data wysyłki jest wymagana"),
  giftPackage: z.enum(['basic', 'premium', 'concierge']),
  message: z.string().max(200, "Maksymalnie 200 znaków").optional(),
});

type ShippingForm = z.infer<typeof shippingSchema>;

export default function Shipping() {
  const { productId } = useParams<{ productId: string }>();
  const [, setLocation] = useLocation();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Get minimum date (3 days from now)
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 3);
  const minDateString = minDate.toISOString().split('T')[0];

  const { data: products = MOCK_PRODUCTS } = useQuery({
    queryKey: ["/api/products"],
    queryFn: async () => {
      try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Failed to fetch');
        return await response.json();
      } catch (error) {
        return MOCK_PRODUCTS;
      }
    }
  });

  const form = useForm<ShippingForm>({
    resolver: zodResolver(shippingSchema),
    defaultValues: {
      shippingDate: "",
      giftPackage: "basic",
      message: "",
    },
  });

  useEffect(() => {
    if (products && productId) {
      const product = products.find((p: Product) => p.id === parseInt(productId));
      setSelectedProduct(product || null);
    }
  }, [products, productId]);

  const onSubmit = (data: ShippingForm) => {
    if (!selectedProduct) return;
    
    // Store shipping data in sessionStorage for the next step
    const shippingData = {
      ...data,
      product: selectedProduct,
    };
    sessionStorage.setItem('shippingData', JSON.stringify(shippingData));
    setLocation('/summary');
  };

  if (!selectedProduct) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4" data-testid="text-product-not-found">Produkt nie został znaleziony</p>
          <Button onClick={() => setLocation('/products')} data-testid="button-back-to-products">
            Powrót do produktów
          </Button>
        </div>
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
            onClick={() => setLocation('/products')}
            data-testid="button-back"
          >
            <i className="fas fa-arrow-left text-lg"></i>
          </Button>
          <h2 className="text-xl font-semibold" data-testid="text-page-title">Ustawienia wysyłki</h2>
          <div className="w-8"></div>
        </div>
        
        {/* Selected Product Summary */}
        <div className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3">
            <img 
              src={selectedProduct.image}
              alt={selectedProduct.name}
              className="w-16 h-16 object-cover rounded-lg"
              data-testid="img-selected-product"
            />
            <div>
              <h3 className="font-semibold" data-testid="text-selected-product-name">
                {selectedProduct.name}
              </h3>
              <p className="text-gold font-semibold" data-testid="text-selected-product-price">
                {parseFloat(selectedProduct.price).toFixed(2)} zł
              </p>
            </div>
          </div>
        </div>
        
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Date Picker */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <Label className="font-semibold mb-4 flex items-center">
              <i className="fas fa-calendar-alt text-gold mr-2"></i>
              Data wysyłki
            </Label>
            <Input 
              type="date"
              min={minDateString}
              {...form.register("shippingDate")}
              className="mt-2"
              data-testid="input-shipping-date"
            />
            <p className="text-sm text-gray-500 mt-2">
              Minimalna data wysyłki: 3 dni od dziś
            </p>
            {form.formState.errors.shippingDate && (
              <p className="text-red-500 text-sm mt-1" data-testid="error-shipping-date">
                {form.formState.errors.shippingDate.message}
              </p>
            )}
          </div>
          
          {/* Gift Package Options */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <Label className="font-semibold mb-4 flex items-center">
              <i className="fas fa-gift text-gold mr-2"></i>
              Pakiet prezentowy
            </Label>
            
            <RadioGroup 
              defaultValue="basic" 
              onValueChange={(value) => form.setValue("giftPackage", value as any)}
              className="space-y-3 mt-4"
              data-testid="radio-group-gift-package"
            >
              <div className="flex items-center space-x-2 p-3 border border-gray-200 rounded-lg">
                <RadioGroupItem value="basic" id="basic" />
                <Label htmlFor="basic" className="flex-1 cursor-pointer">
                  <div className="font-medium">Basic</div>
                  <div className="text-sm text-gray-600">Standardowe opakowanie prezentowe</div>
                </Label>
                <span className="font-semibold text-gray-700">Gratis</span>
              </div>
              
              <div className="flex items-center space-x-2 p-3 border border-gray-200 rounded-lg">
                <RadioGroupItem value="premium" id="premium" />
                <Label htmlFor="premium" className="flex-1 cursor-pointer">
                  <div className="font-medium">Premium</div>
                  <div className="text-sm text-gray-600">Eleganckie pudełko + karta z życzeniami</div>
                </Label>
                <span className="font-semibold text-gold">+29 zł</span>
              </div>
              
              <div className="flex items-center space-x-2 p-3 border border-gray-200 rounded-lg">
                <RadioGroupItem value="concierge" id="concierge" />
                <Label htmlFor="concierge" className="flex-1 cursor-pointer">
                  <div className="font-medium">Concierge</div>
                  <div className="text-sm text-gray-600">Luksusowe opakowanie + dedykowana obsługa</div>
                </Label>
                <span className="font-semibold text-gold">+99 zł</span>
              </div>
            </RadioGroup>
          </div>
          
          {/* Optional Message */}
          <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <Label className="font-semibold mb-4 flex items-center">
              <i className="fas fa-envelope text-gold mr-2"></i>
              Opcjonalna wiadomość
            </Label>
            <Textarea 
              {...form.register("message")}
              className="mt-2 resize-none"
              rows={4}
              placeholder="Napisz personalną wiadomość dla odbiorcy..."
              maxLength={200}
              data-testid="textarea-message"
            />
            <p className="text-sm text-gray-500 mt-2">Maksymalnie 200 znaków</p>
            {form.formState.errors.message && (
              <p className="text-red-500 text-sm mt-1" data-testid="error-message">
                {form.formState.errors.message.message}
              </p>
            )}
          </div>
          
          {/* Continue Button */}
          <Button 
            type="submit"
            className="w-full bg-gold text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:bg-yellow-600 transition-all duration-300"
            data-testid="button-proceed-to-summary"
          >
            <i className="fas fa-arrow-right mr-2"></i>
            Przejdź do podsumowania
          </Button>
        </form>
      </div>
    </section>
  );
}
