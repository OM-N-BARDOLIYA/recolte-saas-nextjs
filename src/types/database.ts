export interface RecolteAdmin {
  id: string;
  name: string;
  email: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface RecolteCustomer {
  id: string;
  customer_code: string;
  name: string;
  phone: string;
  must_change_password: boolean;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
  total_spent?: number;
  orders_count?: number;
  last_purchase_date?: string | null;
  last_products_summary?: string | null;
}

export interface RecolteProduct {
  id: string;
  product_code: string;
  name: string;
  sku: string;
  barcode: string;
  unit_price: number;
  initial_stock: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  sold_count?: number;
  in_stock?: number;
}

export interface RecoltePurchase {
  id: string;
  purchase_code: string;
  customer_id: string;
  purchased_at: string;
  total_amount: number;
  notes?: string | null;
  created_by?: string | null;
  created_at: string;
  updated_at: string;
  customer?: RecolteCustomer;
  creator?: RecolteAdmin;
  items?: RecoltePurchaseItem[];
}

export interface RecoltePurchaseItem {
  id: string;
  purchase_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
  created_at: string;
  updated_at: string;
  product?: RecolteProduct;
}

export interface SessionUser {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  customer_code?: string;
  role: 'admin' | 'customer';
  must_change_password?: boolean;
}
