'use client';

import React, { useState, useTransition, useId } from 'react';
import {
  Plus,
  QrCode,
  Printer,
  Search,
  Copy,
  Check,
  Edit,
  Trash2,
  X,
  Package,
  Layers,
  ShoppingBag,
} from 'lucide-react';
import { Product } from '@/lib/data/recolteData';
import { formatCurrency } from '@/lib/utils';
import { BarcodeBadge } from '@/components/ui/BarcodeBadge';
import { toast } from 'sonner';
import {
  saveProductAction,
  deleteProductAction,
} from './actions';

interface ProductsClientProps {
  initialProducts: Product[];
  initialTotalProducts: number;
  initialTotalInStock: number;
  initialTotalSold: number;
}

export function ProductsClient({
  initialProducts,
  initialTotalProducts,
  initialTotalInStock,
  initialTotalSold,
}: ProductsClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'low_stock' | 'out_of_stock'>('all');
  const [isPending, startTransition] = useTransition();

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [showBarcodeModal, setShowBarcodeModal] = useState(false);
  const [selectedBarcodeProduct, setSelectedBarcodeProduct] = useState<Product | null>(null);

  const [showScannerModal, setShowScannerModal] = useState(false);
  const [scannedInput, setScannedInput] = useState('');
  const [scannedProduct, setScannedProduct] = useState<Product | null>(null);

  const [showPrintAllModal, setShowPrintAllModal] = useState(false);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Form states for Add/Edit
  const [formProductCode, setFormProductCode] = useState('');
  const [formName, setFormName] = useState('');
  const [formInitialStock, setFormInitialStock] = useState<number>(50);
  const [formUnitPrice, setFormUnitPrice] = useState<number>(650.0);
  const [formSku, setFormSku] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter products locally
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      search.trim() === '' ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.product_code.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search) ||
      p.sku.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (stockFilter === 'in_stock') return p.in_stock > 10;
    if (stockFilter === 'low_stock') return p.in_stock > 0 && p.in_stock <= 10;
    if (stockFilter === 'out_of_stock') return p.in_stock === 0;

    return true;
  });

  const totalInStock = products.reduce((sum, p) => sum + p.in_stock, 0);
  const totalSold = products.reduce((sum, p) => sum + p.sold_count, 0);

  function handleOpenCreate() {
    const nextCode = `PROD-${String(products.length + 1).padStart(4, '0')}`;
    setEditingProduct(null);
    setFormProductCode(nextCode);
    setFormName('');
    setFormInitialStock(50);
    setFormUnitPrice(650.0);
    setFormSku(nextCode);
    setShowCreateModal(true);
  }

  function handleOpenEdit(product: Product) {
    setEditingProduct(product);
    setFormProductCode(product.product_code);
    setFormName(product.name);
    setFormInitialStock(product.initial_stock);
    setFormUnitPrice(product.unit_price);
    setFormSku(product.sku);
    setShowCreateModal(true);
  }

  function handleOpenBarcode(product: Product) {
    setSelectedBarcodeProduct(product);
    setShowBarcodeModal(true);
  }

  function handlePrintBarcode() {
    const printWindow = window.open('', '_blank', 'width=600,height=500');
    if (!printWindow || !selectedBarcodeProduct) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Print Barcode - ${selectedBarcodeProduct.name}</title>
          <style>
            body { font-family: system-ui, sans-serif; text-align: center; padding: 30px; }
            .brand { font-size: 11px; font-weight: 800; color: #be185d; text-transform: uppercase; letter-spacing: 1px; }
            .title { font-size: 15px; font-weight: 700; margin: 8px 0; }
            .price { font-size: 13px; font-weight: bold; color: #334155; margin-top: 6px; }
          </style>
        </head>
        <body>
          <div class="brand">Récolte Gelpolish Studio</div>
          <div class="title">${selectedBarcodeProduct.name}</div>
          <div style="margin: 15px 0;">
            <svg id="barcode-print"></svg>
          </div>
          <div class="price">Price: ₹${selectedBarcodeProduct.unit_price.toFixed(2)} | In Stock: ${selectedBarcodeProduct.in_stock}</div>
          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
          <script>
            JsBarcode("#barcode-print", "${selectedBarcodeProduct.barcode}", {
              format: "CODE128",
              lineColor: "#0f172a",
              width: 2,
              height: 60,
              displayValue: true
            });
            setTimeout(() => { window.print(); window.close(); }, 300);
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  }

  function handlePrintAllA4() {
    const printWindow = window.open('', '_blank', 'width=900,height=800');
    if (!printWindow) return;

    const cardsHtml = products
      .map(
        (p) => `
      <div class="a4-label">
        <div class="a4-brand">Récolte Gelpolish</div>
        <div class="a4-title">${p.name}</div>
        <svg class="barcode-item" data-code="${p.barcode}"></svg>
        <div class="a4-meta">
          <span>${p.sku}</span>
          <span>₹${p.unit_price.toFixed(2)}</span>
        </div>
      </div>
    `
      )
      .join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Print All Barcodes (A4 Sheet)</title>
          <style>
            @page { size: A4 portrait; margin: 10mm; }
            body { font-family: system-ui, sans-serif; margin: 0; padding: 0; background: #fff; }
            .a4-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; page-break-inside: avoid; }
            .a4-label { border: 1px dashed #cbd5e1; border-radius: 6px; padding: 8px 10px; text-align: center; }
            .a4-brand { font-size: 8px; font-weight: 800; letter-spacing: 1px; color: #be185d; text-transform: uppercase; }
            .a4-title { font-size: 11px; font-weight: 700; color: #0f172a; margin: 3px 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .a4-meta { display: flex; justify-content: space-between; font-size: 10px; font-weight: 700; margin-top: 4px; color: #334155; }
          </style>
          <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.5/dist/JsBarcode.all.min.js"></script>
        </head>
        <body>
          <div class="a4-grid">
            ${cardsHtml}
          </div>
          <script>
            document.querySelectorAll(".barcode-item").forEach(el => {
              JsBarcode(el, el.getAttribute("data-code"), {
                format: "CODE128",
                width: 1.5,
                height: 36,
                displayValue: true,
                fontSize: 10
              });
            });
            setTimeout(() => { window.print(); window.close(); }, 500);
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!formName.trim()) {
      toast.error('Product Name is required.');
      return;
    }

    startTransition(async () => {
      const res = await saveProductAction({
        id: editingProduct ? editingProduct.id : undefined,
        product_code: formProductCode,
        name: formName,
        initial_stock: formInitialStock,
        unit_price: formUnitPrice,
        sku: formSku,
      });

      if (res.success && res.product) {
        if (editingProduct) {
          setProducts((prev) =>
            prev.map((p) => (p.id === res.product!.id ? res.product! : p))
          );
          toast.success(`Product "${res.product.name}" updated successfully.`);
        } else {
          setProducts((prev) => [res.product!, ...prev]);
          toast.success(`Product "${res.product.name}" added to catalog.`);
        }
        setShowCreateModal(false);
      } else {
        toast.error(res.error || 'Failed to save product.');
      }
    });
  }

  async function handleDeleteProduct() {
    if (!productToDelete) return;
    startTransition(async () => {
      const res = await deleteProductAction(productToDelete.id);
      if (res.success) {
        setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
        toast.success(`Product "${productToDelete.name}" deleted.`);
        setShowDeleteModal(false);
        setProductToDelete(null);
      } else {
        toast.error(res.error || 'Failed to delete product.');
      }
    });
  }

  function handleScanSearch(code: string) {
    const trimmed = code.trim();
    if (!trimmed) return;
    const found = products.find(
      (p) =>
        p.barcode.toLowerCase() === trimmed.toLowerCase() ||
        p.product_code.toLowerCase() === trimmed.toLowerCase()
    );
    if (found) {
      setScannedProduct(found);
    } else {
      setScannedProduct(null);
      toast.error(`No product found with code or barcode "${trimmed}".`);
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Action Header & Metrics */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Product Management</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage salon shades, unique barcodes, live in-stock counts, and purchase directory sales tracking.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
          {/* Barcode Scanner Button */}
          <button
            type="button"
            onClick={() => {
              setScannedInput('');
              setScannedProduct(null);
              setShowScannerModal(true);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <QrCode className="w-4 h-4 text-violet-200" />
            <span>Scan Barcode</span>
          </button>

          {/* Print All Barcodes */}
          <button
            type="button"
            onClick={handlePrintAllA4}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold shadow-xs transition cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-300" />
            <span>Print All Barcodes (A4)</span>
          </button>

          {/* Add Product Button */}
          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white text-xs font-semibold shadow-md shadow-rose-500/20 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {/* Inventory Overview Stats Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-2xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">
              Total Products
            </span>
            <span className="text-2xl font-black text-slate-900 block leading-tight">
              {products.length}
            </span>
            <span className="text-[11px] text-slate-400 block font-medium">
              Active catalog lines
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-50 text-slate-700 flex items-center justify-center border border-slate-200 shadow-2xs shrink-0">
            <Package className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-2xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider block">
              In Stock Units
            </span>
            <span className="text-2xl font-black text-emerald-700 block leading-tight">
              {totalInStock.toLocaleString()}
            </span>
            <span className="text-[11px] text-emerald-600 block font-medium">
              Available for immediate sale
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200 shadow-2xs shrink-0">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-rose-100 shadow-2xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-bold text-indigo-700 uppercase tracking-wider block">
              Total Sold
            </span>
            <span className="text-2xl font-black text-indigo-700 block leading-tight">
              {totalSold.toLocaleString()}
            </span>
            <span className="text-[11px] text-indigo-600 block font-medium">
              Recorded via Purchase Directory
            </span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-200 shadow-2xs shrink-0">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter & Search Controls */}
      <div className="bg-white p-3.5 rounded-2xl border border-rose-100 shadow-2xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="w-full md:w-80 relative flex items-center">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, code, barcode..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto">
          <button
            type="button"
            onClick={() => setStockFilter('all')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
              stockFilter === 'all'
                ? 'bg-rose-600 text-white shadow-2xs'
                : 'bg-slate-50 text-slate-600 hover:bg-rose-50 hover:text-rose-700 border border-slate-200/70'
            }`}
          >
            All Stock
          </button>
          <button
            type="button"
            onClick={() => setStockFilter('in_stock')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
              stockFilter === 'in_stock'
                ? 'bg-emerald-600 text-white shadow-2xs'
                : 'bg-slate-50 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 border border-slate-200/70'
            }`}
          >
            In Stock (&gt;10)
          </button>
          <button
            type="button"
            onClick={() => setStockFilter('low_stock')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
              stockFilter === 'low_stock'
                ? 'bg-amber-500 text-white shadow-2xs'
                : 'bg-slate-50 text-slate-600 hover:bg-amber-50 hover:text-amber-700 border border-slate-200/70'
            }`}
          >
            Low Stock (1-10)
          </button>
          <button
            type="button"
            onClick={() => setStockFilter('out_of_stock')}
            className={`px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 ${
              stockFilter === 'out_of_stock'
                ? 'bg-rose-700 text-white shadow-2xs'
                : 'bg-slate-50 text-slate-600 hover:bg-rose-50 hover:text-rose-700 border border-slate-200/70'
            }`}
          >
            Out of Stock (0)
          </button>
        </div>
      </div>

      {/* Products DataTable */}
      <div className="bg-white rounded-2xl border border-rose-100 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-rose-50/50 border-b border-rose-100 text-[11px] font-bold text-slate-600 uppercase tracking-wider">
                <th className="py-3 px-4 text-left whitespace-nowrap">Product ID</th>
                <th className="py-3 px-4 text-left whitespace-nowrap">Product Name</th>
                <th className="py-3 px-4 text-left whitespace-nowrap">Barcode</th>
                <th className="py-3 px-4 text-left whitespace-nowrap">Price</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">Total Products</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">In Stock</th>
                <th className="py-3 px-4 text-center whitespace-nowrap">Sold Count</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((prod) => (
                  <tr key={prod.id} className="hover:bg-rose-50/25 transition group">
                    {/* Product ID */}
                    <td className="py-3 px-4 whitespace-nowrap align-middle">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {prod.product_code}
                      </span>
                    </td>

                    {/* Product Name & SKU */}
                    <td className="py-3 px-4 whitespace-nowrap align-middle">
                      <div className="font-bold text-slate-900 text-xs whitespace-nowrap">
                        {prod.name}
                      </div>
                      {prod.sku && (
                        <div className="text-[10px] font-mono text-slate-400 mt-0.5 tracking-wide whitespace-nowrap">
                          SKU: {prod.sku}
                        </div>
                      )}
                    </td>

                    {/* Barcode with copy button */}
                    <td className="py-3 px-4 whitespace-nowrap align-middle">
                      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200/80 font-mono text-xs font-medium text-slate-800">
                        <QrCode className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="tracking-wide">{prod.barcode}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(prod.barcode);
                            setCopiedId(prod.barcode);
                            toast.success(`Copied barcode: ${prod.barcode}`);
                            setTimeout(() => setCopiedId(null), 2000);
                          }}
                          title="Copy Barcode"
                          className="text-slate-400 hover:text-rose-600 transition cursor-pointer"
                        >
                          {copiedId === prod.barcode ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>

                    {/* Price */}
                    <td className="py-3 px-4 whitespace-nowrap align-middle">
                      <span className="font-extrabold text-slate-900 text-xs">
                        {formatCurrency(prod.unit_price)}
                      </span>
                    </td>

                    {/* Total Products */}
                    <td className="py-3 px-4 whitespace-nowrap text-center align-middle">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-800 border border-slate-200">
                        {prod.initial_stock} total
                      </span>
                    </td>

                    {/* In Stock */}
                    <td className="py-3 px-4 whitespace-nowrap text-center align-middle">
                      {prod.in_stock > 10 ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5" />
                          {prod.in_stock} in stock
                        </span>
                      ) : prod.in_stock > 0 ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mr-1.5" />
                          {prod.in_stock} in stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mr-1.5" />
                          0 in stock
                        </span>
                      )}
                    </td>

                    {/* Sold Count */}
                    <td className="py-3 px-4 whitespace-nowrap text-center align-middle">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700">
                        {prod.sold_count} sold
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 whitespace-nowrap text-right align-middle">
                      <div className="inline-flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenBarcode(prod)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition border border-rose-200/70 shadow-2xs cursor-pointer"
                          title="View & Print Barcode"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          <span>Barcode</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleOpenEdit(prod)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                          title="Edit Product"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setProductToDelete(prod);
                            setShowDeleteModal(true);
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400 text-xs">
                    No products found in catalog matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ======================================================== */}
      {/* MODAL 1: ADD / EDIT PRODUCT                              */}
      {/* ======================================================== */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setShowCreateModal(false)}
          />
          <div className="relative bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-rose-100 z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-rose-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900 tracking-tight">
                  {editingProduct ? 'Edit Product' : 'Add New Product'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Enter product ID, name, and in-stock quantity. Barcode and settings are automatically managed.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 pt-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Product ID <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formProductCode}
                  onChange={(e) => setFormProductCode(e.target.value.toUpperCase())}
                  placeholder="e.g. PROD-0012"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-semibold focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Product Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g. Shade 50 — Sunset Coral Shimmer"
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    In-Stock Quantity <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={formInitialStock}
                    onChange={(e) => setFormInitialStock(parseInt(e.target.value, 10) || 0)}
                    placeholder="50"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Price (₹) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formUnitPrice}
                    onChange={(e) => setFormUnitPrice(parseFloat(e.target.value) || 0)}
                    placeholder="650.00"
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 outline-none transition"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white text-xs font-semibold shadow-md shadow-rose-500/20 transition cursor-pointer"
                >
                  {isPending ? 'Saving...' : 'Save Product to Catalog'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: SINGLE BARCODE MODAL                            */}
      {/* ======================================================== */}
      {showBarcodeModal && selectedBarcodeProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setShowBarcodeModal(false)}
          />
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-100 z-10 animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="flex items-center justify-between pb-3 border-b border-rose-100 text-left">
              <div>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {selectedBarcodeProduct.product_code}
                </span>
                <h3 className="text-base font-bold text-slate-900 tracking-tight mt-1">
                  {selectedBarcodeProduct.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBarcodeModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-6 flex flex-col items-center">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs mb-3">
                <BarcodeBadge
                  barcode={selectedBarcodeProduct.barcode}
                  showVisual={true}
                />
              </div>
              <div className="text-xs font-semibold text-slate-600">
                Unit Price: {formatCurrency(selectedBarcodeProduct.unit_price)} &bull; Available: {selectedBarcodeProduct.in_stock}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowBarcodeModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handlePrintBarcode}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-black text-white text-xs font-semibold shadow-xs transition cursor-pointer flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Barcode</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: BARCODE SCANNER MODAL                           */}
      {/* ======================================================== */}
      {showScannerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setShowScannerModal(false)}
          />
          <div className="relative bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-rose-100 z-10 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-rose-100">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight flex items-center gap-2">
                  <QrCode className="w-5 h-5 text-violet-600" />
                  <span>Scan or Enter Barcode</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Type barcode or product code to instantly verify catalog in-stock levels.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowScannerModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Barcode or Product Code
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={scannedInput}
                    onChange={(e) => setScannedInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleScanSearch(scannedInput);
                      }
                    }}
                    placeholder="e.g. 890100100010 or PROD-0001"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-mono font-semibold focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition"
                  />
                  <button
                    type="button"
                    onClick={() => handleScanSearch(scannedInput)}
                    className="px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold transition cursor-pointer"
                  >
                    Lookup
                  </button>
                </div>
              </div>

              {scannedProduct && (
                <div className="p-4 rounded-xl bg-violet-50/60 border border-violet-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-violet-700 bg-violet-100 px-2 py-0.5 rounded-full">
                      {scannedProduct.product_code}
                    </span>
                    <span className="text-xs font-bold text-slate-900">
                      {formatCurrency(scannedProduct.unit_price)}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{scannedProduct.name}</h4>
                  <div className="flex items-center justify-between text-xs pt-1 border-t border-violet-200/50">
                    <span className="text-slate-600">Available Stock:</span>
                    <span className="font-bold text-emerald-700">{scannedProduct.in_stock} in stock</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">Total Sold:</span>
                    <span className="font-bold text-slate-900">{scannedProduct.sold_count} sold</span>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowScannerModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: DELETE CONFIRMATION                             */}
      {/* ======================================================== */}
      {showDeleteModal && productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
            onClick={() => setShowDeleteModal(false)}
          />
          <div className="relative bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-rose-100 z-10 animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 mx-auto flex items-center justify-center mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Delete Product?</h3>
            <p className="text-xs text-slate-500 mt-1">
              Are you sure you want to remove <span className="font-semibold text-slate-800">{productToDelete.name}</span> ({productToDelete.product_code}) from the catalog?
            </p>

            <div className="flex items-center justify-center gap-3 mt-6">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteProduct}
                disabled={isPending}
                className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition cursor-pointer shadow-md shadow-rose-500/20"
              >
                {isPending ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
