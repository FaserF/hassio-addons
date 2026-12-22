export interface SkeletonBlockProps {
  count?: number;
  className?: string;
}

export function SkeletonBlock({ count = 3, className = "h-20 rounded-2xl" }: SkeletonBlockProps) {
  return (
    <div className="space-y-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className={`faserf-skeleton ${className}`} />
      ))}
    </div>
  );
}
