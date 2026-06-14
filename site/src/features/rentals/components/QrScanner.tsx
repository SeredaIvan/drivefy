'use client';

import React, { useEffect, useRef, useState } from 'react';

interface QrScannerProps {
  /** Called once with the decoded QR text; scanning stops after the first hit. */
  onResult: (text: string) => void;
}

const ELEMENT_ID = 'qr-reader-region';

/**
 * Camera-based QR scanner backed by html5-qrcode. Client-only; the library is
 * imported lazily inside the effect so it never runs during SSR. Camera access
 * requires HTTPS or localhost — the handover page provides a manual fallback.
 */
export const QrScanner: React.FC<QrScannerProps> = ({ onResult }) => {
  const [error, setError] = useState<string | null>(null);
  const cbRef = useRef(onResult);
  cbRef.current = onResult;

  useEffect(() => {
    let scanner: { stop: () => Promise<void>; clear: () => void } | null = null;
    let stopped = false;

    const stop = () => {
      if (scanner && !stopped) {
        stopped = true;
        scanner
          .stop()
          .then(() => scanner?.clear())
          .catch(() => {});
      }
    };

    (async () => {
      try {
        const { Html5Qrcode } = await import('html5-qrcode');
        const instance = new Html5Qrcode(ELEMENT_ID);
        scanner = instance;
        await instance.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (decodedText: string) => {
            if (stopped) return;
            stop();
            cbRef.current(decodedText);
          },
          () => {
            // per-frame decode errors are normal; ignore
          },
        );
      } catch {
        setError('Не вдалося отримати доступ до камери. Скористайтесь ручним пошуком за номером.');
      }
    })();

    return () => stop();
  }, []);

  return (
    <div className="flex flex-col gap-2">
      <div
        id={ELEMENT_ID}
        className="w-full max-w-[320px] mx-auto rounded-2xl overflow-hidden bg-black/5"
      />
      {error && <p className="text-brand-warn text-sm text-center font-medium">{error}</p>}
    </div>
  );
};
