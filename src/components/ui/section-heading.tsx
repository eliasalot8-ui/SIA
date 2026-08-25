import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: { href: string; label: string };
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end", className)}>
      <div className="flex flex-col gap-2">
        {eyebrow && (
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-brand-600">
            {eyebrow}
          </span>
        )}
        <h2 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">{title}</h2>
        {description && <p className="max-w-2xl text-sm text-ink-500 sm:text-base">{description}</p>}
      </div>

      {action && (
        <Link
          href={action.href}
          className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          {action.label}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
      )}
    </div>
  );
}
