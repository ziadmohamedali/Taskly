import { Link } from 'react-router'

interface BreadcrumbProps {
  items: { label: string; to?: string }[]
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="text-taskly-caption text-taskly-text-muted flex min-w-0 items-center gap-2 tracking-[0.04em] uppercase">
        {items.map(({ label, to }, index) => (
          <li
            className="flex min-w-0 items-center gap-2 [&:not(:nth-child(2))]:shrink-0"
            key={`${index}-${label}`}
          >
            {index > 0 && <span aria-hidden="true">›</span>}
            {to ? (
              <Link
                className="hover:text-taskly-action focus-visible:outline-taskly-action truncate focus-visible:outline-2 focus-visible:outline-offset-2"
                to={to}
              >
                {label}
              </Link>
            ) : (
              <span
                aria-current="page"
                className="text-taskly-brand-text truncate"
              >
                {label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
