import cron from 'node-cron';
import { storage } from '../storage';
import { emailService } from './email';

export function startCronJobs() {
  // Daily job at 7:00 AM - process today's shipments
  cron.schedule('0 7 * * *', async () => {
    console.log('Running daily shipment processing...');
    
    try {
      const today = new Date();
      const todayOrders = await storage.getOrdersForDate(today);
      
      // Mark orders as ready for shipment
      for (const order of todayOrders) {
        if (order.status === 'confirmed') {
          await storage.updateOrderStatus(order.id, 'ready_for_shipment');
          
          // Send shipment confirmation email
          if (!order.emailShipmentSent) {
            const emailSent = await emailService.sendShippingConfirmation(
              order.customer.email,
              order.customer.name,
              order
            );
            
            if (emailSent) {
              await storage.updateOrderEmailFlags(order.id, { emailShipmentSent: true });
            }
          }
        }
      }
      
      // Send admin notification if there are orders
      if (todayOrders.length > 0) {
        await emailService.sendAdminNotification(todayOrders.length, todayOrders);
      }
      
      console.log(`Processed ${todayOrders.length} orders for shipment`);
    } catch (error) {
      console.error('Error in daily shipment processing:', error);
    }
  }, {
    timezone: "Europe/Warsaw"
  });

  // Daily job at 9:00 AM - send 7-day reminders
  cron.schedule('0 9 * * *', async () => {
    console.log('Running 7-day reminder processing...');
    
    try {
      const reminderDate = new Date();
      reminderDate.setDate(reminderDate.getDate() + 7);
      
      const upcomingOrders = await storage.getOrdersForDate(reminderDate);
      
      for (const order of upcomingOrders) {
        if (order.status === 'confirmed' && !order.emailReminderSent) {
          const emailSent = await emailService.sendShippingReminder(
            order.customer.email,
            order.customer.name,
            order
          );
          
          if (emailSent) {
            await storage.updateOrderEmailFlags(order.id, { emailReminderSent: true });
          }
        }
      }
      
      console.log(`Sent ${upcomingOrders.length} reminder emails`);
    } catch (error) {
      console.error('Error in reminder processing:', error);
    }
  }, {
    timezone: "Europe/Warsaw"
  });

  console.log('Cron jobs started successfully');
}
