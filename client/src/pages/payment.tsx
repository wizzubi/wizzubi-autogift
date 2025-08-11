import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useStripe, useElements, PaymentElement } from '@stripe/react-stripe-js';
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const customerSchema = z.object({
  name: z.string().min(1, "Imię i nazwisko jest wymagane"),
  email: z.string().email("Nieprawidłowy adres email"),
  phone: z.string().min(1, "Telefon jest wymagany"),
  address: z.string().min(1, "Adres jest wymagany"),
  city: z.string().min(1, "Miasto jest wymagane"),
  postalCode: z.string().min(1, "Kod pocztowy jest wymagany"),
});

type CustomerForm = z.infer<typeof customerSchema>;

interface OrderData {
  shippingDate: string;
  giftPackage: string;
  message?: string;
  total: string;
  product: {
    id: number;
    name: string;
    price: string;
  };
}

export default function Payment() {
  const [, setLocation] = useLocation();
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [clientSecret, setClientSecret] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();

  const form = useForm<CustomerForm>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      postalCode: "",
    },
  });

  useEffect(() => {
    const data = sessionStorage.getItem('orderData');
    if (data) {
      const parsed = JSON.parse(data);
      setOrderData(parsed);
      
      // Create payment intent
      createPaymentIntent(parseFloat(parsed.total));
    } else {
      setLocation('/products');
    }
  }, [setLocation]);

  const createPaymentIntent = async (amount: number) => {
    try {
      const response = await apiRequest("POST", "/api/create-payment-intent", { amount });
      const data = await response.json();
      setClientSecret(data.clientSecret);
    } catch (error) {
      toast({
        title: "Błąd",
        description: "Nie udało się zainicjować płatności",
        variant: "destructive",
      });
    }
  };

  const createOrderMutation = useMutation({
    mutationFn: async (data: { customer: CustomerForm; order: any }) => {
      const response = await apiRequest("POST", "/api/orders", data);
      return response.json();
    },
    onSuccess: (order) => {
      setLocation(`/confirmation/${order.id}`);
    },
    onError: (error) => {
      toast({
        title: "Błąd",
        description: "Nie udało się utworzyć zamówienia",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = async (customerData: CustomerForm) => {
    if (!stripe || !elements || !orderData) return;

    setIsProcessing(true);

    try {
      // If using mock Stripe, create order directly
      if (clientSecret.includes('mock')) {
        createOrderMutation.mutate({
          customer: customerData,
          order: {
            productId: orderData.product.id,
            shippingDate: orderData.shippingDate,
            giftPackage: orderData.giftPackage,
            message: orderData.message || '',
            totalAmount: orderData.total,
            paymentIntentId: clientSecret,
          },
        });
        return;
      }

      // Real Stripe payment
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin,
        },
        redirect: 'if_required',
      });

      if (error) {
        toast({
          title: "Płatność nieudana",
          description: error.message,
          variant: "destructive",
        });
      } else {
        // Payment successful, create order
        createOrderMutation.mutate({
          customer: customerData,
          order: {
            productId: orderData.product.id,
            shippingDate: orderData.shippingDate,
            giftPackage: orderData.giftPackage,
            message: orderData.message || '',
            totalAmount: orderData.total,
            paymentIntentId: clientSecret,
          },
        });
      }
    } catch (error) {
      toast({
        title: "Błąd",
        description: "Wystąpił nieoczekiwany błąd",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!orderData) {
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
            onClick={() => setLocation('/summary')}
            data-testid="button-back"
          >
            <i className="fas fa-arrow-left text-lg"></i>
          </Button>
          <h2 className="text-xl font-semibold" data-testid="text-page-title">Płatność</h2>
          <div className="w-8"></div>
        </div>
        
        {/* Order Summary Mini */}
        <div className="bg-white rounded-xl p-4 mb-6 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <span className="font-medium" data-testid="text-order-summary">
              {orderData.product.name} + {orderData.giftPackage}
            </span>
            <span className="font-bold text-gold" data-testid="text-order-total">
              {orderData.total} zł
            </span>
          </div>
          <p className="text-sm text-gray-600" data-testid="text-shipping-info">
            Wysyłka: {new Date(orderData.shippingDate).toLocaleDateString('pl-PL')}
          </p>
        </div>
        
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Customer Data Form */}
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center">
              <i className="fas fa-user text-gold mr-2"></i>
              Dane kontaktowe
            </h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Imię i nazwisko</Label>
                <Input 
                  id="name"
                  {...form.register("name")}
                  className="mt-1"
                  data-testid="input-name"
                />
                {form.formState.errors.name && (
                  <p className="text-red-500 text-sm mt-1" data-testid="error-name">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>
              
              <div>
                <Label htmlFor="email">Email</Label>
                <Input 
                  id="email"
                  type="email"
                  {...form.register("email")}
                  className="mt-1"
                  data-testid="input-email"
                />
                {form.formState.errors.email && (
                  <p className="text-red-500 text-sm mt-1" data-testid="error-email">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>
              
              <div>
                <Label htmlFor="phone">Telefon</Label>
                <Input 
                  id="phone"
                  type="tel"
                  {...form.register("phone")}
                  className="mt-1"
                  data-testid="input-phone"
                />
                {form.formState.errors.phone && (
                  <p className="text-red-500 text-sm mt-1" data-testid="error-phone">
                    {form.formState.errors.phone.message}
                  </p>
                )}
              </div>
            </div>
          </Card>
          
          {/* Delivery Address */}
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center">
              <i className="fas fa-map-marker-alt text-gold mr-2"></i>
              Adres dostawy
            </h3>
            
            <div className="space-y-4">
              <div>
                <Label htmlFor="address">Ulica i numer</Label>
                <Input 
                  id="address"
                  {...form.register("address")}
                  className="mt-1"
                  data-testid="input-address"
                />
                {form.formState.errors.address && (
                  <p className="text-red-500 text-sm mt-1" data-testid="error-address">
                    {form.formState.errors.address.message}
                  </p>
                )}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="postalCode">Kod pocztowy</Label>
                  <Input 
                    id="postalCode"
                    {...form.register("postalCode")}
                    className="mt-1"
                    data-testid="input-postal-code"
                  />
                  {form.formState.errors.postalCode && (
                    <p className="text-red-500 text-sm mt-1" data-testid="error-postal-code">
                      {form.formState.errors.postalCode.message}
                    </p>
                  )}
                </div>
                <div>
                  <Label htmlFor="city">Miasto</Label>
                  <Input 
                    id="city"
                    {...form.register("city")}
                    className="mt-1"
                    data-testid="input-city"
                  />
                  {form.formState.errors.city && (
                    <p className="text-red-500 text-sm mt-1" data-testid="error-city">
                      {form.formState.errors.city.message}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Card>
          
          {/* Payment Method */}
          <Card className="p-6">
            <h3 className="font-semibold mb-4 flex items-center">
              <i className="fas fa-credit-card text-gold mr-2"></i>
              Metoda płatności
            </h3>
            
            {clientSecret && !clientSecret.includes('mock') ? (
              <PaymentElement />
            ) : (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <i className="fab fa-stripe text-3xl text-blue-600 mb-2"></i>
                <p className="text-gray-600 font-medium">Stripe Payment Integration</p>
                <p className="text-sm text-gray-500">(Tryb demonstracyjny)</p>
              </div>
            )}
          </Card>
          
          {/* Pay Button */}
          <Button 
            type="submit"
            disabled={!stripe || isProcessing || createOrderMutation.isPending}
            className="w-full bg-gold text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:bg-yellow-600 transition-all duration-300 disabled:opacity-50"
            data-testid="button-pay"
          >
            <i className="fas fa-lock mr-2"></i>
            {isProcessing || createOrderMutation.isPending 
              ? "Przetwarzanie..." 
              : `Zapłać bezpiecznie - ${orderData.total} zł`
            }
          </Button>
          
          {/* Security Info */}
          <div className="flex items-center justify-center mt-4 text-sm text-gray-500">
            <i className="fas fa-shield-alt mr-1"></i>
            Płatność zabezpieczona SSL
          </div>
        </form>
      </div>
    </section>
  );
}
