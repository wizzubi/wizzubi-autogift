import { orders, customers, products, type Order, type Customer, type Product, type InsertOrder, type InsertCustomer, type OrderWithRelations } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: number): Promise<Product | undefined>;
  
  // Customers
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  getCustomer(id: string): Promise<Customer | undefined>;
  getCustomerByEmail(email: string): Promise<Customer | undefined>;
  
  // Orders
  createOrder(order: InsertOrder): Promise<Order>;
  getOrder(id: string): Promise<OrderWithRelations | undefined>;
  getOrdersByCustomer(customerId: string): Promise<OrderWithRelations[]>;
  getAllOrders(): Promise<OrderWithRelations[]>;
  getOrdersForDate(date: Date): Promise<OrderWithRelations[]>;
  updateOrderStatus(id: string, status: string): Promise<Order | undefined>;
  updateOrderEmailFlags(id: string, flags: Partial<Pick<Order, 'emailConfirmationSent' | 'emailReminderSent' | 'emailShipmentSent'>>): Promise<Order | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Products
  async getProducts(): Promise<Product[]> {
    return db.select().from(products);
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  // Customers
  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const [customer] = await db
      .insert(customers)
      .values(insertCustomer)
      .returning();
    return customer;
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer || undefined;
  }

  async getCustomerByEmail(email: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.email, email));
    return customer || undefined;
  }

  // Orders
  async createOrder(insertOrder: InsertOrder): Promise<Order> {
    const [order] = await db
      .insert(orders)
      .values(insertOrder)
      .returning();
    return order;
  }

  async getOrder(id: string): Promise<OrderWithRelations | undefined> {
    const [order] = await db
      .select()
      .from(orders)
      .leftJoin(customers, eq(orders.customerId, customers.id))
      .leftJoin(products, eq(orders.productId, products.id))
      .where(eq(orders.id, id));

    if (!order || !order.customers || !order.products) return undefined;

    return {
      ...order.orders,
      customer: order.customers,
      product: order.products,
    };
  }

  async getOrdersByCustomer(customerId: string): Promise<OrderWithRelations[]> {
    const orderRows = await db
      .select()
      .from(orders)
      .leftJoin(customers, eq(orders.customerId, customers.id))
      .leftJoin(products, eq(orders.productId, products.id))
      .where(eq(orders.customerId, customerId))
      .orderBy(desc(orders.createdAt));

    return orderRows
      .filter(row => row.customers && row.products)
      .map(row => ({
        ...row.orders,
        customer: row.customers!,
        product: row.products!,
      }));
  }

  async getAllOrders(): Promise<OrderWithRelations[]> {
    const orderRows = await db
      .select()
      .from(orders)
      .leftJoin(customers, eq(orders.customerId, customers.id))
      .leftJoin(products, eq(orders.productId, products.id))
      .orderBy(desc(orders.createdAt));

    return orderRows
      .filter(row => row.customers && row.products)
      .map(row => ({
        ...row.orders,
        customer: row.customers!,
        product: row.products!,
      }));
  }

  async getOrdersForDate(date: Date): Promise<OrderWithRelations[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    const orderRows = await db
      .select()
      .from(orders)
      .leftJoin(customers, eq(orders.customerId, customers.id))
      .leftJoin(products, eq(orders.productId, products.id))
      .where(
        and(
          gte(orders.shippingDate, startOfDay),
          lte(orders.shippingDate, endOfDay)
        )
      )
      .orderBy(desc(orders.createdAt));

    return orderRows
      .filter(row => row.customers && row.products)
      .map(row => ({
        ...row.orders,
        customer: row.customers!,
        product: row.products!,
      }));
  }

  async updateOrderStatus(id: string, status: string): Promise<Order | undefined> {
    const [order] = await db
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return order || undefined;
  }

  async updateOrderEmailFlags(id: string, flags: Partial<Pick<Order, 'emailConfirmationSent' | 'emailReminderSent' | 'emailShipmentSent'>>): Promise<Order | undefined> {
    const [order] = await db
      .update(orders)
      .set({ ...flags, updatedAt: new Date() })
      .where(eq(orders.id, id))
      .returning();
    return order || undefined;
  }
}

export const storage = new DatabaseStorage();
