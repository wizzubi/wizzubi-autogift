export const MOCK_PRODUCTS = [
  {
    id: 1,
    name: "Naszyjnik Stella",
    description: "Subtelny naszyjnik ze stali chirurgicznej w kolorze złotym, idealny na co dzień i na wyjątkowe okazje.",
    price: "149.00",
    image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "naszyjniki",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Bransoletka Luna",
    description: "Minimalistyczna bransoletka ze stali chirurgicznej w kolorze srebrnym, odporna na zarysowania.",
    price: "99.00",
    image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "bransoletki",
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    name: "Pierścionek Nova",
    description: "Elegancki pierścionek w kolorze różowego złota, regulowany rozmiar, doskonały na prezent.",
    price: "129.00",
    image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
    category: "pierścionki",
    createdAt: new Date().toISOString(),
  }
];

export function getGiftPackagePrice(packageType: string): number {
  switch (packageType) {
    case 'premium':
      return 29;
    case 'concierge':
      return 99;
    default:
      return 0;
  }
}

export function getGiftPackageLabel(packageType: string): string {
  switch (packageType) {
    case 'basic':
      return 'Basic';
    case 'premium':
      return 'Premium';
    case 'concierge':
      return 'Concierge';
    default:
      return packageType;
  }
}
