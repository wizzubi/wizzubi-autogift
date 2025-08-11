import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

export default function Home() {
  const [, setLocation] = useLocation();

  return (
    <main className="min-h-screen">
      <section className="relative min-h-screen flex flex-col justify-center items-center px-4 py-8 bg-gradient-to-b from-warm-white to-gray-50">
        <div className="max-w-sm mx-auto text-center space-y-6 animate-fade-in">
          {/* Main Logo */}
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 bg-gold rounded-2xl flex items-center justify-center shadow-lg">
              <span className="text-white font-bold text-3xl">W</span>
            </div>
          </div>
          
          {/* Main Heading */}
          <h1 className="text-3xl font-bold text-dark-gray leading-tight" data-testid="text-main-heading">
            Wizzubi <span className="text-gold">AutoGift</span>
          </h1>
          
          {/* Slogan */}
          <p className="text-xl font-medium text-gray-600 leading-relaxed" data-testid="text-slogan">
            Prezenty, o których nie musisz pamiętać
          </p>
          
          {/* Hero Image */}
          <div className="relative my-8">
            <img 
              src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
              alt="Kolekcja biżuterii na aksamitnym tle"
              className="rounded-2xl shadow-2xl w-full h-64 object-cover"
              data-testid="img-hero"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl"></div>
          </div>
          
          {/* Service Description */}
          <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
            <p className="text-gray-700 leading-relaxed" data-testid="text-service-description">
              Zaplanuj automatyczne wysyłki biżuterii na specjalne daty. 
              Wybierz produkt, ustaw datę dostawy i zapłać - resztą zajmiemy się my.
            </p>
          </div>
          
          {/* CTA Button */}
          <Button 
            onClick={() => setLocation('/products')}
            className="w-full bg-gold text-white font-semibold py-4 px-6 rounded-xl shadow-lg hover:bg-yellow-600 transition-all duration-300 animate-pulse-gold"
            data-testid="button-plan-shipment"
          >
            <i className="fas fa-calendar-plus mr-2"></i>
            Zaplanuj wysyłkę
          </Button>
          
          {/* Menu Links */}
          <div className="flex justify-center space-x-8 pt-4">
            <button className="text-gray-600 font-medium hover:text-gold transition-colors" data-testid="button-how-it-works">
              Jak to działa
            </button>
            <button 
              onClick={() => setLocation('/admin')}
              className="text-gray-600 font-medium hover:text-gold transition-colors"
              data-testid="button-customer-panel"
            >
              Panel klienta
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
