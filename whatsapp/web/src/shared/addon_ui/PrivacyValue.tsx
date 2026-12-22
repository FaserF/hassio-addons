import React from "react";

export interface PrivacyValueProps {
  children: React.ReactNode;
  hidden?: boolean;
  className?: string;
}

export function PrivacyValue({ children, hidden = false, className = "" }: PrivacyValueProps) {
  return (
    <span
      className={`faserf-num faserf-privacy-val ${hidden ? "blur-[8px] select-none pointer-events-none" : ""} ${className}`}
      aria-label={hidden ? "Hidden value" : undefined}
    >
      {children}
    </span>
  );
}
