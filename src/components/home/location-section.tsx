import { Clock, MapPin, Navigation } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { LinkButton } from "@/components/ui/button";
import { siteConfig } from "@/lib/config/site";

export function LocationSection() {
  return (
    <section className="py-14 sm:py-20">
      <Container className="flex flex-col gap-8">
        <SectionHeading eyebrow="Encontranos" title="Nuestra ubicación" />

        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="overflow-hidden rounded-card border border-ink-100">
            <iframe
              title="Ubicación de SIA Agro Rafaela en Google Maps"
              src={siteConfig.maps.embedUrl}
              width="100%"
              height="380"
              style={{ border: 0 }}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="flex flex-col justify-center gap-5 rounded-card border border-ink-100 bg-ink-50/60 p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-brand-600" />
              <div>
                <p className="font-semibold text-ink-900">Dirección</p>
                <p className="text-sm text-ink-500">{siteConfig.contact.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-brand-600" />
              <div>
                <p className="font-semibold text-ink-900">Horarios</p>
                <p className="text-sm text-ink-500">{siteConfig.contact.hours}</p>
              </div>
            </div>

            <LinkButton
              href={siteConfig.maps.directionsUrl}
              target="_blank"
              variant="outline"
              className="mt-2 w-fit"
            >
              <Navigation className="h-4 w-4" />
              Cómo llegar
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
