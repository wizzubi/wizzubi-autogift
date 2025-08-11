# Wizzubi AutoGift

Profesjonalna platforma do automatycznego planowania wysyłek biżuterii na specjalne okazje. System pozwala klientom zaplanować automatyczne dostawy prezentów z biżuterii na wybrane daty (np. Walentynki, Dzień Kobiet, rocznice).

## 🚀 Funkcjonalności

- **Katalog produktów** - 3 produkty biżuteryjne (Naszyjnik Stella, Bransoletka Luna, Pierścionek Nova)
- **Planowanie wysyłek** - Wybór daty dostawy (minimum 3 dni do przodu)
- **Pakiety prezentowe** - Basic (gratis), Premium (+29 zł), Concierge (+99 zł)
- **Płatności Stripe** - Bezpieczne płatności online
- **Powiadomienia email** - Potwierdzenie zamówienia, przypomnienie 7 dni przed wysyłką, potwierdzenie wysyłki
- **Panel administracyjny** - Zarządzanie zamówieniami, eksport CSV
- **Automatyzacja** - Codzienne zadania cron do przetwarzania wysyłek
- **Responsive design** - Mobilny interfejs użytkownika 9:16

## 🛠 Stack technologiczny

### Frontend
- React 18 z TypeScript
- Wouter (routing)
- Tailwind CSS (stylowanie)
- React Hook Form (formularze)
- TanStack Query (zarządzanie stanem)
- Stripe Elements (płatności)
- shadcn/ui (komponenty UI)

### Backend
- Node.js + Express.js
- PostgreSQL (produkcja) / SQLite (demo)
- Drizzle ORM
- Stripe API (płatności)
- SendGrid API (email)
- node-cron (zadania cykliczne)

## 📋 Wymagania

- Node.js 18+
- PostgreSQL (lub SQLite do testów)
- Klucze API Stripe (opcjonalnie)
- Klucz API SendGrid (opcjonalnie)

## 🚀 Instalacja i uruchomienie

1. **Sklonuj repozytorium**
```bash
git clone <repository-url>
cd wizzubi-autogift
