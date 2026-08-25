import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Logo } from "./logo";
import { InstagramIcon, FacebookIcon } from "@/components/ui/social-icons";
import { siteConfig } from "@/lib/config/site";

const columns = [
  {
    title: "Tienda",
    links: [
      { href: "/tienda", label: "Todos los productos" },
      { href: "/tienda?oferta=1", label: "Ofertas" },
      { href: "/nosotros", label: "Nosotros" },
      { href: "/contacto", label: "Contacto" },
    ],
  },
  {
    title: "Mi cuenta",
    links: [
      { href: "/identificarse", label: "Identificarse" },
      { href: "/carrito", label: "Carrito" },
      { href: "/cuenta/pedidos", label: "Mis pedidos" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-20 bg-ink-900 text-ink-200">
      <Container className="grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="flex flex-col gap-4">
          <Logo tone="light" />
          <p className="max-w-xs text-sm leading-relaxed text-ink-300">
            {siteConfig.description}
          </p>
          <div className="flex gap-3 pt-1">
            <a
              href={siteConfig.social.instagram}
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="rounded-full bg-white/10 p-2 transition-colors hover:bg-brand-500"
            >
              <InstagramIcon className="h-4 w-4" />
            </a>
            <a
              href={siteConfig.social.facebook}
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="rounded-full bg-white/10 p-2 transition-colors hover:bg-brand-500"
            >
              <FacebookIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        {columns.map((col) => (
          <div key={col.title} className="flex flex-col gap-3">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-white">
              {col.title}
            </h3>
            <ul className="flex flex-col gap-2 text-sm text-ink-300">
              {col.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="transition-colors hover:text-brand-400">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="flex flex-col gap-3">
          <h3 className="font-display text-sm font-semibold uppercase tracking-wide text-white">
            Visitanos
          </h3>
          <ul className="flex flex-col gap-3 text-sm text-ink-300">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              {siteConfig.contact.address}
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              {siteConfig.contact.phone}
            </li>
            <li className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-brand-400" />
              {siteConfig.contact.email}
            </li>
            <li className="text-xs text-ink-400">{siteConfig.contact.hours}</li>
          </ul>
        </div>
      </Container>

      <div className="border-t border-white/10 py-5">
        <Container className="flex flex-col items-center justify-between gap-2 text-xs text-ink-400 sm:flex-row">
          <p>© {new Date().getFullYear()} {siteConfig.legalName}. Todos los derechos reservados.</p>
          <p>Rafaela, Santa Fe · Argentina</p>
        </Container>
      </div>
    </footer>
  );
}
