import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function Home() {
  const [, setLocation] = useLocation();
  const [showHowItWorks, setShowHowItWorks] = useState(false);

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
            <button 
              onClick={() => setShowHowItWorks(true)}
              className="text-gray-600 font-medium hover:text-gold transition-colors" 
              data-testid="button-how-it-works"
            >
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

      {/* How It Works Modal */}
      <Dialog open={showHowItWorks} onOpenChange={setShowHowItWorks}>
        <DialogContent className="max-w-md mx-auto max-h-[85vh] overflow-hidden flex flex-col p-4 sm:p-6">
          <DialogHeader className="flex-shrink-0 pb-2">
            <DialogTitle className="text-lg sm:text-xl font-bold text-center text-gold">
              Jak działa Wizzubi AutoGift?
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4 sm:space-y-6 py-2 overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-gold/20">
            {/* Step 1 */}
            <div className="flex items-start space-x-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gold text-white rounded-full flex items-center justify-center font-bold text-xs sm:text-sm flex-shrink-0">
                1
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1 text-sm sm:text-base">Wybierz biżuterię</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Przeglądaj naszą kolekcję naszyjników, bransoletek i pierścionków. 
                  Każdy produkt jest starannie dobrany do automatycznych prezentów.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex items-start space-x-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gold text-white rounded-full flex items-center justify-center font-bold text-xs sm:text-sm flex-shrink-0">
                2
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1 text-sm sm:text-base">Ustaw datę dostawy</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Wybierz dokładną datę, kiedy prezent ma dotrzeć do odbiorcy. 
                  Minimalne wyprzedzenie to 3 dni robocze.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex items-start space-x-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gold text-white rounded-full flex items-center justify-center font-bold text-xs sm:text-sm flex-shrink-0">
                3
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1 text-sm sm:text-base">Wybierz pakiet prezentowy</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Pakiet Basic (bezpłatny), Premium (+29 zł) lub Concierge (+99 zł) 
                  z różnymi opcjami opakowania i dostawy.
                </p>
              </div>
            </div>

            {/* Step 4 */}
            <div className="flex items-start space-x-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gold text-white rounded-full flex items-center justify-center font-bold text-xs sm:text-sm flex-shrink-0">
                4
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1 text-sm sm:text-base">Zapłać bezpiecznie</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Płatność kartą przez bezpieczny system Stripe. 
                  Otrzymasz potwierdzenie zamówienia na email.
                </p>
              </div>
            </div>

            {/* Step 5 */}
            <div className="flex items-start space-x-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 bg-gold text-white rounded-full flex items-center justify-center font-bold text-xs sm:text-sm flex-shrink-0">
                5
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1 text-sm sm:text-base">Automatyczna dostawa</h3>
                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                  Wyślemy przypomnienie 7 dni przed datą dostawy. 
                  Prezent zostanie dostarczony punktualnie w wybranym dniu.
                </p>
              </div>
            </div>

            <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 sm:p-4 mt-4 sm:mt-6">
              <div className="flex items-center space-x-2 mb-2">
                <i className="fas fa-magic text-gold text-sm"></i>
                <span className="font-semibold text-gold text-sm sm:text-base">Magia automatyzacji</span>
              </div>
              <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                Po złożeniu zamówienia wszystko dzieje się automatycznie. 
                Nie musisz pamiętać o ważnych datach - my zadbamy o prezenty za Ciebie!
              </p>
            </div>

            <Button 
              onClick={() => {
                setShowHowItWorks(false);
                setLocation('/products');
              }}
              className="w-full bg-gold hover:bg-gold/90 text-white font-semibold py-3 rounded-lg mt-4 flex-shrink-0 text-sm sm:text-base"
            >
              <i className="fas fa-arrow-right mr-2"></i>
              Zacznij teraz
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
