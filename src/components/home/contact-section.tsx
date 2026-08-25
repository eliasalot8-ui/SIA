import { Mail, MessageCircle, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import { LinkButton } from "@/components/ui/button";
import { siteConfig, buildWhatsAppUrl } from "@/lib/config/site";

export function ContactSection() {
  return (
    <section className="py-14 sm:py-20">
      <Container>
        <div className="flex flex-col items-start justify-between gap-8 rounded-card bg-brand-500 p-8 sm:flex-row sm:items-center sm:p-12">
          <div className="flex flex-col gap-2 text-white">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              ¿Tenés una consulta puntual?
            </h2>
            <p className="max-w-md text-white/85">
              Escribinos por WhatsApp y te respondemos directo, o llamanos en nuestro horario de
              atención.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <LinkButton
              href={buildWhatsAppUrl("Hola SIA Agro, tengo una consulta.")}
              target="_blank"
              variant="secondary"
              size="lg"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </LinkButton>
            <LinkButton
              href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`}
              variant="outline"
              size="lg"
              className="border-white/40 bg-transparent text-white hover:border-white hover:text-white"
            >
              <Phone className="h-4 w-4" />
              Llamar
            </LinkButton>
            <LinkButton
              href={`mailto:${siteConfig.contact.email}`}
              variant="outline"
              size="lg"
              className="border-white/40 bg-transparent text-white hover:border-white hover:text-white"
            >
              <Mail className="h-4 w-4" />
              Email
            </LinkButton>
          </div>
        </div>
      </Container>
    </section>
  );
}
