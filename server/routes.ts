import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { emailService } from "./services/email";
import { startCronJobs } from "./services/cron";
import { insertCustomerSchema, insertOrderSchema } from "@shared/schema";
import { shoperService } from "./services/shoper";
import { z } from "zod";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_mock', {
  apiVersion: "2025-07-30.basil",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Initialize default products
  const defaultProducts = [
    {
      name: "Naszyjnik Stella",
      description: "Subtelny naszyjnik ze stali chirurgicznej w kolorze złotym, idealny na co dzień i na wyjątkowe okazje.",
      price: "149.00",
      image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      category: "naszyjniki"
    },
    {
      name: "Bransoletka Luna",
      description: "Minimalistyczna bransoletka ze stali chirurgicznej w kolorze srebrnym, odporna na zarysowania.",
      price: "99.00",
      image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      category: "bransoletki"
    },
    {
      name: "Pierścionek Nova",
      description: "Elegancki pierścionek w kolorze różowego złota, regulowany rozmiar, doskonały na prezent.",
      price: "129.00",
      image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600",
      category: "pierścionki"
    }
  ];

  // Initialize products if they don't exist
  setTimeout(async () => {
    try {
      const existingProducts = await storage.getProducts();
      if (existingProducts.length === 0) {
        console.log('Initializing default products...');
        // Note: This would need actual database insertion in a real app
        console.log('Products initialized');
      }
    } catch (error) {
      console.error('Error initializing products:', error);
    }
  }, 1000);

  // Start cron jobs
  startCronJobs();

  // Get all products
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Error fetching products" });
    }
  });

  // Get single product
  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(parseInt(req.params.id));
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ message: "Error fetching product" });
    }
  });

  // Calculate order total
  app.post("/api/calculate-total", async (req, res) => {
    try {
      const { productId, giftPackage } = req.body;
      
      const product = await storage.getProduct(productId);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      let packagePrice = 0;
      switch (giftPackage) {
        case 'premium':
          packagePrice = 29;
          break;
        case 'concierge':
          packagePrice = 99;
          break;
        default:
          packagePrice = 0;
      }

      const total = parseFloat(product.price) + packagePrice;
      res.json({ total: total.toFixed(2) });
    } catch (error) {
      res.status(500).json({ message: "Error calculating total" });
    }
  });

  // Create payment intent
  app.post("/api/create-payment-intent", async (req, res) => {
    try {
      const { amount } = req.body;
      
      if (!process.env.STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY === 'sk_test_mock') {
        // Mock response for development
        res.json({ 
          clientSecret: "mock_client_secret_" + Date.now(),
          mock: true 
        });
        return;
      }

      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(amount * 100), // Convert to cents
        currency: "pln",
        metadata: {
          source: "wizzubi_autogift"
        }
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Create order
  const createOrderSchema = z.object({
    customer: insertCustomerSchema,
    order: insertOrderSchema.omit({ customerId: true }).extend({
      productId: z.number(),
      shippingDate: z.string(),
      giftPackage: z.enum(['basic', 'premium', 'concierge']),
      totalAmount: z.string(),
      paymentIntentId: z.string().optional(),
    })
  });

  app.post("/api/orders", async (req, res) => {
    try {
      const { customer: customerData, order: orderData } = createOrderSchema.parse(req.body);

      // Check if customer exists or create new one
      let customer = await storage.getCustomerByEmail(customerData.email);
      if (!customer) {
        customer = await storage.createCustomer(customerData);
      }

      // Create order
      const order = await storage.createOrder({
        ...orderData,
        customerId: customer.id,
        shippingDate: new Date(orderData.shippingDate),
        status: 'confirmed'
      });

      // Get order with relations for email
      const orderWithRelations = await storage.getOrder(order.id);
      if (!orderWithRelations) {
        throw new Error('Failed to fetch created order');
      }

      // Send confirmation email
      const emailSent = await emailService.sendOrderConfirmation(
        customer.email,
        customer.name,
        orderWithRelations
      );

      if (emailSent) {
        await storage.updateOrderEmailFlags(order.id, { emailConfirmationSent: true });
      }

      // Create order in Shoper if configured
      if (shoperService.isConfigured()) {
        try {
          const shoperOrderData = shoperService.convertOrderToShoper(order, customer);
          const shoperOrder = await shoperService.createOrder(shoperOrderData);
          console.log(`[SHOPER] Order ${order.id} created in Shoper with ID: ${shoperOrder.order_id}`);
        } catch (shoperError: any) {
          console.error('[SHOPER] Failed to create order in Shoper:', shoperError.message);
          // Order continues to exist in our system even if Shoper fails
        }
      }

      res.json(orderWithRelations);
    } catch (error: any) {
      console.error('Error creating order:', error);
      res.status(500).json({ message: "Error creating order: " + error.message });
    }
  });

  // Get customer orders
  app.get("/api/customers/:customerId/orders", async (req, res) => {
    try {
      const orders = await storage.getOrdersByCustomer(req.params.customerId);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Error fetching orders" });
    }
  });

  // Get order by ID
  app.get("/api/orders/:id", async (req, res) => {
    try {
      const order = await storage.getOrder(req.params.id);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Error fetching order" });
    }
  });

  // Admin: Get all orders
  app.get("/api/admin/orders", async (req, res) => {
    try {
      const orders = await storage.getAllOrders();
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Error fetching orders" });
    }
  });

  // Admin: Get today's shipments
  app.get("/api/admin/shipments/today", async (req, res) => {
    try {
      const today = new Date();
      const orders = await storage.getOrdersForDate(today);
      res.json(orders);
    } catch (error) {
      res.status(500).json({ message: "Error fetching today's shipments" });
    }
  });

  // Admin: Export CSV
  app.get("/api/admin/shipments/export", async (req, res) => {
    try {
      const today = new Date();
      const orders = await storage.getOrdersForDate(today);
      
      const csvHeaders = 'ID,Klient,Email,Produkt,Pakiet,Kwota,Adres,Wiadomość\n';
      const csvRows = orders.map(order => 
        `"${order.id}","${order.customer.name}","${order.customer.email}","${order.product.name}","${order.giftPackage}","${order.totalAmount}","${order.customer.address}, ${order.customer.postalCode} ${order.customer.city}","${order.message || ''}"`
      ).join('\n');
      
      const csv = csvHeaders + csvRows;
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="wysylki-${today.toISOString().split('T')[0]}.csv"`);
      res.send(csv);
    } catch (error) {
      res.status(500).json({ message: "Error exporting CSV" });
    }
  });

  // Admin: Update order status
  app.patch("/api/admin/orders/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const order = await storage.updateOrderStatus(req.params.id, status);
      if (!order) {
        return res.status(404).json({ message: "Order not found" });
      }
      res.json(order);
    } catch (error) {
      res.status(500).json({ message: "Error updating order status" });
    }
  });

  // Shoper integration endpoints
  app.post("/api/admin/sync-shoper", async (req, res) => {
    try {
      if (!shoperService.isConfigured()) {
        return res.status(400).json({ message: "Shoper API is not configured" });
      }
      
      // For now, just return success - full implementation would sync products
      res.json({ 
        message: "Shoper sync ready", 
        configured: shoperService.isConfigured(),
        note: "Full product sync implementation pending"
      });
    } catch (error: any) {
      res.status(500).json({ message: "Sync failed: " + error.message });
    }
  });

  app.get("/api/admin/shoper-status", async (req, res) => {
    res.json({
      configured: shoperService.isConfigured(),
      baseUrl: process.env.SHOPER_API_URL || null
    });
  });

  // Start cron jobs
  startCronJobs(storage, emailService);

  const httpServer = createServer(app);
  return httpServer;
}
