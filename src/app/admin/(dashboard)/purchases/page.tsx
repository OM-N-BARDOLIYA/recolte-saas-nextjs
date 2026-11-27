import React from 'react';
import { getPurchases, getCustomers, getProducts } from '@/lib/data/recolteData';
import { PurchasesClient } from './PurchasesClient';

export default async function AdminPurchasesPage() {
  const [purchases, customers, { products }] = await Promise.all([
    getPurchases(),
    getCustomers(),
    getProducts(),
  ]);

  return (
    <PurchasesClient
      initialPurchases={purchases}
      customers={customers}
      products={products}
    />
  );
}
