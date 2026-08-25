"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Search, ShoppingCart, User, X } from "lucide-react";
import { Logo } from "./logo";
import { CartBadge } from "./cart-badge";
import { cn } from "@/lib/utils/cn";

const NAV_LINKS = [
  { href: "/", label: "Inicio" },
  { href: "/tienda", label: "Tienda" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  // Cierra el menú mobile al cambiar de ruta. Se ajusta durante el
  // render (patrón recomendado por React para "resetear estado
  // cuando cambia una prop") en vez de un useEffect, así no dispara
  // un render de más.
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setMobileOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const compact = scrolled || mobileOpen;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full transition-all duration-300",
        compact
          ? "bg-brand-500 shadow-lg shadow-brand-900/15"
          : "bg-white/95 backdrop-blur border-b border-ink-100"
      )}
    >
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" aria-label="SIA Agro Rafaela — ir al inicio" className="shrink-0">
          <Logo tone={compact ? "light" : "dark"} />
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-semibold uppercase tracking-wide transition-colors",
                  compact
                    ? active
                      ? "text-white"
                      : "text-white/75 hover:text-white"
                    : active
                      ? "text-brand-600"
                      : "text-ink-700 hover:text-brand-600"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/tienda"
            aria-label="Buscar productos"
            className={cn(
              "hidden rounded-full p-2.5 transition-colors sm:inline-flex",
              compact ? "text-white hover:bg-white/15" : "text-ink-700 hover:bg-ink-100"
            )}
          >
            <Search className="h-5 w-5" />
          </Link>

          <Link
            href="/identificarse"
            className={cn(
              "hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-semibold transition-colors md:inline-flex",
              compact ? "text-white hover:bg-white/15" : "text-ink-700 hover:bg-ink-100"
            )}
          >
            <User className="h-4 w-4" />
            Identificarse
          </Link>

          <Link
            href="/carrito"
            aria-label="Ver carrito"
            className={cn(
              "relative rounded-full p-2.5 transition-colors",
              compact ? "text-white hover:bg-white/15" : "text-ink-700 hover:bg-ink-100"
            )}
          >
            <ShoppingCart className="h-5 w-5" />
            <CartBadge />
          </Link>

          <button
            type="button"
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setMobileOpen((v) => !v)}
            className={cn(
              "rounded-full p-2.5 transition-colors lg:hidden",
              compact ? "text-white hover:bg-white/15" : "text-ink-700 hover:bg-ink-100"
            )}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/15 bg-brand-500 px-4 pb-5 pt-2 lg:hidden">
          <nav className="flex flex-col divide-y divide-white/15">
            {[...NAV_LINKS, { href: "/identificarse", label: "Identificarse" }].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="py-3 text-base font-semibold text-white/90 hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
