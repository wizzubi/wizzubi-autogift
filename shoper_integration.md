# Integracja z Shoper.pl API

Ten dokument opisuje jak zintegrować Wizzubi AutoGift z platformą Shoper.pl, która jest jedną z najpopularniejszych platform e-commerce w Polsce.

## 🛠 Przegląd integracji

Integracja z Shoper API pozwala na:
- **Synchronizację produktów** - automatyczne pobieranie katalogu biżuterii z Shoper
- **Zarządzanie zapasami** - sprawdzanie dostępności produktów w czasie rzeczywistym  
- **Przekazywanie zamówień** - automatyczne tworzenie zamówień w systemie Shoper
- **Integracja płatności** - wykorzystanie bramek płatniczych Shoper
- **Faktury i wysyłki** - automatyczne generowanie dokumentów
- **Raportowanie** - ujednolicone raporty sprzedaży

## 🔑 Konfiguracja API Shoper

### 1. Uzyskanie dostępu do API

1. Zaloguj się do panelu administracyjnego Shoper
2. Przejdź do **Aplikacje** → **REST API**  
3. Aktywuj API i wygeneruj dane dostępowe
4. Ustaw odpowiednie uprawnienia:
   - `products.read` - odczyt produktów i kategorii
   - `orders.write` - tworzenie nowych zamówień
   - `orders.read` - odczyt statusów zamówień
   - `customers.write` - tworzenie kont klientów
   - `stock.read` - sprawdzanie stanów magazynowych
   - `payments.read` - sprawdzanie statusów płatności

### 2. Zmienne środowiskowe

Dodaj do pliku `.env`:

```env
# Shoper API Configuration
SHOPER_API_URL="https://twojsklep.myshoper.pl/webapi/rest"
SHOPER_API_USERNAME="api_username"  
SHOPER_API_PASSWORD="api_password"
SHOPER_SHOP_URL="https://twojsklep.myshoper.pl"
SHOPER_CLIENT_ID="client_id_from_shoper"
SHOPER_CLIENT_SECRET="client_secret_from_shoper"
```

## 📋 Implementacja integracji

### 3. Serwis Shoper API

Stwórz plik `server/services/shoper.ts`:

```typescript
interface ShoperProduct {
  product_id: number;
  name: string;
  description: string;
  price: string;
  stock: number;
  category_id: number;
  images: string[];
}

interface ShoperOrder {
  order_id?: number;
  customer_id: number;
  products: Array<{
    product_id: number;
    quantity: number;
    price: string;
  }>;
  delivery_address: {
    firstname: string;
    lastname: string;
    street: string;
    postcode: string;
    city: string;
    phone: string;
    email: string;
  };
  status: string;
}

export class ShoperService {
  private baseUrl: string;
  private auth: string;
  
  constructor() {
    this.baseUrl = process.env.SHOPER_API_URL || '';
    this.auth = Buffer.from(
      `${process.env.SHOPER_API_USERNAME}:${process.env.SHOPER_API_PASSWORD}`
    ).toString('base64');
  }

  private async request(endpoint: string, method = 'GET', data?: any) {
    const response = await fetch(`${this.baseUrl}/${endpoint}`, {
      method,
      headers: {
        'Authorization': `Basic ${this.auth}`,
        'Content-Type': 'application/json',
      },
      body: data ? JSON.stringify(data) : undefined,
    });
    
    if (!response.ok) {
      throw new Error(`Shoper API error: ${response.statusText}`);
    }
    
    return response.json();
  }

  async getProducts(): Promise<ShoperProduct[]> {
    return this.request('products');
  }

  async getProduct(id: number): Promise<ShoperProduct> {
    return this.request(`products/${id}`);
  }

  async createOrder(orderData: ShoperOrder): Promise<ShoperOrder> {
    return this.request('orders', 'POST', orderData);
  }

  async getOrderStatus(orderId: number): Promise<string> {
    const order = await this.request(`orders/${orderId}`);
    return order.status;
  }
}
```

### 4. Modyfikacja storage.ts

Rozszerz interfejs `IStorage` o metody Shoper:

```typescript
export interface IStorage {
  // ... istniejące metody ...
  
  // Shoper integration methods
  syncProductsFromShoper(): Promise<void>;
  createShoperOrder(order: Order, customer: Customer): Promise<string>;
  updateOrderFromShoper(orderId: string, shoperOrderId: string, status: string): Promise<void>;
}
```

### 5. Implementacja w routes.ts

Dodaj endpoint do synchronizacji:

```typescript
// Sync products from Shoper
app.post("/api/admin/sync-shoper", async (req, res) => {
  try {
    await storage.syncProductsFromShoper();
    res.json({ message: "Products synchronized successfully" });
  } catch (error: any) {
    res.status(500).json({ message: "Sync failed: " + error.message });
  }
});

// Create order in Shoper after successful payment
app.post("/api/orders", async (req, res) => {
  try {
    // ... istniejący kod tworzenia zamówienia ...
    
    // Po utworzeniu zamówienia, przekaż je do Shoper
    if (process.env.SHOPER_API_URL) {
      try {
        const shoperOrderId = await storage.createShoperOrder(order, customer);
        await storage.updateOrderFromShoper(order.id, shoperOrderId, 'processing');
      } catch (shoperError) {
        console.error('Failed to create Shoper order:', shoperError);
        // Zamówienie zostaje w systemie, ale bez integracji Shoper
      }
    }
    
    res.json(orderWithRelations);
  } catch (error: any) {
    res.status(500).json({ message: "Error creating order: " + error.message });
  }
});
```

## 🔄 Proces integracji

### 1. Synchronizacja produktów

```bash
# Ręczna synchronizacja przez API
curl -X POST http://localhost:5000/api/admin/sync-shoper
```

### 2. Automatyczna synchronizacja

Dodaj do `server/services/cron.ts`:

```typescript
// Daily product sync at 2:00 AM
cron.schedule('0 2 * * *', async () => {
  if (process.env.SHOPER_API_URL) {
    try {
      await storage.syncProductsFromShoper();
      console.log('Shoper products synchronized');
    } catch (error) {
      console.error('Shoper sync failed:', error);
    }
  }
});
```

### 3. Workflow zamówienia z Shoper

1. **Klient składa zamówienie** w Wizzubi AutoGift
2. **Płatność** jest przetwarzana przez Stripe  
3. **Zamówienie** jest automatycznie przekazywane do Shoper
4. **Faktura** jest generowana w systemie Shoper
5. **Status wysyłki** jest synchronizowany między systemami
6. **Email** z potwierdzeniem zawiera dane z obu systemów

## 🎯 Korzyści integracji

### Dla sprzedawcy:
- **Centralne zarządzanie** - wszystkie zamówienia w jednym miejscu
- **Automatyzacja** - brak ręcznego wprowadzania danych
- **Spójność** - jednolite stany magazynowe
- **Raportowanie** - pełny obraz sprzedaży

### Dla klienta:
- **Profesjonalne faktury** - standardowe dokumenty z Shoper
- **Śledzenie przesyłek** - integracja z firmami kurierskimi
- **Historia zakupów** - dostęp przez panel Shoper
- **Zwroty i reklamacje** - obsługa przez istniejące procesy

## ⚠️ Uwagi implementacyjne

1. **Mapowanie produktów** - produkty w Wizzubi muszą mieć odpowiedniki w Shoper
2. **Kategorie** - struktura kategorii powinna być zsynchronizowana
3. **Ceny** - Shoper jest źródłem prawdy dla cen i promocji
4. **Zapasy** - sprawdzanie dostępności przed potwierdzeniem zamówienia
5. **Błędy** - graceful handling w przypadku niedostępności API Shoper

## 🔧 Testowanie integracji

1. **Środowisko testowe Shoper** - użyj danych demo do testów
2. **Webhook'i** - skonfiguruj powiadomienia o zmianach statusów
3. **Monitoring** - loguj wszystkie wywołania API
4. **Fallback** - aplikacja musi działać bez Shoper w trybie awaryjnym
