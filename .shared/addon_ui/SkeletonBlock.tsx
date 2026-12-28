import { Skeleton } from "./UiCoreWrappers";

export interface SkeletonBlockProps {
  count?: number;
  height?: string;
  label?: string;
  className?: string;
}

/**
 * Thin alias delegating directly to the shared @faserf/ui-core `faserf-skeleton` Web Component.
 */
export function SkeletonBlock({
  count = 3,
  height = "5rem",
  label = "Loading",
  className,
}: SkeletonBlockProps) {
  if (className) {
    return (
      <div className={className}>
        <Skeleton count={count} height={height} label={label} />
      </div>
    );
  }
  return <Skeleton count={count} height={height} label={label} />;
}
