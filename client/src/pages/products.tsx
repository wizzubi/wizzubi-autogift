import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ProductCard from "@/components/product-card";
import { Product } from "@shared/schema";
import { MOCK_PRODUCTS } from "@/lib/products";

export default function Products() {
  const [, setLocation] = useLocation();
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  // Use mock data if API fails
  const { data: products = MOCK_PRODUCTS, isLoading } = useQuery({
    queryKey: ["/api/products"],
    queryFn: async () => {
      try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Failed to fetch');
        return await response.json();
      } catch (error) {
        console.log('Using mock data for products');
        return MOCK_PRODUCTS;
      }
    }
  });

  const filteredProducts = products.filter((product: Product) => 
    categoryFilter === "all" || product.category === categoryFilter
  );

  const handleProductSelect = (product: Product) => {
    setLocation(`/shipping/${product.id}`);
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
          <h2 className="text-xl font-semibold" data-testid="text-page-title">Wybierz produkt</h2>
          <div className="w-8"></div>
        </div>
        
        {/* Category Filter */}
        <div className="mb-6">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full bg-white border border-gray-200 rounded-lg" data-testid="select-category">
              <SelectValue placeholder="Wszystkie kategorie" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Wszystkie kategorie</SelectItem>
              <SelectItem value="naszyjniki">Naszyjniki</SelectItem>
              <SelectItem value="bransoletki">Bransoletki</SelectItem>
              <SelectItem value="pierścionki">Pierścionki</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {/* Product Grid */}
        <div className="space-y-4" data-testid="products-grid">
          {filteredProducts.map((product: Product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onSelect={handleProductSelect}
            />
          ))}
        </div>
        
        {filteredProducts.length === 0 && (
          <div className="text-center py-8" data-testid="no-products-message">
            <p className="text-gray-600">Brak produktów w wybranej kategorii</p>
          </div>
        )}
      </div>
    </section>
  );
}
