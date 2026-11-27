import React from 'react';
import { getCustomers, getProducts, getPurchases } from '@/lib/data/recolteData';
import { CustomersClient } from './CustomersClient';

export default async function AdminCustomersPage() {
  const [customers, { products }, purchases] = await Promise.all([
    getCustomers(),
    getProducts(),
    getPurchases(),
  ]);

  return (
    <CustomersClient
      initialCustomers={customers}
      allProducts={products}
      allPurchases={purchases}
    />
  );
}
