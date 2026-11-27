'use client';

import React, { useEffect, useRef } from 'react';
import { X, Printer, Copy, Check } from 'lucide-react';
import JsBarcode from 'jsbarcode';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';
import type { Product } from '@/lib/data/recolteData';

interface SingleBarcodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

export function SingleBarcodeModal({ isOpen, onClose, product }: SingleBarcodeModalProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const printableRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = React.useState(false);

  useEffect(() => {
    if (!isOpen || !product || !svgRef.current) return;

    try {
      JsBarcode(svgRef.current, product.barcode, {
        format: 'CODE128',
        lineColor: '#0f172a',
        width: 2,
        height: 60,
        displayValue: true,
        fontSize: 13,
        fontOptions: 'bold',
        font: 'monospace',
        margin: 8,
      });
    } catch (err) {
      console.error('Barcode rendering error:', err);
    }
  }, [isOpen, product]);

  if (!isOpen || !product) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(product.barcode);
    setCopied(true);
    toast.success(`Copied barcode: ${product.barcode}`);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    const content = printableRef.current?.innerHTML;
    if (!content) return;

    const win = window.open('', '', 'height=500, width=600');
    if (!win) return;

    win.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Print Barcode — ${product.name}</title>
          <style>
            body { font-family: sans-serif; text-align: center; padding: 30px; }
            .brand { font-size: 10px; font-weight: 800; color: #be185d; text-transform: uppercase; letter-spacing: 1px; }
            .name { font-size: 14px; font-weight: 700; margin: 4px 0 10px; }
            svg { max-width: 100%; height: auto; margin: 0 auto; display: block; }
            .meta { font-size: 12px; font-weight: 700; margin-top: 8px; color: #334155; }
          </style>
        </head>
        <body>
          <div class="brand">Récolte Gelpolish Studio</div>
          <div class="name">${product.name} (${product.product_code})</div>
          ${content}
          <div class="meta">MRP: ₹${product.unit_price.toFixed(2)} • In Stock: ${product.in_stock}</div>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => {
      win.print();
      win.close();
    }, 250);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" onClick={onClose} />

      <div className="relative bg-white rounded-2xl max-w-md w-full shadow-2xl border border-rose-100 z-10 overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-rose-100 bg-rose-50/40">
          <div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
              {product.product_code}
            </span>
            <h3 className="text-base font-bold text-slate-900 tracking-tight mt-1">
              {product.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Barcode Display */}
        <div className="p-6 text-center space-y-4">
          <div
            ref={printableRef}
            className="p-4 rounded-xl border border-dashed border-rose-200 bg-rose-50/20 flex flex-col items-center justify-center"
          >
            <svg ref={svgRef} className="max-w-full" />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100 text-left">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Retail Price</span>
              <span className="font-bold text-slate-900 text-sm">{formatCurrency(product.unit_price)}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Current Stock</span>
              <span className="font-bold text-emerald-600 text-sm">{product.in_stock} Units</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-white transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy Code'}</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-700 hover:to-pink-700 text-white text-xs font-bold transition cursor-pointer shadow-md shadow-rose-500/20"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Barcode Label</span>
          </button>
        </div>
      </div>
    </div>
  );
}
