interface EmailParams {
  to: string;
  subject: string;
  html: string;
}

export class EmailService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.SENDGRID_API_KEY || '';
  }

  async sendEmail(params: EmailParams): Promise<boolean> {
    if (!this.apiKey) {
      console.log('[EMAIL MOCK] Would send email:', params);
      return true;
    }

    try {
      const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          personalizations: [{
            to: [{ email: params.to }],
          }],
          from: { email: 'noreply@wizzubi.pl', name: 'Wizzubi AutoGift' },
          subject: params.subject,
          content: [{
            type: 'text/html',
            value: params.html,
          }],
        }),
      });

      return response.ok;
    } catch (error) {
      console.error('Email sending error:', error);
      return false;
    }
  }

  async sendOrderConfirmation(customerEmail: string, customerName: string, orderDetails: any): Promise<boolean> {
    const html = `
      <div style="font-family: 'Poppins', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #FEFEFE;">
        <div style="background-color: #D4AF37; padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Wizzubi AutoGift</h1>
          <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Potwierdzenie zamówienia</p>
        </div>
        
        <div style="padding: 30px; background-color: white;">
          <h2 style="color: #333333; margin-bottom: 20px;">Dziękujemy za zamówienie!</h2>
          
          <p style="color: #333333; line-height: 1.6;">Witaj ${customerName},</p>
          
          <p style="color: #333333; line-height: 1.6;">
            Twoje zamówienie zostało pomyślnie złożone. Oto szczegóły:
          </p>
          
          <div style="background-color: #F8F8F8; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #333333; margin-top: 0;">Szczegóły zamówienia #${orderDetails.id}</h3>
            <p style="margin: 5px 0;"><strong>Produkt:</strong> ${orderDetails.product.name}</p>
            <p style="margin: 5px 0;"><strong>Data wysyłki:</strong> ${new Date(orderDetails.shippingDate).toLocaleDateString('pl-PL')}</p>
            <p style="margin: 5px 0;"><strong>Pakiet prezentowy:</strong> ${orderDetails.giftPackage}</p>
            <p style="margin: 5px 0;"><strong>Kwota:</strong> ${orderDetails.totalAmount} zł</p>
            ${orderDetails.message ? `<p style="margin: 5px 0;"><strong>Wiadomość:</strong> ${orderDetails.message}</p>` : ''}
          </div>
          
          <p style="color: #333333; line-height: 1.6;">
            Otrzymasz przypomnienie 7 dni przed datą wysyłki, a następnie potwierdzenie wysyłki.
          </p>
          
          <p style="color: #333333; line-height: 1.6;">
            Jeśli masz pytania, skontaktuj się z nami pod adresem: <a href="mailto:pomoc@wizzubi.pl" style="color: #D4AF37;">pomoc@wizzubi.pl</a>
          </p>
        </div>
        
        <div style="background-color: #333333; padding: 20px; text-align: center;">
          <p style="color: white; margin: 0; font-size: 14px;">© 2024 Wizzubi AutoGift. Wszystkie prawa zastrzeżone.</p>
        </div>
      </div>
    `;

    return this.sendEmail({
      to: customerEmail,
      subject: `Potwierdzenie zamówienia #${orderDetails.id} - Wizzubi AutoGift`,
      html,
    });
  }

  async sendShippingReminder(customerEmail: string, customerName: string, orderDetails: any): Promise<boolean> {
    const html = `
      <div style="font-family: 'Poppins', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #FEFEFE;">
        <div style="background-color: #D4AF37; padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Wizzubi AutoGift</h1>
          <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Przypomnienie o wysyłce</p>
        </div>
        
        <div style="padding: 30px; background-color: white;">
          <h2 style="color: #333333; margin-bottom: 20px;">Twoja wysyłka już niedługo!</h2>
          
          <p style="color: #333333; line-height: 1.6;">Witaj ${customerName},</p>
          
          <p style="color: #333333; line-height: 1.6;">
            Przypominamy, że Twoje zamówienie zostanie wysłane za 7 dni:
          </p>
          
          <div style="background-color: #F8F8F8; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #333333; margin-top: 0;">Zamówienie #${orderDetails.id}</h3>
            <p style="margin: 5px 0;"><strong>Produkt:</strong> ${orderDetails.product.name}</p>
            <p style="margin: 5px 0;"><strong>Data wysyłki:</strong> ${new Date(orderDetails.shippingDate).toLocaleDateString('pl-PL')}</p>
            <p style="margin: 5px 0;"><strong>Pakiet prezentowy:</strong> ${orderDetails.giftPackage}</p>
            ${orderDetails.message ? `<p style="margin: 5px 0;"><strong>Wiadomość:</strong> ${orderDetails.message}</p>` : ''}
          </div>
          
          <p style="color: #333333; line-height: 1.6;">
            Nie musisz nic robić - zajmiemy się wszystkim za Ciebie!
          </p>
        </div>
        
        <div style="background-color: #333333; padding: 20px; text-align: center;">
          <p style="color: white; margin: 0; font-size: 14px;">© 2024 Wizzubi AutoGift. Wszystkie prawa zastrzeżone.</p>
        </div>
      </div>
    `;

    return this.sendEmail({
      to: customerEmail,
      subject: `Przypomnienie o wysyłce - Zamówienie #${orderDetails.id}`,
      html,
    });
  }

  async sendShippingConfirmation(customerEmail: string, customerName: string, orderDetails: any): Promise<boolean> {
    const html = `
      <div style="font-family: 'Poppins', Arial, sans-serif; max-width: 600px; margin: 0 auto; background-color: #FEFEFE;">
        <div style="background-color: #D4AF37; padding: 30px; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 28px;">Wizzubi AutoGift</h1>
          <p style="color: white; margin: 10px 0 0 0; font-size: 16px;">Potwierdzenie wysyłki</p>
        </div>
        
        <div style="padding: 30px; background-color: white;">
          <h2 style="color: #333333; margin-bottom: 20px;">Twoje zamówienie zostało wysłane!</h2>
          
          <p style="color: #333333; line-height: 1.6;">Witaj ${customerName},</p>
          
          <p style="color: #333333; line-height: 1.6;">
            Twoje zamówienie zostało dziś wysłane i wkrótce dotrze do odbiorcy:
          </p>
          
          <div style="background-color: #F8F8F8; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #333333; margin-top: 0;">Zamówienie #${orderDetails.id}</h3>
            <p style="margin: 5px 0;"><strong>Produkt:</strong> ${orderDetails.product.name}</p>
            <p style="margin: 5px 0;"><strong>Data wysyłki:</strong> ${new Date(orderDetails.shippingDate).toLocaleDateString('pl-PL')}</p>
            <p style="margin: 5px 0;"><strong>Adres dostawy:</strong> ${orderDetails.customer.address}, ${orderDetails.customer.postalCode} ${orderDetails.customer.city}</p>
          </div>
          
          <p style="color: #333333; line-height: 1.6;">
            Dziękujemy za skorzystanie z Wizzubi AutoGift!
          </p>
        </div>
        
        <div style="background-color: #333333; padding: 20px; text-align: center;">
          <p style="color: white; margin: 0; font-size: 14px;">© 2024 Wizzubi AutoGift. Wszystkie prawa zastrzeżone.</p>
        </div>
      </div>
    `;

    return this.sendEmail({
      to: customerEmail,
      subject: `Twoje zamówienie zostało wysłane! #${orderDetails.id}`,
      html,
    });
  }

  async sendAdminNotification(orderCount: number, orders: any[]): Promise<boolean> {
    const html = `
      <div style="font-family: 'Poppins', Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Dzisiejsze wysyłki - ${new Date().toLocaleDateString('pl-PL')}</h2>
        <p>Liczba zamówień do wysyłki: <strong>${orderCount}</strong></p>
        
        ${orders.map(order => `
          <div style="border: 1px solid #ddd; padding: 15px; margin: 10px 0; border-radius: 5px;">
            <h3>Zamówienie #${order.id}</h3>
            <p><strong>Klient:</strong> ${order.customer.name} (${order.customer.email})</p>
            <p><strong>Produkt:</strong> ${order.product.name}</p>
            <p><strong>Pakiet:</strong> ${order.giftPackage}</p>
            <p><strong>Adres:</strong> ${order.customer.address}, ${order.customer.postalCode} ${order.customer.city}</p>
            ${order.message ? `<p><strong>Wiadomość:</strong> ${order.message}</p>` : ''}
          </div>
        `).join('')}
      </div>
    `;

    return this.sendEmail({
      to: 'admin@wizzubi.pl',
      subject: `Dzisiejsze wysyłki: ${orderCount} zamówień`,
      html,
    });
  }
}

export const emailService = new EmailService();
