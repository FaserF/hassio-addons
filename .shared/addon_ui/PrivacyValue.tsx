import React, { useEffect, useRef, useState } from "react";
import { SpoilerVeilEngine } from "@faserf/ui-core";

export interface PrivacyValueProps {
  children: React.ReactNode;
  hidden?: boolean;
  spoilerVeil?: boolean;
  className?: string;
}

export function PrivacyValue({
  children,
  hidden = false,
  spoilerVeil = false,
  className = "",
}: PrivacyValueProps) {
  const [veiled, setVeiled] = useState(hidden);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<SpoilerVeilEngine | null>(null);

  useEffect(() => {
    setVeiled(hidden);
  }, [hidden]);

  useEffect(() => {
    if (!spoilerVeil || !canvasRef.current) return;
    const engine = new SpoilerVeilEngine(canvasRef.current, {
      onStateChange: (v) => setVeiled(v),
    });
    if (!hidden) engine.reveal();
    engine.start();
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [spoilerVeil, hidden]);

  return (
    <span
      onClick={() => {
        if (!spoilerVeil || !engineRef.current) return;
        if (engineRef.current.isVeiled()) engineRef.current.reveal();
        else engineRef.current.veil();
      }}
      className={`faserf-num faserf-tabular faserf-privacy-val relative inline-block overflow-hidden rounded ${veiled ? "blur-[8px] select-none" : ""} ${spoilerVeil ? "cursor-pointer" : ""} ${className}`}
      aria-label={veiled ? "Hidden value" : undefined}
    >
      {children}
      {spoilerVeil && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      )}
    </span>
  );
}
