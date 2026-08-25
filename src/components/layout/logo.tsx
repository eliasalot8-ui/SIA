import { cn } from "@/lib/utils/cn";

// Recreación en SVG/CSS del isologo de SIA (grilla de 4 módulos + texto).
// No depende de ningún archivo de imagen, así nunca se rompe. Si más
// adelante quieren usar el archivo oficial en alta resolución, basta con
// reemplazar el contenido de este componente por un <Image src="/images/brand/logo.png" .../>.
export function Logo({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const isLight = tone === "light";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className={cn(
          "grid grid-cols-2 gap-0.5 rounded-[6px] p-1.5",
          isLight ? "bg-white" : "bg-brand-500"
        )}
        aria-hidden
      >
        <span className={cn("h-2 w-2 rounded-[1.5px]", isLight ? "bg-brand-500" : "bg-white")} />
        <span
          className={cn(
            "h-2 w-2 rounded-[1.5px]",
            isLight ? "bg-brand-500/40" : "bg-white/50"
          )}
        />
        <span
          className={cn(
            "h-2 w-2 rounded-[1.5px]",
            isLight ? "bg-brand-500/40" : "bg-white/50"
          )}
        />
        <span className={cn("h-2 w-2 rounded-[1.5px]", isLight ? "bg-brand-500" : "bg-white")} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-xl font-bold tracking-tight",
            isLight ? "text-white" : "text-ink-900"
          )}
        >
          SIA
        </span>
        <span
          className={cn(
            "text-[9px] font-semibold tracking-[0.18em] uppercase",
            isLight ? "text-white/85" : "text-ink-500"
          )}
        >
          Agro &amp; Jardín
        </span>
      </span>
    </span>
  );
}
