import { ArrowRight, MapPin, Phone } from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/config/site";

export function Hero() {
  return (
    <section
      className="relative flex min-h-[86vh] items-end overflow-hidden bg-ink-900 bg-cover bg-center sm:min-h-[90vh]"
      style={{ backgroundImage: `url(${siteConfig.media.heroBackground})` }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/70 to-ink-900/20" />

      <Container className="relative z-10 flex flex-col gap-6 pb-16 pt-32 sm:pb-20">
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wide text-white backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse-soft" />
          Distribuidor oficial de marcas líderes
        </span>

        <h1 className="max-w-2xl font-display text-4xl font-bold leading-[1.05] text-white sm:text-5xl lg:text-6xl">
          Repuestos agrícolas y herramientas para que el campo no pare.
        </h1>

        <p className="max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
          Motosierras, desmalezadoras, bombas de fumigación, lubricantes y repuestos originales.
          Stock real, atención directa y retiro o envío en Rafaela.
        </p>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <LinkButton href="/tienda" size="lg" className="group">
            Ver la tienda
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </LinkButton>
          <LinkButton
            href={siteConfig.maps.directionsUrl}
            variant="outline"
            size="lg"
            target="_blank"
            className="border-white/30 bg-white/5 text-white hover:border-white hover:text-white"
          >
            <MapPin className="h-4 w-4" />
            Cómo llegar
          </LinkButton>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/15 pt-5 text-sm text-white/75">
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-brand-400" />
            {siteConfig.contact.address}
          </span>
          <span className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-brand-400" />
            {siteConfig.contact.phone}
          </span>
        </div>
      </Container>
    </section>
  );
}
