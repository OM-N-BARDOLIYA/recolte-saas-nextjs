'use client';

import React, { useEffect, useRef, useState } from 'react';
import { X, QrCode, Camera, AlertCircle, RefreshCw } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Html5Qrcode } from 'html5-qrcode';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBarcodeDetected: (barcode: string) => void;
}

export function BarcodeScannerModal({
  isOpen,
  onClose,
  onBarcodeDetected,
}: BarcodeScannerModalProps) {
  const [manualInput, setManualInput] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  // Sound feedback on successful scan
  const playBeep = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.type = 'sine';
      oscillator.frequency.value = 880; // A5 tone
      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.12);
    } catch {
      // Audio not permitted or supported
    }
  };

  useEffect(() => {
    if (!isOpen) {
      if (scannerRef.current) {
        try {
          scannerRef.current.stop().catch(() => {});
        } catch {}
        scannerRef.current = null;
      }
      setIsScanning(false);
      setCameraError(null);
      return;
    }

    setManualInput('');
    setCameraError(null);

    let isMounted = true;

    // Small delay to let the modal DOM mount
    const timer = setTimeout(async () => {
      try {
        const readerElement = document.getElementById('camera-barcode-reader');
        if (!readerElement) return;

        // Clean up any lingering instance
        if (scannerRef.current) {
          try {
            await scannerRef.current.stop();
          } catch {}
          scannerRef.current = null;
        }

        const html5QrCode = new Html5Qrcode('camera-barcode-reader');
        scannerRef.current = html5QrCode;

        const config = {
          fps: 15,
          qrbox: { width: 260, height: 160 },
          aspectRatio: 1.333334,
        };

        await html5QrCode.start(
          { facingMode: 'environment' },
          config,
          (decodedText) => {
            if (!isMounted) return;
            playBeep();
            html5QrCode
              .stop()
              .then(() => {
                scannerRef.current = null;
                onBarcodeDetected(decodedText.trim());
              })
              .catch(() => {
                scannerRef.current = null;
                onBarcodeDetected(decodedText.trim());
              });
          },
          () => {
            // Ignore frame decode misses
          }
        );

        if (isMounted) {
          setIsScanning(true);
        }
      } catch (err: any) {
        console.warn('Camera barcode scanner error:', err);
        if (isMounted) {
          setCameraError(
            err?.message ||
              'Unable to access camera. Please allow camera permissions or enter the code manually.'
          );
          setIsScanning(false);
        }
      }
    }, 250);

    return () => {
      isMounted = false;
      clearTimeout(timer);
      if (scannerRef.current) {
        try {
          scannerRef.current.stop().catch(() => {});
        } catch {}
        scannerRef.current = null;
      }
    };
  }, [isOpen, onBarcodeDetected]);

  function handleManualSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!manualInput.trim()) return;

    if (scannerRef.current) {
      try {
        scannerRef.current.stop().catch(() => {});
      } catch {}
      scannerRef.current = null;
    }

    onBarcodeDetected(manualInput.trim());
  }

  function handleClose() {
    if (scannerRef.current) {
      try {
        scannerRef.current.stop().catch(() => {});
      } catch {}
      scannerRef.current = null;
    }
    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} maxWidth="max-w-md">
      <div className="flex items-center justify-between pb-3 border-b border-rose-100">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-violet-600 animate-ping" />
          <h3 className="text-base font-bold text-slate-900 tracking-tight">
            Camera Barcode Scanner
          </h3>
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-slate-500 mt-2">
        Point your phone camera or webcam at any bottle barcode to view real-time inventory and sales.
      </p>

      {/* Camera Viewport */}
      <div className="my-4 rounded-xl overflow-hidden border-2 border-dashed border-violet-300 bg-slate-950 min-h-[220px] flex items-center justify-center relative shadow-inner">
        <div id="camera-barcode-reader" className="w-full text-white text-xs" />

        {cameraError && (
          <div className="p-4 text-center text-xs text-rose-300 space-y-2 absolute inset-0 bg-slate-950/95 flex flex-col items-center justify-center">
            <AlertCircle className="w-6 h-6 text-rose-400" />
            <p className="max-w-xs">{cameraError}</p>
            <p className="text-[11px] text-slate-400">
              You can still enter barcodes manually below or use a USB barcode scanner.
            </p>
          </div>
        )}

        {!cameraError && !isScanning && (
          <div className="text-center text-xs text-violet-300 flex items-center gap-2">
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Initializing camera lens...</span>
          </div>
        )}
      </div>

      {/* Manual Input Fallback */}
      <div className="pt-2">
        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
          Or Enter Barcode / Code Manually
        </span>
        <form onSubmit={handleManualSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="e.g. 890100100010 or PROD-0001"
            className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono font-semibold focus:border-violet-500 focus:ring-2 focus:ring-violet-500/20 outline-none transition uppercase"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shadow-xs transition cursor-pointer shrink-0"
          >
            Lookup
          </button>
        </form>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
        <button
          type="button"
          onClick={handleClose}
          className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition cursor-pointer"
        >
          Close Scanner
        </button>
      </div>
    </Modal>
  );
}
