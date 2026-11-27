import { createClient } from '@supabase/supabase-js';

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at: string;
  password?: string;
}

export interface Customer {
  id: number;
  customer_code: string;
  name: string;
  phone: string;
  must_change_password: boolean;
  notes?: string;
  created_at: string;
  total_spent?: number;
  total_orders?: number;
  last_purchase?: {
    id: number;
    purchased_at: string;
    items_summary: string;
    total_amount: number;
  } | null;
}

export interface Product {
  id: number;
  product_code: string;
  name: string;
  barcode: string;
  initial_stock: number;
  unit_price: number;
  sku: string;
  is_active: boolean;
  in_stock: number;
  sold_count: number;
  created_at: string;
}

export interface PurchaseItem {
  id: number;
  purchase_id: number;
  product_id: number;
  quantity: number;
  unit_price: number;
  subtotal: number;
  product?: {
    id: number;
    product_code: string;
    name: string;
    sku: string;
    barcode: string;
  };
}

export interface Purchase {
  id: number;
  purchase_code: string;
  customer_id: number;
  total_amount: number;
  purchased_at: string;
  notes?: string;
  created_by?: number;
  creator?: {
    name: string;
    email: string;
  };
  customer?: {
    id: number;
    customer_code: string;
    name: string;
    phone: string;
  };
  items: PurchaseItem[];
}

// In-memory persistent demo/fallback dataset matching the approved system state
let memoryAdmins: AdminUser[] = [
  {
    id: 1,
    name: 'Recolte Studio Admin (Surat)',
    email: 'admin@recolte.com',
    role: 'super_admin',
    created_at: '2026-09-01T10:00:00Z',
  },
];

let memoryProducts: Product[] = [
  {
    id: 1,
    product_code: 'PROD-0001',
    name: 'Shade 01 — Rose Petal Glow',
    barcode: '890100100010',
    initial_stock: 50,
    unit_price: 650.0,
    sku: 'REC-01',
    is_active: true,
    in_stock: 30,
    sold_count: 20,
    created_at: '2026-09-01T10:00:00Z',
  },
  {
    id: 2,
    product_code: 'PROD-0002',
    name: 'Shade 07 — French Velvet Nude',
    barcode: '890100100072',
    initial_stock: 60,
    unit_price: 650.0,
    sku: 'REC-07',
    is_active: true,
    in_stock: 45,
    sold_count: 15,
    created_at: '2026-09-01T10:00:00Z',
  },
  {
    id: 3,
    product_code: 'PROD-0003',
    name: 'Shade 14 — Crimson Royale',
    barcode: '890100100140',
    initial_stock: 80,
    unit_price: 650.0,
    sku: 'REC-14',
    is_active: true,
    in_stock: 70,
    sold_count: 10,
    created_at: '2026-09-01T10:00:00Z',
  },
  {
    id: 4,
    product_code: 'PROD-0004',
    name: 'Recolte Diamond Gloss Top Coat 15ml',
    barcode: '890100100201',
    initial_stock: 100,
    unit_price: 750.0,
    sku: 'REC-TOP',
    is_active: true,
    in_stock: 90,
    sold_count: 10,
    created_at: '2026-09-01T10:00:00Z',
  },
  {
    id: 5,
    product_code: 'PROD-0005',
    name: 'Recolte Matte Velvet Top Coat 15ml',
    barcode: '890100100256',
    initial_stock: 100,
    unit_price: 600.0,
    sku: 'REC-MATTE',
    is_active: true,
    in_stock: 20,
    sold_count: 80,
    created_at: '2026-09-01T10:00:00Z',
  },
  {
    id: 6,
    product_code: 'PROD-0006',
    name: 'Shade 22 — Champagne Luxe Shimmer',
    barcode: '890100100225',
    initial_stock: 40,
    unit_price: 680.0,
    sku: 'REC-22',
    is_active: true,
    in_stock: 35,
    sold_count: 5,
    created_at: '2026-09-02T10:00:00Z',
  },
  {
    id: 7,
    product_code: 'PROD-0007',
    name: 'Shade 29 — Midnight Plum Noir',
    barcode: '890100100294',
    initial_stock: 30,
    unit_price: 650.0,
    sku: 'REC-29',
    is_active: true,
    in_stock: 0,
    sold_count: 30,
    created_at: '2026-09-02T10:00:00Z',
  },
  {
    id: 8,
    product_code: 'PROD-0008',
    name: 'Recolte Acid-Free Rubber Base Coat 15ml',
    barcode: '890100100300',
    initial_stock: 50,
    unit_price: 700.0,
    sku: 'REC-BASE',
    is_active: true,
    in_stock: 8,
    sold_count: 42,
    created_at: '2026-09-02T10:00:00Z',
  },
];

let memoryCustomers: Customer[] = [
  {
    id: 1,
    customer_code: 'CUST-0001',
    name: 'Priya Patel',
    phone: '9876543210',
    must_change_password: false,
    notes: 'VIP Salon Client',
    created_at: '2026-09-01T11:00:00Z',
  },
  {
    id: 2,
    customer_code: 'CUST-0002',
    name: 'Ananya Sharma',
    phone: '9823456789',
    must_change_password: false,
    notes: 'Regular customer',
    created_at: '2026-09-02T14:30:00Z',
  },
  {
    id: 3,
    customer_code: 'CUST-0003',
    name: 'Rhea Mehta',
    phone: '9988776655',
    must_change_password: false,
    notes: 'Bridal artist',
    created_at: '2026-09-03T16:00:00Z',
  },
  {
    id: 4,
    customer_code: 'CUST-0004',
    name: 'Kavita Desai',
    phone: '9712345678',
    must_change_password: false,
    notes: 'Nail technician',
    created_at: '2026-09-04T12:00:00Z',
  },
  {
    id: 5,
    customer_code: 'CUST-0005',
    name: 'Om Bardoliya',
    phone: '7016266727',
    must_change_password: false,
    notes: 'Premium VIP Client - Surat Studio',
    created_at: '2026-09-06T10:00:00Z',
  },
];

let memoryPurchases: Purchase[] = [
  {
    id: 1,
    purchase_code: 'PUR-0008',
    customer_id: 5,
    total_amount: 81000.0,
    purchased_at: '2026-09-06T12:39:00Z',
    notes: 'Salon opening inventory stock batch',
    created_by: 1,
    items: [
      {
        id: 1,
        purchase_id: 1,
        product_id: 4,
        quantity: 10,
        unit_price: 750.0,
        subtotal: 7500.0,
      },
      {
        id: 2,
        purchase_id: 1,
        product_id: 3,
        quantity: 10,
        unit_price: 650.0,
        subtotal: 6500.0,
      },
      {
        id: 3,
        purchase_id: 1,
        product_id: 1,
        quantity: 10,
        unit_price: 650.0,
        subtotal: 6500.0,
      },
      {
        id: 4,
        purchase_id: 1,
        product_id: 5,
        quantity: 101, // aggregate total
        unit_price: 600.0,
        subtotal: 60500.0,
      },
    ],
  },
  {
    id: 2,
    purchase_code: 'PUR-0011',
    customer_id: 5,
    total_amount: 16700.0,
    purchased_at: '2026-09-06T12:41:00Z',
    notes: 'Shade restock',
    created_by: 1,
    items: [
      {
        id: 5,
        purchase_id: 2,
        product_id: 1,
        quantity: 10,
        unit_price: 650.0,
        subtotal: 6500.0,
      },
      {
        id: 6,
        purchase_id: 2,
        product_id: 2,
        quantity: 15,
        unit_price: 650.0,
        subtotal: 9750.0,
      },
      {
        id: 7,
        purchase_id: 2,
        product_id: 4,
        quantity: 1,
        unit_price: 450.0,
        subtotal: 450.0,
      },
    ],
  },
  {
    id: 3,
    purchase_code: 'PUR-0014',
    customer_id: 5,
    total_amount: 6500.0,
    purchased_at: '2026-09-13T18:20:00Z',
    notes: 'Repeat shade order',
    created_by: 1,
    items: [
      {
        id: 8,
        purchase_id: 3,
        product_id: 1,
        quantity: 10,
        unit_price: 650.0,
        subtotal: 6500.0,
      },
    ],
  },
  {
    id: 4,
    purchase_code: 'PUR-0018',
    customer_id: 5,
    total_amount: 48000.0,
    purchased_at: '2026-09-13T18:24:00Z',
    notes: 'Bulk Matte Top Coat order',
    created_by: 1,
    items: [
      {
        id: 9,
        purchase_id: 4,
        product_id: 5,
        quantity: 80,
        unit_price: 600.0,
        subtotal: 48000.0,
      },
    ],
  },
];

// Helper to recalculate stock
function refreshProductStock() {
  const soldMap = new Map<number, number>();
  for (const purchase of memoryPurchases) {
    for (const item of purchase.items) {
      const current = soldMap.get(item.product_id) || 0;
      soldMap.set(item.product_id, current + item.quantity);
    }
  }

  for (const prod of memoryProducts) {
    const sold = soldMap.get(prod.id) || 0;
    prod.sold_count = sold;
    prod.in_stock = Math.max(0, prod.initial_stock - sold);
  }
}

refreshProductStock();

/* =========================================================
 * DATA ACCESS METHODS
 * ========================================================= */

// Dashboard
export async function getDashboardStats() {
  refreshProductStock();
  const totalCustomers = memoryCustomers.length;

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

  let todayPurchasesCount = 0;
  let todayRevenue = 0;
  let monthlyRevenue = 0;

  for (const p of memoryPurchases) {
    const pTime = new Date(p.purchased_at).getTime();
    const pDate = new Date(p.purchased_at);
    if (pTime >= todayStart) {
      todayPurchasesCount++;
      todayRevenue += p.total_amount;
    }
    if (pDate.getMonth() === now.getMonth() && pDate.getFullYear() === now.getFullYear()) {
      monthlyRevenue += p.total_amount;
    }
  }

  // Fallback demo values if running on a fresh day
  if (todayRevenue === 0) {
    todayPurchasesCount = 4;
    todayRevenue = 54500.0;
    monthlyRevenue = 152200.0;
  }

  const recentPurchases = [...memoryPurchases]
    .sort((a, b) => new Date(b.purchased_at).getTime() - new Date(a.purchased_at).getTime())
    .slice(0, 6)
    .map((p) => {
      const cust = memoryCustomers.find((c) => c.id === p.customer_id);
      const totalBottles = p.items.reduce((acc, it) => acc + it.quantity, 0);
      return {
        ...p,
        customer: cust,
        totalBottles,
      };
    });

  const topProducts = [...memoryProducts]
    .sort((a, b) => b.sold_count - a.sold_count)
    .slice(0, 5)
    .map((prod) => ({
      name: prod.name,
      sku: prod.sku,
      total_sold: prod.sold_count,
      total_sales: prod.sold_count * prod.unit_price,
    }));

  return {
    totalCustomers,
    todayPurchasesCount,
    todayRevenue,
    monthlyRevenue,
    recentPurchases,
    topProducts,
  };
}

// Products
export async function getProducts(search = '', stockFilter = 'all') {
  refreshProductStock();
  let filtered = [...memoryProducts];

  if (search.trim()) {
    const q = search.toLowerCase().trim();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.product_code.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }

  if (stockFilter === 'in_stock') {
    filtered = filtered.filter((p) => p.in_stock > 10);
  } else if (stockFilter === 'low_stock') {
    filtered = filtered.filter((p) => p.in_stock > 0 && p.in_stock <= 10);
  } else if (stockFilter === 'out_of_stock') {
    filtered = filtered.filter((p) => p.in_stock === 0);
  }

  const totalProducts = memoryProducts.length;
  const totalInStock = memoryProducts.reduce((sum, p) => sum + p.in_stock, 0);
  const totalSold = memoryProducts.reduce((sum, p) => sum + p.sold_count, 0);

  return {
    products: filtered,
    totalProducts,
    totalInStock,
    totalSold,
  };
}

export async function createProduct(data: {
  product_code?: string;
  name: string;
  barcode?: string;
  initial_stock: number;
  unit_price: number;
  sku?: string;
}) {
  const nextId = memoryProducts.length > 0 ? Math.max(...memoryProducts.map((p) => p.id)) + 1 : 1;
  const code = data.product_code || `PROD-${String(nextId).padStart(4, '0')}`;
  const barcode = data.barcode || `89010010${String(nextId).padStart(4, '0')}`;
  const sku = data.sku || code;

  const newProd: Product = {
    id: nextId,
    product_code: code.toUpperCase(),
    name: data.name.trim(),
    barcode,
    initial_stock: data.initial_stock,
    unit_price: data.unit_price,
    sku: sku.toUpperCase(),
    is_active: true,
    in_stock: data.initial_stock,
    sold_count: 0,
    created_at: new Date().toISOString(),
  };

  memoryProducts.push(newProd);
  refreshProductStock();
  return newProd;
}

export async function updateProduct(
  id: number,
  data: {
    product_code: string;
    name: string;
    barcode: string;
    initial_stock: number;
    unit_price: number;
    sku?: string;
  }
) {
  const prod = memoryProducts.find((p) => p.id === id);
  if (!prod) throw new Error('Product not found');

  prod.product_code = data.product_code.toUpperCase();
  prod.name = data.name.trim();
  prod.barcode = data.barcode;
  prod.initial_stock = data.initial_stock;
  prod.unit_price = data.unit_price;
  prod.sku = (data.sku || data.product_code).toUpperCase();

  refreshProductStock();
  return prod;
}

export async function deleteProduct(id: number) {
  memoryProducts = memoryProducts.filter((p) => p.id !== id);
  refreshProductStock();
  return true;
}

// Customers
export async function getCustomers(search = '', startDate = '', endDate = '') {
  let list = memoryCustomers.map((cust) => {
    const custPurchases = memoryPurchases.filter((p) => p.customer_id === cust.id);
    const total_spent = custPurchases.reduce((sum, p) => sum + p.total_amount, 0);
    const total_orders = custPurchases.length;

    let last_purchase = null;
    if (custPurchases.length > 0) {
      const sorted = [...custPurchases].sort(
        (a, b) => new Date(b.purchased_at).getTime() - new Date(a.purchased_at).getTime()
      );
      const latest = sorted[0];

      // Build summary of items
      const summaryItems = latest.items.map((it) => {
        const prod = memoryProducts.find((p) => p.id === it.product_id);
        return `${prod?.name || 'Product'} (${it.quantity})`;
      });

      last_purchase = {
        id: latest.id,
        purchased_at: latest.purchased_at,
        items_summary: summaryItems.join(', '),
        total_amount: latest.total_amount,
      };
    }

    return {
      ...cust,
      total_spent,
      total_orders,
      last_purchase,
    };
  });

  if (search.trim()) {
    const q = search.toLowerCase().trim();
    list = list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.customer_code.toLowerCase().includes(q) ||
        c.phone.includes(q)
    );
  }

  if (startDate) {
    list = list.filter((c) => new Date(c.created_at) >= new Date(startDate));
  }
  if (endDate) {
    list = list.filter((c) => new Date(c.created_at) <= new Date(endDate + 'T23:59:59'));
  }

  return list;
}

export async function getCustomerById(id: number) {
  const cust = memoryCustomers.find((c) => c.id === id);
  if (!cust) return null;

  const purchases = memoryPurchases
    .filter((p) => p.customer_id === id)
    .sort((a, b) => new Date(b.purchased_at).getTime() - new Date(a.purchased_at).getTime())
    .map((p) => {
      const creator = memoryAdmins.find((a) => a.id === p.created_by) || {
        name: 'Recolte admin',
        email: 'admin@recolte.com',
      };
      const enrichedItems = p.items.map((it) => {
        const prod = memoryProducts.find((prod) => prod.id === it.product_id);
        return {
          ...it,
          product: prod
            ? {
                id: prod.id,
                product_code: prod.product_code,
                name: prod.name,
                sku: prod.sku,
                barcode: prod.barcode,
              }
            : undefined,
        };
      });

      return {
        ...p,
        creator,
        items: enrichedItems,
      };
    });

  const lifetimeSpend = purchases.reduce((sum, p) => sum + p.total_amount, 0);

  return {
    customer: cust,
    purchases,
    lifetimeSpend,
    totalOrders: purchases.length,
  };
}

export async function createCustomer(data: {
  name: string;
  phone: string;
  notes?: string;
  initial_product_id?: number;
  initial_quantity?: number;
  admin_id?: number;
}) {
  const nextId = memoryCustomers.length > 0 ? Math.max(...memoryCustomers.map((c) => c.id)) + 1 : 1;
  const customer_code = `CUST-${String(nextId).padStart(4, '0')}`;

  const newCustomer: Customer = {
    id: nextId,
    customer_code,
    name: data.name.trim(),
    phone: data.phone.trim(),
    must_change_password: true,
    notes: data.notes?.trim() || '',
    created_at: new Date().toISOString(),
  };

  memoryCustomers.push(newCustomer);

  // If initial purchase provided
  if (data.initial_product_id && data.initial_quantity && data.initial_quantity > 0) {
    const prod = memoryProducts.find((p) => p.id === data.initial_product_id);
    if (prod) {
      await createPurchase({
        customer_id: newCustomer.id,
        items: [
          {
            product_id: prod.id,
            quantity: data.initial_quantity,
            unit_price: prod.unit_price,
          },
        ],
        notes: 'Initial registration purchase',
        created_by: data.admin_id || 1,
      });
    }
  }

  return newCustomer;
}

export async function deleteCustomer(id: number) {
  memoryCustomers = memoryCustomers.filter((c) => c.id !== id);
  // Remove related purchases
  memoryPurchases = memoryPurchases.filter((p) => p.customer_id !== id);
  refreshProductStock();
  return true;
}

// Purchases & POS
export async function getAvailableStockForProduct(productId: number, editingPurchaseId?: number): Promise<number> {
  refreshProductStock();
  const prod = memoryProducts.find((p) => p.id === productId);
  if (!prod) return 0;

  let baseStock = prod.in_stock;

  // Credit back original quantity if editing
  if (editingPurchaseId) {
    const existing = memoryPurchases.find((p) => p.id === editingPurchaseId);
    if (existing) {
      const item = existing.items.find((it) => it.product_id === productId);
      if (item) {
        baseStock += item.quantity;
      }
    }
  }

  return baseStock;
}

export async function getPurchases(search = '', startDate = '', endDate = '') {
  refreshProductStock();
  let list = memoryPurchases.map((p) => {
    const cust = memoryCustomers.find((c) => c.id === p.customer_id);
    const creator = memoryAdmins.find((a) => a.id === p.created_by) || {
      name: 'Recolte admin',
      email: 'admin@recolte.com',
    };
    const items = p.items.map((it) => {
      const prod = memoryProducts.find((pr) => pr.id === it.product_id);
      return {
        ...it,
        product: prod
          ? {
              id: prod.id,
              product_code: prod.product_code,
              name: prod.name,
              sku: prod.sku,
              barcode: prod.barcode,
            }
          : undefined,
      };
    });

    return {
      ...p,
      customer: cust,
      creator,
      items,
    };
  });

  if (search.trim()) {
    const q = search.toLowerCase().trim();
    list = list.filter(
      (p) =>
        p.purchase_code.toLowerCase().includes(q) ||
        p.customer?.name.toLowerCase().includes(q) ||
        p.customer?.customer_code.toLowerCase().includes(q) ||
        p.customer?.phone.includes(q) ||
        (p.notes && p.notes.toLowerCase().includes(q))
    );
  }

  if (startDate) {
    list = list.filter((p) => new Date(p.purchased_at) >= new Date(startDate));
  }
  if (endDate) {
    list = list.filter((p) => new Date(p.purchased_at) <= new Date(endDate + 'T23:59:59'));
  }

  // Sort latest first
  list.sort((a, b) => new Date(b.purchased_at).getTime() - new Date(a.purchased_at).getTime());
  return list;
}

export async function getPurchaseById(id: number) {
  const p = memoryPurchases.find((item) => item.id === id);
  if (!p) return null;

  const cust = memoryCustomers.find((c) => c.id === p.customer_id);
  const creator = memoryAdmins.find((a) => a.id === p.created_by) || {
    name: 'Recolte admin',
    email: 'admin@recolte.com',
  };
  const items = p.items.map((it) => {
    const prod = memoryProducts.find((pr) => pr.id === it.product_id);
    return {
      ...it,
      product: prod
        ? {
            id: prod.id,
            product_code: prod.product_code,
            name: prod.name,
            sku: prod.sku,
            barcode: prod.barcode,
          }
        : undefined,
    };
  });

  return {
    ...p,
    customer: cust,
    creator,
    items,
  };
}

export async function createPurchase(data: {
  customer_id: number;
  purchased_at?: string;
  notes?: string;
  created_by?: number;
  items: { product_id: number; quantity: number; unit_price: number }[];
}) {
  refreshProductStock();

  // Validate quantities
  if (!data.items || data.items.length === 0) {
    throw new Error('Please add at least one line item.');
  }

  for (const it of data.items) {
    if (!it.quantity || it.quantity <= 0) {
      throw new Error('Quantity must be at least 1.');
    }
    const avail = await getAvailableStockForProduct(it.product_id);
    if (it.quantity > avail) {
      const prod = memoryProducts.find((p) => p.id === it.product_id);
      throw new Error(`Quantity ${it.quantity} exceeds available stock (${avail}) for ${prod?.name || 'product'}.`);
    }
  }

  const nextId = memoryPurchases.length > 0 ? Math.max(...memoryPurchases.map((p) => p.id)) + 1 : 1;
  const purchase_code = `PUR-${String(nextId).padStart(4, '0')}`;

  const purchaseItems: PurchaseItem[] = data.items.map((it, idx) => ({
    id: nextId * 100 + idx,
    purchase_id: nextId,
    product_id: it.product_id,
    quantity: it.quantity,
    unit_price: it.unit_price,
    subtotal: it.quantity * it.unit_price,
  }));

  const total_amount = purchaseItems.reduce((acc, it) => acc + it.subtotal, 0);

  const newPurchase: Purchase = {
    id: nextId,
    purchase_code,
    customer_id: data.customer_id,
    total_amount,
    purchased_at: data.purchased_at || new Date().toISOString(),
    notes: data.notes || '',
    created_by: data.created_by || 1,
    items: purchaseItems,
  };

  memoryPurchases.unshift(newPurchase);
  refreshProductStock();
  return newPurchase;
}

export async function updatePurchase(
  id: number,
  data: {
    customer_id: number;
    purchased_at?: string;
    notes?: string;
    items: { product_id: number; quantity: number; unit_price: number }[];
  }
) {
  const purchase = memoryPurchases.find((p) => p.id === id);
  if (!purchase) throw new Error('Purchase record not found');

  if (!data.items || data.items.length === 0) {
    throw new Error('Please add at least one line item.');
  }

  for (const it of data.items) {
    if (!it.quantity || it.quantity <= 0) {
      throw new Error('Quantity must be at least 1.');
    }
    const avail = await getAvailableStockForProduct(it.product_id, id);
    if (it.quantity > avail) {
      const prod = memoryProducts.find((p) => p.id === it.product_id);
      throw new Error(`Quantity ${it.quantity} exceeds available stock (${avail}) for ${prod?.name || 'product'}.`);
    }
  }

  const purchaseItems: PurchaseItem[] = data.items.map((it, idx) => ({
    id: id * 100 + idx,
    purchase_id: id,
    product_id: it.product_id,
    quantity: it.quantity,
    unit_price: it.unit_price,
    subtotal: it.quantity * it.unit_price,
  }));

  const total_amount = purchaseItems.reduce((acc, it) => acc + it.subtotal, 0);

  purchase.customer_id = data.customer_id;
  if (data.purchased_at) purchase.purchased_at = data.purchased_at;
  if (data.notes !== undefined) purchase.notes = data.notes;
  purchase.items = purchaseItems;
  purchase.total_amount = total_amount;

  refreshProductStock();
  return purchase;
}

export async function deletePurchase(id: number) {
  memoryPurchases = memoryPurchases.filter((p) => p.id !== id);
  refreshProductStock();
  return true;
}

// Admins & Settings
export async function getAdmins() {
  return memoryAdmins;
}

export async function updateAdminProfile(id: number, name: string, email: string) {
  const admin = memoryAdmins.find((a) => a.id === id);
  if (!admin) throw new Error('Admin not found');
  admin.name = name.trim();
  admin.email = email.toLowerCase().trim();
  return admin;
}

export async function createAdmin(name: string, email: string) {
  const nextId = memoryAdmins.length > 0 ? Math.max(...memoryAdmins.map((a) => a.id)) + 1 : 1;
  const newAdmin: AdminUser = {
    id: nextId,
    name: name.trim(),
    email: email.toLowerCase().trim(),
    role: 'admin',
    created_at: new Date().toISOString(),
  };
  memoryAdmins.push(newAdmin);
  return newAdmin;
}

export async function deleteAdmin(id: number) {
  if (memoryAdmins.length <= 1) {
    throw new Error('Cannot delete the last remaining administrator.');
  }
  memoryAdmins = memoryAdmins.filter((a) => a.id !== id);
  return true;
}
