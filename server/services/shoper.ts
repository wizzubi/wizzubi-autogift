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

  isConfigured(): boolean {
    return !!(this.baseUrl && process.env.SHOPER_API_USERNAME && process.env.SHOPER_API_PASSWORD);
  }

  private async request(endpoint: string, method = 'GET', data?: any) {
    if (!this.isConfigured()) {
      throw new Error('Shoper API is not configured');
    }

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
    console.log('[SHOPER] Fetching products from Shoper...');
    return this.request('products');
  }

  async getProduct(id: number): Promise<ShoperProduct> {
    console.log(`[SHOPER] Fetching product ${id} from Shoper...`);
    return this.request(`products/${id}`);
  }

  async createOrder(orderData: ShoperOrder): Promise<ShoperOrder> {
    console.log('[SHOPER] Creating order in Shoper...');
    return this.request('orders', 'POST', orderData);
  }

  async getOrderStatus(orderId: number): Promise<string> {
    console.log(`[SHOPER] Checking order status ${orderId}...`);
    const order = await this.request(`orders/${orderId}`);
    return order.status;
  }

  async updateOrderStatus(orderId: number, status: string): Promise<void> {
    console.log(`[SHOPER] Updating order ${orderId} status to ${status}...`);
    await this.request(`orders/${orderId}`, 'PUT', { status });
  }

  // Convert Wizzubi order to Shoper format
  convertOrderToShoper(order: any, customer: any): ShoperOrder {
    const nameParts = customer.name.split(' ');
    const firstname = nameParts[0] || '';
    const lastname = nameParts.slice(1).join(' ') || '';

    return {
      customer_id: 0, // Will be created/found in Shoper
      products: [{
        product_id: order.productId,
        quantity: 1,
        price: order.totalAmount
      }],
      delivery_address: {
        firstname,
        lastname,
        street: customer.address,
        postcode: customer.postalCode,
        city: customer.city,
        phone: customer.phone || '',
        email: customer.email
      },
      status: 'new'
    };
  }
}

export const shoperService = new ShoperService();