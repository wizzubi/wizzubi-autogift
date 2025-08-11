import { Button } from "@/components/ui/button";
import { useState } from "react";
import { useLocation } from "wouter";

export default function MobileNav() {
  const [location, setLocation] = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm z-50 border-b border-gray-100">
      <div className="max-w-sm mx-auto px-4 py-3 flex items-center justify-between">
        <button 
          onClick={() => setLocation('/')}
          className="flex items-center space-x-2"
          data-testid="logo-home-link"
        >
          <div className="w-8 h-8 bg-gold rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">W</span>
          </div>
          <span className="font-semibold text-lg text-dark-gray">Wizzubi</span>
        </button>
        
        <Button 
          variant="ghost" 
          size="sm"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          data-testid="menu-toggle"
        >
          <i className="fas fa-bars text-lg"></i>
        </Button>
      </div>
      
      {isMenuOpen && (
        <div className="absolute top-full left-0 right-0 bg-white border-b border-gray-200 shadow-lg">
          <div className="max-w-sm mx-auto px-4 py-4 space-y-3">
            <button 
              className="block w-full text-left py-2 text-gray-600 hover:text-gold transition-colors"
              onClick={() => {
                setLocation('/');
                setIsMenuOpen(false);
              }}
              data-testid="menu-home"
            >
              Strona główna
            </button>
            <button 
              className="block w-full text-left py-2 text-gray-600 hover:text-gold transition-colors"
              onClick={() => {
                setLocation('/admin');
                setIsMenuOpen(false);
              }}
              data-testid="menu-admin"
            >
              Panel administratora
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
