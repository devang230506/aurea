import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-theme-soft">
        <li>
          <Link
            href="/"
            className="min-h-[44px] inline-flex items-center px-1.5 -ml-1.5 hover:text-theme-accent-text transition-colors"
          >
            Home
          </Link>
        </li>
        {items.map((item) => (
          <li key={item.label} className="inline-flex items-center gap-1.5">
            <ChevronRight className="w-3.5 h-3.5 text-theme-muted shrink-0" aria-hidden="true" />
            {item.href ? (
              <Link
                href={item.href}
                className="min-h-[44px] inline-flex items-center px-1 hover:text-theme-accent-text transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <span className="min-h-[44px] inline-flex items-center font-medium text-theme-text" aria-current="page">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
