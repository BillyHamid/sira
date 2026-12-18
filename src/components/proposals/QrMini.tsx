"use client";

import { QRCodeSVG } from "qrcode.react";

// QR code décoratif (scène « Scannez ») : fond blanc, modules sombres.
export function QrMini({ value, size = 132 }: { value: string; size?: number }) {
  return <QRCodeSVG value={value} size={size} marginSize={1} bgColor="#ffffff" fgColor="#06101c" level="M" />;
}
