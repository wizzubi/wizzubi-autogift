# Wizzubi AutoGift

## Overview

Wizzubi AutoGift is a professional e-commerce platform for automated jewelry gift shipments. The system allows customers to schedule automatic delivery of jewelry gifts for special occasions (Valentine's Day, anniversaries, etc.). Customers select products, set delivery dates, choose gift packages, and pay online. The platform handles automated order processing, email notifications, and shipment scheduling through cron jobs.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent design
- **Forms**: React Hook Form with Zod validation for robust form handling
- **State Management**: TanStack Query for server state management and caching
- **Design Pattern**: Mobile-first responsive design optimized for 9:16 aspect ratio
- **UI Components**: Radix UI primitives wrapped with shadcn/ui for accessibility

### Backend Architecture
- **Runtime**: Node.js with Express.js for RESTful API endpoints
- **Database**: PostgreSQL for production with SQLite fallback for development/demo
- **ORM**: Drizzle ORM for type-safe database operations and migrations
- **Data Storage**: Abstracted storage layer with interface-based design for flexibility
- **Session Management**: Express sessions with PostgreSQL store
- **Error Handling**: Centralized error handling middleware with structured responses

### Core Business Logic
- **Product Management**: Static jewelry catalog with 3 products (necklace, bracelet, ring)
- **Order Processing**: Multi-step workflow from product selection to payment confirmation
- **Scheduling**: Date validation ensuring minimum 3-day advance notice for shipments
- **Gift Packages**: Tiered packaging options (Basic free, Premium +29 PLN, Concierge +99 PLN)
- **Automation**: Daily cron jobs for shipment processing and email reminders

### Data Architecture
- **Products Table**: Jewelry catalog with pricing and categorization
- **Customers Table**: User information with contact and shipping details
- **Orders Table**: Order management with status tracking and email flags
- **Relations**: Normalized schema with foreign key relationships

### Authentication & Security
- **Payment Security**: Stripe integration for PCI-compliant payment processing
- **Session Management**: Secure session handling with HTTP-only cookies
- **Input Validation**: Zod schemas for comprehensive data validation
- **Error Boundaries**: React error boundaries for graceful failure handling

## External Dependencies

### Payment Processing
- **Stripe API**: Credit card processing with Stripe Elements integration
- **Webhook Support**: Payment intent confirmation and status updates
- **Mock Mode**: Fallback for development without API keys

### Email Communications
- **SendGrid API**: Transactional email delivery service
- **Email Types**: Order confirmation, 7-day reminders, shipment notifications, admin alerts
- **Template System**: HTML email templates with dynamic content
- **Mock Mode**: Console logging when API key unavailable

### Database Services
- **Neon Database**: PostgreSQL hosting with connection pooling
- **Migration System**: Drizzle Kit for database schema management
- **Development Fallback**: SQLite for local development environment

### External Integrations
- **Shoper API**: Optional e-commerce platform integration for inventory management
- **Font Awesome**: Icon library for UI elements
- **Google Fonts**: Poppins font family for typography
- **Unsplash**: Image CDN for product photography

### Development Tools
- **Vite**: Build tool with hot module replacement
- **TypeScript**: Static type checking across frontend and backend
- **ESBuild**: Fast JavaScript bundling for production builds
- **Replit Integration**: Development environment with live preview capabilities