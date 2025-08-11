import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export default function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <Card className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <img 
        src={product.image}
        alt={product.name}
        className="w-full h-48 object-cover"
        data-testid={`img-product-${product.id}`}
      />
      <div className="p-4">
        <h3 className="font-semibold text-lg mb-2" data-testid={`text-product-name-${product.id}`}>
          {product.name}
        </h3>
        <p className="text-gray-600 text-sm mb-3" data-testid={`text-product-description-${product.id}`}>
          {product.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-2xl font-bold text-gold" data-testid={`text-product-price-${product.id}`}>
            {parseFloat(product.price).toFixed(2)} zł
          </span>
          <Button 
            onClick={() => onSelect(product)}
            className="bg-gold text-white hover:bg-yellow-600 transition-colors"
            data-testid={`button-select-product-${product.id}`}
          >
            Wybierz
          </Button>
        </div>
      </div>
    </Card>
  );
}
