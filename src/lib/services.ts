import { createAdminClient } from './supabase/admin';
import type {
  RecolteAdmin,
  RecolteCustomer,
  RecolteProduct,
  RecoltePurchase,
  RecoltePurchaseItem
} from '@/types/database';
import bcrypt from 'bcryptjs';

// Initial demo / seed state matching Laravel exactly
let mockAdmins: (RecolteAdmin & { password_hash: string })[] = [
  {
    id: 'adm-001',
    name: 'Recolte Studio Admin (Surat)',
    email: 'admin@recolte.com',
    role: 'super_admin',
    password_hash: bcrypt.hashSync('password123', 10),
    created_at: '2026-09-01T10:00:00Z',
    updated_at: '2026-09-01T10:00:00Z',
  },
];

let mockCustomers: (RecolteCustomer & { password_hash: string })[] = [
  {
    id: 'cust-001',
    customer_code: 'CUST-0005',
    name: 'Om Bardoliya',
    phone: '7016266727',
    must_change_password: false,
    password_hash: bcrypt.hashSync('266727', 10),
    created_at: '2026-09-06T12:00:00Z',
    updated_at: '2026-09-06T12:00:00Z',
  },
  {
    id: 'cust-002',
    customer_code: 'CUST-0004',
    name: 'Priya Sharma',
    phone: '9825123456',
    must_change_password: true,
    password_hash: bcrypt.hashSync('123456', 10),
    created_at: '2026-09-05T14:30:00Z',
    updated_at: '2026-09-05T14:30:00Z',
  },
  {
    id: 'cust-003',
    customer_code: 'CUST-0003',
    name: 'Ananya Patel',
    phone: '9909876543',
    must_change_password: false,
    password_hash: bcrypt.hashSync('876543', 10),
    created_at: '2026-09-04T11:15:00Z',
    updated_at: '2026-09-04T11:15:00Z',
  },
  {
    id: 'cust-004',
    customer_code: 'CUST-0002',
    name: 'Meera Desai',
    phone: '9724112233',
    must_change_password: true,
    password_hash: bcrypt.hashSync('112233', 10),
    created_at: '2026-09-03T16:45:00Z',
    updated_at: '2026-09-03T16:45:00Z',
  },
  {
    id: 'cust-005',
    customer_code: 'CUST-0001',
    name: 'Riya Mehta',
    phone: '9898554433',
    must_change_password: false,
    password_hash: bcrypt.hashSync('554433', 10),
    created_at: '2026-09-02T09:20:00Z',
    updated_at: '2026-09-02T09:20:00Z',
  },
];

let mockProducts: RecolteProduct[] = [
  {
    id: 'prod-001',
    product_code: 'PROD-0001',
    name: 'Recolte Matte Velvet Top Coat 15ml',
    sku: 'REC-MATTE',
    barcode: '890100100001',
    unit_price: 600.0,
    initial_stock: 120,
    is_active: true,
    created_at: '2026-09-01T10:00:00Z',
    updated_at: '2026-09-01T10:00:00Z',
  },
  {
    id: 'prod-002',
    product_code: 'PROD-0002',
    name: 'Recolte Diamond Gloss Top Coat 15ml',
    sku: 'REC-GLOSS',
    barcode: '890100100002',
    unit_price: 650.0,
    initial_stock: 150,
    is_active: true,
    created_at: '2026-09-01T10:00:00Z',
    updated_at: '2026-09-01T10:00:00Z',
  },
  {
    id: 'prod-003',
    product_code: 'PROD-0003',
    name: 'Shade 01 — Rose Petal Glow',
    sku: 'REC-SH01',
    barcode: '890100100003',
    unit_price: 650.0,
    initial_stock: 60,
    is_active: true,
    created_at: '2026-09-01T10:00:00Z',
    updated_at: '2026-09-01T10:00:00Z',
  },
  {
    id: 'prod-004',
    product_code: 'PROD-0004',
    name: 'Shade 07 — French Velvet Nude',
    sku: 'REC-SH07',
    barcode: '890100100004',
    unit_price: 680.0,
    initial_stock: 50,
    is_active: true,
    created_at: '2026-09-01T10:00:00Z',
    updated_at: '2026-09-01T10:00:00Z',
  },
  {
    id: 'prod-005',
    product_code: 'PROD-0005',
    name: 'Shade 14 — Crimson Royale',
    sku: 'REC-SH14',
    barcode: '890100100005',
    unit_price: 700.0,
    initial_stock: 45,
    is_active: true,
    created_at: '2026-09-01T10:00:00Z',
    updated_at: '2026-09-01T10:00:00Z',
  },
  {
    id: 'prod-006',
    product_code: 'PROD-0006',
    name: 'Shade 22 — Champagne Sparkle Gel',
    sku: 'REC-SH22',
    barcode: '890100100006',
    unit_price: 750.0,
    initial_stock: 35,
    is_active: true,
    created_at: '2026-09-01T10:00:00Z',
    updated_at: '2026-09-01T10:00:00Z',
  },
  {
    id: 'prod-007',
    product_code: 'PROD-0007',
    name: 'Recolte Rubber Base Coat 15ml',
    sku: 'REC-BASE',
    barcode: '890100100007',
    unit_price: 650.0,
    initial_stock: 80,
    is_active: true,
    created_at: '2026-09-01T10:00:00Z',
    updated_at: '2026-09-01T10:00:00Z',
  },
];

let mockPurchases: RecoltePurchase[] = [
  {
    id: 'pur-001',
    purchase_code: 'PUR-0018',
    customer_id: 'cust-001',
    purchased_at: '2026-09-13T18:24:00Z',
    total_amount: 48000.0,
    notes: 'Surat studio wholesale restock for bridal studio',
    created_by: 'adm-001',
    created_at: '2026-09-13T18:24:00Z',
    updated_at: '2026-09-13T18:24:00Z',
  },
  {
    id: 'pur-002',
    purchase_code: 'PUR-0014',
    customer_id: 'cust-001',
    purchased_at: '2026-09-13T18:20:00Z',
    total_amount: 6500.0,
    notes: 'Direct salon client refill',
    created_by: 'adm-001',
    created_at: '2026-09-13T18:20:00Z',
    updated_at: '2026-09-13T18:20:00Z',
  },
  {
    id: 'pur-003',
    purchase_code: 'PUR-0011',
    customer_id: 'cust-001',
    purchased_at: '2026-09-06T12:41:00Z',
    total_amount: 16700.0,
    notes: 'Shade combo pack with velvet nude',
    created_by: 'adm-001',
    created_at: '2026-09-06T12:41:00Z',
    updated_at: '2026-09-06T12:41:00Z',
  },
  {
    id: 'pur-004',
    purchase_code: 'PUR-0008',
    customer_id: 'cust-001',
    purchased_at: '2026-09-06T12:39:00Z',
    total_amount: 81000.0,
    notes: 'Diamond gloss and crimson wholesale order',
    created_by: 'adm-001',
    created_at: '2026-09-06T12:39:00Z',
    updated_at: '2026-09-06T12:39:00Z',
  },
];

let mockPurchaseItems: RecoltePurchaseItem[] = [
  // For PUR-0018: 80 bottles of Matte Velvet Top Coat @ 600
  {
    id: 'item-001',
    purchase_id: 'pur-001',
    product_id: 'prod-001',
    quantity: 80,
    unit_price: 600.0,
    subtotal: 48000.0,
    created_at: '2026-09-13T18:24:00Z',
    updated_at: '2026-09-13T18:24:00Z',
  },
  // For PUR-0014: 10 bottles of Shade 01 @ 650
  {
    id: 'item-002',
    purchase_id: 'pur-002',
    product_id: 'prod-003',
    quantity: 10,
    unit_price: 650.0,
    subtotal: 6500.0,
    created_at: '2026-09-13T18:20:00Z',
    updated_at: '2026-09-13T18:20:00Z',
  },
  // For PUR-0011: 10 Shade 01 + 15 Shade 07
  {
    id: 'item-003',
    purchase_id: 'pur-003',
    product_id: 'prod-003',
    quantity: 10,
    unit_price: 650.0,
    subtotal: 6500.0,
    created_at: '2026-09-06T12:41:00Z',
    updated_at: '2026-09-06T12:41:00Z',
  },
  {
    id: 'item-004',
    purchase_id: 'pur-003',
    product_id: 'prod-004',
    quantity: 15,
    unit_price: 680.0,
    subtotal: 10200.0,
    created_at: '2026-09-06T12:41:00Z',
    updated_at: '2026-09-06T12:41:00Z',
  },
  // For PUR-0008: 10 Diamond Gloss + 100 Shade 14
  {
    id: 'item-005',
    purchase_id: 'pur-004',
    product_id: 'prod-002',
    quantity: 10,
    unit_price: 650.0,
    subtotal: 6500.0,
    created_at: '2026-09-06T12:39:00Z',
    updated_at: '2026-09-06T12:39:00Z',
  },
  {
    id: 'item-006',
    purchase_id: 'pur-004',
    product_id: 'prod-005',
    quantity: 100,
    unit_price: 700.0,
    subtotal: 70000.0,
    created_at: '2026-09-06T12:39:00Z',
    updated_at: '2026-09-06T12:39:00Z',
  },
];

// Helper: Calculate product sold count and live in_stock
export function enrichProductWithStock(prod: RecolteProduct): RecolteProduct {
  const sold = mockPurchaseItems
    .filter((it) => it.product_id === prod.id)
    .reduce((sum, it) => sum + it.quantity, 0);

  const inStock = Math.max(0, prod.initial_stock - sold);

  return {
    ...prod,
    sold_count: sold,
    in_stock: inStock,
  };
}

// -------------------------------------------------------------
// DASHBOARD SERVICE
// -------------------------------------------------------------
export async function getDashboardData() {
  const totalCustomers = mockCustomers.length;
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const currentMonthStr = now.toISOString().slice(0, 7);

  const todayPurchases = mockPurchases.filter((p) => p.purchased_at.startsWith(todayStr));
  const todayPurchasesCount = todayPurchases.length;
  const todayRevenue = todayPurchases.reduce((sum, p) => sum + p.total_amount, 0);

  const monthlyPurchases = mockPurchases.filter((p) => p.purchased_at.startsWith(currentMonthStr));
  const monthlyRevenue = monthlyPurchases.reduce((sum, p) => sum + p.total_amount, 0);

  // Recent 6 purchases
  const recentPurchases = [...mockPurchases]
    .sort((a, b) => new Date(b.purchased_at).getTime() - new Date(a.purchased_at).getTime())
    .slice(0, 6)
    .map((p) => {
      const customer = mockCustomers.find((c) => c.id === p.customer_id);
      const items = mockPurchaseItems
        .filter((it) => it.purchase_id === p.id)
        .map((it) => ({
          ...it,
          product: mockProducts.find((prod) => prod.id === it.product_id),
        }));

      return {
        ...p,
        customer,
        items,
      };
    });

  // Top products
  const productSalesMap = new Map<string, { total_sold: number; total_sales: number }>();
  for (const item of mockPurchaseItems) {
    const existing = productSalesMap.get(item.product_id) || { total_sold: 0, total_sales: 0 };
    productSalesMap.set(item.product_id, {
      total_sold: existing.total_sold + item.quantity,
      total_sales: existing.total_sales + item.subtotal,
    });
  }

  const topProducts = Array.from(productSalesMap.entries())
    .map(([prodId, stats]) => {
      const prod = mockProducts.find((p) => p.id === prodId);
      return {
        id: prodId,
        name: prod?.name || 'Unknown Shade',
        sku: prod?.sku || 'REC',
        total_sold: stats.total_sold,
        total_sales: stats.total_sales,
      };
    })
    .sort((a, b) => b.total_sold - a.total_sold)
    .slice(0, 5);

  return {
    totalCustomers,
    todayPurchasesCount,
    todayRevenue,
    monthlyRevenue,
    recentPurchases,
    topProducts,
  };
}

// -------------------------------------------------------------
// PRODUCTS SERVICE
// -------------------------------------------------------------
export async function getProducts(options?: { search?: string; stockFilter?: string }) {
  let list = mockProducts.map(enrichProductWithStock);

  if (options?.search) {
    const q = options.search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.product_code.toLowerCase().includes(q) ||
        p.barcode.includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }

  if (options?.stockFilter && options.stockFilter !== 'all') {
    if (options.stockFilter === 'in_stock') {
      list = list.filter((p) => (p.in_stock ?? 0) > 10);
    } else if (options.stockFilter === 'low_stock') {
      list = list.filter((p) => (p.in_stock ?? 0) > 0 && (p.in_stock ?? 0) <= 10);
    } else if (options.stockFilter === 'out_of_stock') {
      list = list.filter((p) => (p.in_stock ?? 0) <= 0);
    }
  }

  const totalProducts = mockProducts.length;
  const enrichedAll = mockProducts.map(enrichProductWithStock);
  const totalInStock = enrichedAll.reduce((sum, p) => sum + (p.in_stock ?? 0), 0);
  const totalSold = enrichedAll.reduce((sum, p) => sum + (p.sold_count ?? 0), 0);

  return {
    products: list,
    totalProducts,
    totalInStock,
    totalSold,
  };
}

export async function createProduct(data: {
  product_code: string;
  name: string;
  barcode?: string;
  sku?: string;
  initial_stock: number;
  unit_price: number;
}) {
  const nextNum = mockProducts.length + 1;
  const barcode = data.barcode || `89010010${String(nextNum).padStart(4, '0')}`;
  const newProd: RecolteProduct = {
    id: `prod-${Date.now()}`,
    product_code: data.product_code.toUpperCase().trim(),
    name: data.name.trim(),
    barcode,
    sku: (data.sku || data.product_code).toUpperCase().trim(),
    initial_stock: Number(data.initial_stock),
    unit_price: Number(data.unit_price),
    is_active: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  mockProducts.unshift(newProd);
  return enrichProductWithStock(newProd);
}

export async function updateProduct(
  id: string,
  data: Partial<Omit<RecolteProduct, 'id' | 'created_at'>>
) {
  const idx = mockProducts.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error('Product not found');

  mockProducts[idx] = {
    ...mockProducts[idx],
    ...data,
    updated_at: new Date().toISOString(),
  };

  return enrichProductWithStock(mockProducts[idx]);
}

export async function deleteProduct(id: string) {
  const hasPurchases = mockPurchaseItems.some((it) => it.product_id === id);
  if (hasPurchases) {
    throw new Error('Cannot delete this product because it has recorded purchases in the directory.');
  }

  mockProducts = mockProducts.filter((p) => p.id !== id);
  return true;
}

// -------------------------------------------------------------
// CUSTOMERS SERVICE
// -------------------------------------------------------------
export async function getCustomers(options?: { search?: string; startDate?: string; endDate?: string }) {
  let list = [...mockCustomers];

  if (options?.search) {
    const q = options.search.toLowerCase().trim();
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.customer_code.toLowerCase().includes(q) ||
        c.phone.includes(q)
    );
  }

  if (options?.startDate) {
    list = list.filter((c) => c.created_at.slice(0, 10) >= options.startDate!);
  }
  if (options?.endDate) {
    list = list.filter((c) => c.created_at.slice(0, 10) <= options.endDate!);
  }

  // Calculate customer order aggregates
  const enrichedCustomers = list.map((cust) => {
    const purchases = mockPurchases
      .filter((p) => p.customer_id === cust.id)
      .sort((a, b) => new Date(b.purchased_at).getTime() - new Date(a.purchased_at).getTime());

    const totalSpent = purchases.reduce((sum, p) => sum + p.total_amount, 0);
    const ordersCount = purchases.length;
    const latestPurchase = purchases[0];

    let lastProductsSummary: string | null = null;
    if (latestPurchase) {
      const items = mockPurchaseItems.filter((it) => it.purchase_id === latestPurchase.id);
      const names = items
        .map((it) => {
          const p = mockProducts.find((prod) => prod.id === it.product_id);
          return `${p?.name || 'Product'} (${it.quantity})`;
        })
        .slice(0, 2);
      lastProductsSummary = names.join(', ');
      if (items.length > 2) {
        lastProductsSummary += ` +${items.length - 2} more`;
      }
    }

    return {
      ...cust,
      total_spent: totalSpent,
      orders_count: ordersCount,
      last_purchase_date: latestPurchase ? latestPurchase.purchased_at : null,
      last_products_summary: lastProductsSummary,
    };
  });

  return enrichedCustomers;
}

export async function getCustomerDetails(customerId: string) {
  const customer = mockCustomers.find((c) => c.id === customerId);
  if (!customer) return null;

  const purchases = mockPurchases
    .filter((p) => p.customer_id === customerId)
    .sort((a, b) => new Date(b.purchased_at).getTime() - new Date(a.purchased_at).getTime())
    .map((p) => {
      const items = mockPurchaseItems
        .filter((it) => it.purchase_id === p.id)
        .map((it) => ({
          ...it,
          product: mockProducts.find((prod) => prod.id === it.product_id),
        }));

      const creator = mockAdmins.find((a) => a.id === p.created_by);

      return {
        ...p,
        creator,
        items,
      };
    });

  const lifetimeSpent = purchases.reduce((sum, p) => sum + p.total_amount, 0);
  const totalPurchases = purchases.length;

  return {
    customer,
    lifetimeSpent,
    totalPurchases,
    purchases,
  };
}

export async function createCustomer(data: { name: string; phone: string }) {
  const nextNum = mockCustomers.length + 1;
  const customerCode = `CUST-${String(nextNum).padStart(4, '0')}`;
  const defaultPassword = data.phone.slice(-6);

  const newCust: RecolteCustomer & { password_hash: string } = {
    id: `cust-${Date.now()}`,
    customer_code: customerCode,
    name: data.name.trim(),
    phone: data.phone.trim(),
    must_change_password: true,
    password_hash: bcrypt.hashSync(defaultPassword, 10),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  mockCustomers.unshift(newCust);
  return {
    customer: newCust,
    plainPassword: defaultPassword,
  };
}

export async function deleteCustomer(id: string) {
  const hasPurchases = mockPurchases.some((p) => p.customer_id === id);
  if (hasPurchases) {
    throw new Error('Cannot delete this customer because they have recorded purchases in the directory.');
  }

  mockCustomers = mockCustomers.filter((c) => c.id !== id);
  return true;
}

// -------------------------------------------------------------
// PURCHASES & POS SERVICE
// -------------------------------------------------------------
export async function getPurchases(options?: {
  search?: string;
  startDate?: string;
  endDate?: string;
  customerId?: string;
}) {
  let list = [...mockPurchases];

  if (options?.customerId) {
    list = list.filter((p) => p.customer_id === options.customerId);
  }

  if (options?.startDate) {
    list = list.filter((p) => p.purchased_at.slice(0, 10) >= options.startDate!);
  }
  if (options?.endDate) {
    list = list.filter((p) => p.purchased_at.slice(0, 10) <= options.endDate!);
  }

  const enriched = list
    .map((p) => {
      const customer = mockCustomers.find((c) => c.id === p.customer_id);
      const items = mockPurchaseItems
        .filter((it) => it.purchase_id === p.id)
        .map((it) => ({
          ...it,
          product: mockProducts.find((prod) => prod.id === it.product_id),
        }));
      const creator = mockAdmins.find((a) => a.id === p.created_by);

      return {
        ...p,
        customer,
        creator,
        items,
      };
    })
    .sort((a, b) => new Date(b.purchased_at).getTime() - new Date(a.purchased_at).getTime());

  if (options?.search) {
    const q = options.search.toLowerCase().trim();
    return enriched.filter(
      (p) =>
        p.purchase_code.toLowerCase().includes(q) ||
        p.customer?.name.toLowerCase().includes(q) ||
        p.customer?.phone.includes(q) ||
        p.customer?.customer_code.toLowerCase().includes(q) ||
        p.notes?.toLowerCase().includes(q)
    );
  }

  return enriched;
}

export async function getPurchaseById(id: string) {
  const p = mockPurchases.find((item) => item.id === id);
  if (!p) return null;

  const customer = mockCustomers.find((c) => c.id === p.customer_id);
  const items = mockPurchaseItems
    .filter((it) => it.purchase_id === p.id)
    .map((it) => ({
      ...it,
      product: mockProducts.find((prod) => prod.id === it.product_id),
    }));
  const creator = mockAdmins.find((a) => a.id === p.created_by);

  return {
    ...p,
    customer,
    creator,
    items,
  };
}

export function getAvailableStockForProduct(productId: string, editingPurchaseId?: string): number {
  const prod = mockProducts.find((p) => p.id === productId);
  if (!prod) return 0;

  // Base stock = initial_stock - all items sold
  const sold = mockPurchaseItems
    .filter((it) => it.product_id === productId)
    .reduce((sum, it) => sum + it.quantity, 0);

  let available = Math.max(0, prod.initial_stock - sold);

  // If editing an existing purchase, credit back whatever quantity this purchase currently holds for this product
  if (editingPurchaseId) {
    const heldByThisPurchase = mockPurchaseItems
      .filter((it) => it.purchase_id === editingPurchaseId && it.product_id === productId)
      .reduce((sum, it) => sum + it.quantity, 0);
    available += heldByThisPurchase;
  }

  return available;
}

export async function recordPurchase(data: {
  customer_id: string;
  purchased_at: string;
  notes?: string;
  created_by?: string;
  items: { product_id: string; quantity: number }[];
}) {
  if (!data.items || data.items.length === 0) {
    throw new Error('Please add at least one line item.');
  }

  // Validate quantities and stock
  for (const item of data.items) {
    if (!item.product_id) {
      throw new Error('Please select a product for all line items.');
    }
    if (!item.quantity || item.quantity <= 0) {
      throw new Error('Quantity must be at least 1 bottle. 0-quantity cannot be recorded.');
    }

    const available = getAvailableStockForProduct(item.product_id);
    if (item.quantity > available) {
      const prod = mockProducts.find((p) => p.id === item.product_id);
      throw new Error(
        `Quantity (${item.quantity}) exceeds available stock (${available}) for ${prod?.name || 'product'}.`
      );
    }
  }

  const nextNum = mockPurchases.length + 1;
  const purchaseCode = `PUR-${String(nextNum).padStart(4, '0')}`;
  const purchaseId = `pur-${Date.now()}`;

  let totalAmount = 0;
  const newItems: RecoltePurchaseItem[] = [];

  for (const item of data.items) {
    const prod = mockProducts.find((p) => p.id === item.product_id)!;
    const subtotal = prod.unit_price * item.quantity;
    totalAmount += subtotal;

    newItems.push({
      id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      purchase_id: purchaseId,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: prod.unit_price,
      subtotal,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  const newPurchase: RecoltePurchase = {
    id: purchaseId,
    purchase_code: purchaseCode,
    customer_id: data.customer_id,
    purchased_at: data.purchased_at || new Date().toISOString(),
    total_amount: totalAmount,
    notes: data.notes || null,
    created_by: data.created_by || 'adm-001',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  mockPurchases.unshift(newPurchase);
  mockPurchaseItems.push(...newItems);

  return newPurchase;
}

export async function updatePurchase(
  purchaseId: string,
  data: {
    customer_id: string;
    purchased_at: string;
    notes?: string;
    items: { product_id: string; quantity: number }[];
  }
) {
  const purchase = mockPurchases.find((p) => p.id === purchaseId);
  if (!purchase) throw new Error('Purchase not found');

  if (!data.items || data.items.length === 0) {
    throw new Error('Please add at least one line item.');
  }

  // Validate quantities against available stock (crediting back this purchase's current quantities)
  for (const item of data.items) {
    if (!item.product_id) {
      throw new Error('Please select a product for all line items.');
    }
    if (!item.quantity || item.quantity <= 0) {
      throw new Error('Quantity must be at least 1 bottle. 0-quantity cannot be recorded.');
    }

    const available = getAvailableStockForProduct(item.product_id, purchaseId);
    if (item.quantity > available) {
      const prod = mockProducts.find((p) => p.id === item.product_id);
      throw new Error(
        `Quantity (${item.quantity}) exceeds available stock (${available}) for ${prod?.name || 'product'}.`
      );
    }
  }

  // Remove existing items for this purchase
  mockPurchaseItems = mockPurchaseItems.filter((it) => it.purchase_id !== purchaseId);

  let totalAmount = 0;
  const newItems: RecoltePurchaseItem[] = [];

  for (const item of data.items) {
    const prod = mockProducts.find((p) => p.id === item.product_id)!;
    const subtotal = prod.unit_price * item.quantity;
    totalAmount += subtotal;

    newItems.push({
      id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      purchase_id: purchaseId,
      product_id: item.product_id,
      quantity: item.quantity,
      unit_price: prod.unit_price,
      subtotal,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
  }

  mockPurchaseItems.push(...newItems);

  // Update purchase record
  purchase.customer_id = data.customer_id;
  purchase.purchased_at = data.purchased_at;
  purchase.notes = data.notes || null;
  purchase.total_amount = totalAmount;
  purchase.updated_at = new Date().toISOString();

  return purchase;
}

export async function deletePurchase(id: string) {
  mockPurchases = mockPurchases.filter((p) => p.id !== id);
  mockPurchaseItems = mockPurchaseItems.filter((it) => it.purchase_id !== id);
  return true;
}

// -------------------------------------------------------------
// SETTINGS & ADMIN MANAGEMENT SERVICE
// -------------------------------------------------------------
export async function getAdmins() {
  return mockAdmins.map(({ password_hash: _, ...admin }) => admin);
}

export async function updateAdminProfile(id: string, data: { name: string; email: string }) {
  const admin = mockAdmins.find((a) => a.id === id);
  if (!admin) throw new Error('Admin not found');

  const existingEmail = mockAdmins.find((a) => a.email.toLowerCase() === data.email.toLowerCase() && a.id !== id);
  if (existingEmail) throw new Error('This email address is already in use by another admin.');

  admin.name = data.name.trim();
  admin.email = data.email.toLowerCase().trim();
  admin.updated_at = new Date().toISOString();

  return admin;
}

export async function updateAdminPassword(id: string, currentPass: string, newPass: string) {
  const admin = mockAdmins.find((a) => a.id === id);
  if (!admin) throw new Error('Admin not found');

  const isValid = bcrypt.compareSync(currentPass, admin.password_hash);
  if (!isValid) throw new Error('The current password provided is incorrect.');

  if (newPass.length < 6) throw new Error('The new password must be at least 6 characters.');

  admin.password_hash = bcrypt.hashSync(newPass, 10);
  admin.updated_at = new Date().toISOString();

  return true;
}

export async function updateCustomerPassword(id: string, currentPass: string, newPass: string) {
  const cust = mockCustomers.find((c) => c.id === id);
  if (!cust) throw new Error('Customer not found');

  const isValid = bcrypt.compareSync(currentPass, cust.password_hash);
  if (!isValid) throw new Error('The current password provided is incorrect.');

  if (newPass.length < 6) throw new Error('The new password must be at least 6 characters.');

  cust.password_hash = bcrypt.hashSync(newPass, 10);
  cust.must_change_password = false;
  cust.updated_at = new Date().toISOString();

  return true;
}
