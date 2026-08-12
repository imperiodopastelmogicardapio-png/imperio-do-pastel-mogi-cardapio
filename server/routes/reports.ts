import { Router } from 'express';
import { getDB } from '../db';

const router = Router();

router.get('/sales-analytics', (req, res) => {
  const db = getDB();
  const storeId = req.query.storeId as string || 'store-matriz-01';

  const orders = db.orders.filter((o) => o.storeId === storeId && o.status !== 'Cancelado');

  // Sales by hour heatmap (0-23)
  const salesByHour = Array.from({ length: 24 }, (_, hour) => {
    const hourOrders = orders.filter((o) => new Date(o.createdAt).getHours() === hour);
    const total = hourOrders.reduce((sum, o) => sum + o.total, 0);
    return {
      hour: `${String(hour).padStart(2, '0')}:00`,
      ordersCount: hourOrders.length,
      revenue: total,
    };
  });

  // Sales by origin channel
  const salesByOrigin: Record<string, { count: number; total: number }> = {};
  orders.forEach((o) => {
    if (!salesByOrigin[o.origin]) {
      salesByOrigin[o.origin] = { count: 0, total: 0 };
    }
    salesByOrigin[o.origin].count += 1;
    salesByOrigin[o.origin].total += o.total;
  });

  // Sales by payment method
  const salesByPaymentMethod: Record<string, number> = {};
  orders.forEach((o) => {
    o.payments.forEach((p) => {
      salesByPaymentMethod[p.method] = (salesByPaymentMethod[p.method] || 0) + p.amount;
    });
  });

  // Top products
  const productSalesMap: Record<string, { name: string; qty: number; total: number }> = {};
  orders.forEach((o) => {
    o.items.forEach((item) => {
      if (!productSalesMap[item.productId]) {
        productSalesMap[item.productId] = { name: item.productName, qty: 0, total: 0 };
      }
      productSalesMap[item.productId].qty += item.quantity;
      productSalesMap[item.productId].total += item.subtotal;
    });
  });

  const topProducts = Object.values(productSalesMap)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 10);

  res.json({
    salesByHour,
    salesByOrigin,
    salesByPaymentMethod,
    topProducts,
    totalRevenue: orders.reduce((s, o) => s + o.total, 0),
    totalOrders: orders.length,
  });
});

export default router;
