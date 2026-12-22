import React from "react";

export interface NonLinearLoaderProps {
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  variant?: "dual-ring" | "dots" | "circular-dash" | "particle-splash";
  label?: string;
  className?: string;
}

const RING_PX: Record<NonNullable<NonLinearLoaderProps["size"]>, number> = {
  xs: 12,
  sm: 20,
  md: 32,
  lg: 48,
  xl: 64,
};

const BORDER_PX: Record<NonNullable<NonLinearLoaderProps["size"]>, number> = {
  xs: 1.5,
  sm: 2,
  md: 3,
  lg: 4,
  xl: 4,
};

export function NonLinearLoader({
  size = "md",
  variant = "dual-ring",
  label = "Loading…",
  className = "",
}: NonLinearLoaderProps) {
  const px = RING_PX[size];
  const stroke = BORDER_PX[size];

  if (variant === "dots") {
    const dotSize = Math.max(4, Math.round(px / 3.2));
    return (
      <span
        role="status"
        aria-label={label}
        className={`inline-flex items-center justify-center gap-1.5 ${className}`}
      >
        <span className="sr-only">{label}</span>
        {["-0.32s", "-0.16s", "0s"].map((delay, idx) => (
          <span
            key={delay}
            className="faserf-nonlinear-pulse rounded-full"
            style={{
              width: dotSize,
              height: dotSize,
              backgroundColor: "var(--faserf-accent, #03a9f4)",
              opacity: 1 - idx * 0.2,
              animationDelay: delay,
            }}
          />
        ))}
      </span>
    );
  }

  if (variant === "circular-dash") {
    const r = (px - stroke) / 2;
    const c = 2 * Math.PI * r;
    return (
      <span
        role="status"
        aria-label={label}
        className={`inline-flex items-center justify-center ${className}`}
        style={{ width: px, height: px, color: "var(--faserf-accent, #03a9f4)" }}
      >
        <span className="sr-only">{label}</span>
        <svg className="faserf-nonlinear-spin" width={px} height={px} viewBox={`0 0 ${px} ${px}`}>
          <circle cx={px / 2} cy={px / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth={stroke} />
          <circle
            cx={px / 2}
            cy={px / 2}
            r={r}
            fill="none"
            stroke="currentColor"
            strokeWidth={stroke}
            strokeDasharray={c}
            strokeDashoffset={c * 0.4}
            strokeLinecap="round"
          />
        </svg>
      </span>
    );
  }

  if (variant === "particle-splash") {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    return (
      <span
        role="status"
        aria-label={label}
        className={`relative inline-flex items-center justify-center rounded-full ${className}`}
        style={{ width: px, height: px }}
      >
        <span className="sr-only">{label}</span>
        {Array.from({ length: 6 }).map((_, idx) => {
          const angle = (idx / 6) * Math.PI * 2;
          const r = px * 0.34;
          return (
            <span
              key={idx}
              className={`absolute rounded-full bg-[var(--faserf-accent,#03a9f4)] ${prefersReduced ? "" : "faserf-nonlinear-pulse"}`}
              style={{
                width: Math.max(4, px * 0.14),
                height: Math.max(4, px * 0.14),
                transform: `translate(${Math.cos(angle) * r}px, ${Math.sin(angle) * r}px)`,
                animationDelay: `${idx * 0.12}s`,
              }}
            />
          );
        })}
      </span>
    );
  }

  return (
    <span
      role="status"
      aria-label={label}
      className={`faserf-nonlinear-spin inline-block rounded-full ${className}`}
      style={{
        width: px,
        height: px,
        borderWidth: stroke,
        borderStyle: "solid",
        borderColor: "var(--faserf-accent, #03a9f4)",
        borderTopColor: "transparent",
        borderBottomColor: "transparent",
      }}
    >
      <span className="sr-only">{label}</span>
    </span>
  );
}
