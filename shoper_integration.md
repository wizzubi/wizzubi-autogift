# Integracja z Shoper API

Ten dokument opisuje jak zintegrować Wizzubi AutoGift z platformą Shoper zamiast korzystać z wbudowanego systemu zarządzania produktami i zamówieniami.

## 🛠 Przegląd integracji

Integracja z Shoper API pozwala na:
- Automatyczne pobieranie produktów z sklepu Shoper
- Synchronizację stanów magazynowych
- Przekazywanie zamówień do systemu Shoper
- Automatyczne tworzenie faktur i dokumentów wysyłki

## 🔑 Konfiguracja API Shoper

### 1. Uzyskanie dostępu do API

1. Zaloguj się do panelu administracyjnego Shoper
2. Przejdź do **Ustawienia** → **API**
3. Wygeneruj nowy klucz API z odpowiednimi uprawnieniami:
   - `products.read` - odczyt produktów
   - `orders.write` - tworzenie zamówień
   - `orders.read` - odczyt zamówień
   - `customers.write` - tworzenie klientów
   - `stock.read` - sprawdzanie stanów magazynowych

### 2. Zmienne środowiskowe

Dodaj do pliku `.env`:

```env
# Shoper API
SHOPER_API_URL="https://twojsklep.shoparena.pl/webapi/rest"
SHOPER_API_USERNAME="api_username"
SHOPER_API_PASSWORD="api_password"
SHOPER_SHOP_URL="https://twojsklep.shoparena.pl"
