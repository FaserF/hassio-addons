// SPDX-License-Identifier: MIT
import { useMemo } from "react";
import { encodeQrMatrix } from "./QrMatrix";

export interface QrCodeSvgProps {
  value: string;
  size?: number;
  quietZone?: number;
  ariaLabel?: string;
  className?: string;
  foreground?: string;
  background?: string;
}

/**
 * Real ISO/IEC 18004 Byte-mode QR Code SVG renderer with configurable quiet zone.
 * Use this instead of ad-hoc/hash-based matrices so phone cameras always scan reliably.
 */
export function QrCodeSvg({
  value,
  size = 196,
  quietZone = 4,
  ariaLabel,
  className,
  foreground = "#0f172a",
  background = "#ffffff",
}: QrCodeSvgProps) {
  const matrix = useMemo(() => encodeQrMatrix(value), [value]);
  const total = matrix.length + quietZone * 2;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${total} ${total}`}
      role="img"
      aria-label={ariaLabel ?? `QR code for ${value}`}
      shapeRendering="crispEdges"
      className={className}
      data-qr-iso="true"
    >
      <rect width={total} height={total} fill={background} />
      {matrix.map((row, r) =>
        row.map((dark, c) =>
          dark ? (
            <rect
              key={`${r}-${c}`}
              x={c + quietZone}
              y={r + quietZone}
              width={1}
              height={1}
              fill={foreground}
            />
          ) : null,
        ),
      )}
    </svg>
  );
}
