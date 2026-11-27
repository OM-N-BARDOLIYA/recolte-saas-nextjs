'use client';

import React, { useEffect, useRef, useState } from 'react';
import JsBarcode from 'jsbarcode';
import { Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface BarcodeBadgeProps {
  barcode: string;
  showVisual?: boolean;
}

export function BarcodeBadge({ barcode, showVisual = false }: BarcodeBadgeProps) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (showVisual && svgRef.current && barcode) {
      try {
        JsBarcode(svgRef.current, barcode, {
          format: 'CODE128',
          width: 1.4,
          height: 38,
          displayValue: true,
          font: 'monospace',
          fontSize: 11,
          margin: 4,
          lineColor: '#0f172a',
        });
      } catch (err) {
        console.error('Barcode generation error:', err);
      }
    }
  }, [barcode, showVisual]);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(barcode);
    setCopied(true);
    toast.success(`Barcode ${barcode} copied to clipboard`);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/80 rounded-lg px-2.5 py-1 text-slate-700 font-mono text-xs">
      {showVisual ? (
        <svg ref={svgRef} className="max-w-full" />
      ) : (
        <>
          <span className="text-[10px] text-slate-400">#</span>
          <span>{barcode}</span>
          <button
            type="button"
            onClick={copyToClipboard}
            title="Copy Barcode"
            className="text-slate-400 hover:text-rose-600 transition ml-1"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </>
      )}
    </div>
  );
}
