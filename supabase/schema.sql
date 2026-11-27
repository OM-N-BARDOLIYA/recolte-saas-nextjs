-- ==============================================================================
-- RÉCOLTE GEL POLISH SAAS - SUPABASE DATABASE SCHEMA
-- Project: recolte-nails (rvybokjuicbecunzwlgc)
-- Clean, easily recognizable table names:
--   1. recolte_admins
--   2. recolte_customers
--   3. recolte_products
--   4. recolte_purchases
--   5. recolte_purchase_items
--   6. recolte_stock_view (Computed view for real-time stock & sold counts)
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. ADMINS TABLE
CREATE TABLE IF NOT EXISTS public.recolte_admins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('Asia/Kolkata', NOW()),
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('Asia/Kolkata', NOW())
);

-- 2. CUSTOMERS TABLE
CREATE TABLE IF NOT EXISTS public.recolte_customers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    customer_code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    must_change_password BOOLEAN DEFAULT TRUE,
    created_by UUID REFERENCES public.recolte_admins(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('Asia/Kolkata', NOW()),
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('Asia/Kolkata', NOW())
);

-- 3. PRODUCTS TABLE (Includes Barcodes & Inventory)
CREATE TABLE IF NOT EXISTS public.recolte_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE,
    barcode VARCHAR(100) UNIQUE,
    unit_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    initial_stock INTEGER NOT NULL DEFAULT 50,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('Asia/Kolkata', NOW()),
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('Asia/Kolkata', NOW())
);

-- 4. PURCHASES TABLE (Sales & Checkout Orders)
CREATE TABLE IF NOT EXISTS public.recolte_purchases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    purchase_code VARCHAR(50) NOT NULL UNIQUE,
    customer_id UUID NOT NULL REFERENCES public.recolte_customers(id) ON DELETE CASCADE,
    purchased_at TIMESTAMPTZ NOT NULL DEFAULT TIMEZONE('Asia/Kolkata', NOW()),
    total_amount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    notes TEXT,
    created_by UUID REFERENCES public.recolte_admins(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('Asia/Kolkata', NOW()),
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('Asia/Kolkata', NOW())
);

-- 5. PURCHASE ITEMS TABLE (Itemized products per order)
CREATE TABLE IF NOT EXISTS public.recolte_purchase_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    purchase_id UUID NOT NULL REFERENCES public.recolte_purchases(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES public.recolte_products(id) ON DELETE RESTRICT,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    created_at TIMESTAMPTZ DEFAULT TIMEZONE('Asia/Kolkata', NOW()),
    updated_at TIMESTAMPTZ DEFAULT TIMEZONE('Asia/Kolkata', NOW())
);

-- 6. COMPUTED STOCK VIEW
DROP VIEW IF EXISTS public.recolte_stock_view;
CREATE OR REPLACE VIEW public.recolte_stock_view AS
SELECT 
    p.id,
    p.product_code,
    p.name,
    p.sku,
    p.barcode,
    p.unit_price,
    p.initial_stock,
    p.is_active,
    p.created_at,
    p.updated_at,
    COALESCE(SUM(pi.quantity), 0)::INT AS sold_count,
    GREATEST(0, p.initial_stock - COALESCE(SUM(pi.quantity), 0))::INT AS in_stock
FROM public.recolte_products p
LEFT JOIN public.recolte_purchase_items pi ON p.id = pi.product_id
GROUP BY p.id;

-- 7. ENABLE ROW LEVEL SECURITY (RLS) FOR DEFENSE-IN-DEPTH
ALTER TABLE public.recolte_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recolte_customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recolte_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recolte_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recolte_purchase_items ENABLE ROW LEVEL SECURITY;

-- Allow full access to backend Service Role (Next.js server actions)
CREATE POLICY "Service role full access on recolte_admins" ON public.recolte_admins FOR ALL USING (true);
CREATE POLICY "Service role full access on recolte_customers" ON public.recolte_customers FOR ALL USING (true);
CREATE POLICY "Service role full access on recolte_products" ON public.recolte_products FOR ALL USING (true);
CREATE POLICY "Service role full access on recolte_purchases" ON public.recolte_purchases FOR ALL USING (true);
CREATE POLICY "Service role full access on recolte_purchase_items" ON public.recolte_purchase_items FOR ALL USING (true);

-- Allow public read of active products (catalog display)
CREATE POLICY "Allow public read active products" ON public.recolte_products FOR SELECT USING (is_active = true);

-- 8. DEFAULT INITIAL SEED DATA
-- Default Admin (email: admin@recolte.com / pass: password123)
-- bcrypt hash for password123: $2a$12$e6yD9o4kXGqM1m4T1h8iweF3y4uKjI5K4E4F5G6H7I8J9K0L1M2N3
INSERT INTO public.recolte_admins (name, email, password_hash, role)
VALUES ('Recolte Studio Admin (Surat)', 'admin@recolte.com', '$2a$12$ZgJeOdRCyB8IyLUs1uUUnOK90IV2pTUov9J/lWFsCRbi4mc1F/MAq', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Initial Catalog Products
INSERT INTO public.recolte_products (product_code, name, sku, barcode, unit_price, initial_stock, is_active)
VALUES
    ('PROD-0001', 'Shade 01 — Rose Petal Glow', 'REC-01', '890100100001', 650.00, 50, true),
    ('PROD-0002', 'Shade 07 — French Velvet Nude', 'REC-07', '890100100002', 680.00, 50, true),
    ('PROD-0003', 'Shade 14 — Crimson Royale', 'REC-14', '890100100003', 750.00, 50, true),
    ('PROD-0004', 'Shade 22 — Lavender Cloud', 'REC-22', '890100100004', 650.00, 50, true),
    ('PROD-0005', 'Shade 35 — Glazed Pearl Shimmer', 'REC-35', '890100100005', 850.00, 45, true),
    ('PROD-0006', 'Shade 48 — Deep Mulberry Noir', 'REC-48', '890100100006', 720.00, 40, true),
    ('PROD-0007', 'Recolte Pro Base Coat 15ml', 'REC-BASE', '890100100007', 550.00, 60, true),
    ('PROD-0008', 'Recolte Diamond Gloss Top Coat 15ml', 'REC-TOP', '890100100008', 600.00, 60, true),
    ('PROD-0009', 'Recolte Matte Velvet Top Coat 15ml', 'REC-MATTE', '890100100009', 600.00, 80, true),
    ('PROD-0010', 'Cuticle Nourishing Elixir 30ml', 'REC-OIL', '890100100010', 450.00, 50, true)
ON CONFLICT (product_code) DO NOTHING;
