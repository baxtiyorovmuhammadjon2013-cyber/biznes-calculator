'use client';

import { useEffect, useRef, useState } from 'react';

interface BarcodeScannerProps {
  onScan: (code: string) => void;
  onClose: () => void;
}

export default function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const scannerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState('');
  const html5QrCodeRef = useRef<{ stop: () => Promise<void> } | null>(null);

  useEffect(() => {
    let mounted = true;

    async function start() {
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        const scanner = new Html5Qrcode('barcode-reader');

        await scanner.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 250, height: 150 } },
          (decodedText) => {
            onScan(decodedText);
            scanner.stop().catch(() => {});
          },
          () => {}
        );

        if (mounted) html5QrCodeRef.current = scanner;
      } catch {
        if (mounted) setError('Kameraga ruxsat bering yoki qurilmada kamera yo\'q');
      }
    }

    start();

    return () => {
      mounted = false;
      html5QrCodeRef.current?.stop().catch(() => {});
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 bg-black/70 z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Shtrix-kod skaner</h3>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-800 text-xl">
            ✕
          </button>
        </div>

        {error ? (
          <p className="text-red-600 text-center py-8">{error}</p>
        ) : (
          <div id="barcode-reader" ref={scannerRef} className="w-full rounded-lg overflow-hidden" />
        )}

        <p className="text-sm text-slate-500 text-center mt-3">
          Mahsulot shtrix-kodini kameraga ko&apos;rsating
        </p>
      </div>
    </div>
  );
}
