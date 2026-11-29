import { Link } from "react-router";
import { ChevronRight } from "lucide-react";

export type BreadcrumbItem = {
  readonly label: string;
  readonly path?: string;
};

type SeoBreadcrumbsProps = {
  items: readonly BreadcrumbItem[];
  className?: string;
};

export default function SeoBreadcrumbs({ items, className = "" }: SeoBreadcrumbsProps) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={`text-xs text-neutral-500 ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="inline-flex items-center gap-1.5">
              {index > 0 && (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-neutral-400" aria-hidden="true" />
              )}
              {item.path && !isLast ? (
                <Link
                  to={item.path}
                  className="font-medium text-neutral-500 transition hover:text-[#1d1d1f] hover:underline underline-offset-4"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isLast ? "font-semibold text-[#1d1d1f]" : "font-medium text-neutral-500"}
                >
                  {item.label}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
