'use client';

import React, { useRef } from 'react';
import { X, Printer, Download } from 'lucide-react';
import Image from 'next/image';
import { Purchase } from '@/lib/data/recolteData';
import { formatCurrency, formatDate, formatTime } from '@/lib/utils';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  purchase: Purchase | null;
}

export function ReceiptModal({ isOpen, onClose, purchase }: ReceiptModalProps) {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !purchase) return null;

  async function handleDownloadPDF() {
    if (!receiptRef.current || !purchase) return;
    try {
      const canvas = await html2canvas(receiptRef.current, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 10, pdfWidth, pdfHeight);
      pdf.save(`Recolte-Receipt-${purchase.purchase_code}.pdf`);
    } catch (err) {
      console.error('PDF generation failed:', err);
      window.print();
    }
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-rose-100 z-10 max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between pb-3 border-b border-rose-100">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Official Tax Invoice & Receipt
          </span>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Area */}
        <div ref={receiptRef} className="py-6 px-4 space-y-6 bg-white text-slate-800">
          {/* Logo & Header */}
          <div className="flex items-start justify-between border-b border-slate-200 pb-5">
            <div>
              <div className="relative h-10 w-36 mb-2">
                <Image
                  src="/images/logo.svg"
                  alt="Récolte"
                  fill
                  className="object-contain object-left"
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Gelpolish Studio &bull; Surat, Gujarat<br />
                support@recolte.com &bull; +91 70162 66727
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200">
                {purchase.purchase_code}
              </span>
              <p className="text-[11px] text-slate-500 mt-1">
                {formatDate(purchase.purchased_at)}
              </p>
              <p className="text-[10px] text-slate-400">
                {formatTime(purchase.purchased_at)}
              </p>
            </div>
          </div>

          {/* Customer & Staff Info */}
          <div className="grid grid-cols-2 gap-4 text-xs">
            <div>
              <span className="font-bold text-slate-400 uppercase text-[10px] block">
                Billed To
              </span>
              <p className="font-bold text-slate-900 mt-0.5">
                {purchase.customer?.name || 'Valued Patron'}
              </p>
              <p className="font-mono text-slate-600">
                {purchase.customer?.customer_code} &bull; {purchase.customer?.phone}
              </p>
            </div>
            <div className="text-right">
              <span className="font-bold text-slate-400 uppercase text-[10px] block">
                Recorded By
              </span>
              <p className="font-semibold text-slate-900 mt-0.5">
                {purchase.creator?.name || 'Recolte Studio Admin'}
              </p>
              <p className="text-[11px] text-slate-500">Official Salon Registry</p>
            </div>
          </div>

          {/* Items Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-600 uppercase">
                <tr>
                  <th className="py-2.5 px-3">Item / Shade</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Rate</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {purchase.items.map((it, idx) => (
                  <tr key={idx}>
                    <td className="py-2 px-3 font-medium text-slate-900">
                      <div>{it.product?.name || 'Gel Polish'}</div>
                      {it.product?.sku && (
                        <span className="text-[10px] font-mono text-slate-400">
                          {it.product.sku}
                        </span>
                      )}
                    </td>
                    <td className="py-2 px-3 text-center font-bold text-slate-800">
                      {it.quantity}
                    </td>
                    <td className="py-2 px-3 text-right text-slate-600">
                      {formatCurrency(it.unit_price)}
                    </td>
                    <td className="py-2 px-3 text-right font-bold text-slate-900">
                      {formatCurrency(it.subtotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Grand Total */}
          <div className="flex justify-between items-center pt-3 border-t border-slate-200">
            <div className="text-xs text-slate-500">
              Payment Status:{' '}
              <span className="font-bold text-emerald-600">PAID IN FULL</span>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-500 block">Total Paid</span>
              <span className="text-2xl font-black text-rose-700">
                {formatCurrency(purchase.total_amount)}
              </span>
            </div>
          </div>

          {purchase.notes && (
            <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-600 italic">
              Note: {purchase.notes}
            </div>
          )}

          <div className="text-center text-[10px] text-slate-400 pt-4 border-t border-slate-100">
            Thank you for patronizing Récolte Gelpolish Studio &bull; Keep this receipt for warranty and refills.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>Print</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPDF}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-md shadow-rose-500/20 transition flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>
    </div>
  );
}
