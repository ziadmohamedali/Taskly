interface SkeletonProps {
  className: string
}

export function Skeleton({ className }: SkeletonProps) {
  return (
    <span
      aria-hidden="true"
      className={`bg-taskly-info block animate-pulse rounded-[2px] ${className}`}
    />
  )
}
