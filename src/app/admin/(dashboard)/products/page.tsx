import React from 'react';
import { getProducts } from '@/lib/data/recolteData';
import { ProductsClient } from './ProductsClient';

export default async function AdminProductsPage() {
  const { products, totalProducts, totalInStock, totalSold } = await getProducts();

  return (
    <ProductsClient
      initialProducts={products}
      initialTotalProducts={totalProducts}
      initialTotalInStock={totalInStock}
      initialTotalSold={totalSold}
    />
  );
}
