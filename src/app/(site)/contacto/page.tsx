import type { Metadata } from "next";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Container } from "@/components/ui/container";
import { LinkButton } from "@/components/ui/button";
import { LocationSection } from "@/components/home/location-section";
import { siteConfig, buildWhatsAppUrl } from "@/lib/config/site";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Contactate con SIA Agro Rafaela por WhatsApp, teléfono o email.",
};

const CHANNELS = [
  {
    icon: MessageCircle,
    title: "WhatsApp",
    detail: "Respuesta rápida en horario comercial",
    action: "Escribir",
    href: buildWhatsAppUrl("Hola SIA Agro, tengo una consulta."),
    external: true,
  },
  {
    icon: Phone,
    title: "Teléfono",
    detail: siteConfig.contact.phone,
    action: "Llamar",
    href: `tel:${siteConfig.contact.phone.replace(/\s/g, "")}`,
    external: false,
  },
  {
    icon: Mail,
    title: "Email",
    detail: siteConfig.contact.email,
    action: "Enviar email",
    href: `mailto:${siteConfig.contact.email}`,
    external: false,
  },
];

export default function ContactoPage() {
  return (
    <div className="flex flex-col">
      <Container className="flex flex-col gap-3 py-12 sm:py-16">
        <span className="text-xs font-bold uppercase tracking-[0.14em] text-brand-600">Contacto</span>
        <h1 className="max-w-2xl font-display text-3xl font-bold text-ink-900 sm:text-4xl">
          ¿En qué te podemos ayudar?
        </h1>
        <p className="max-w-xl text-ink-500">
          Elegí el medio que más te convenga. Te respondemos directo, sin formularios eternos.
        </p>
      </Container>

      <Container className="grid gap-4 pb-12 sm:grid-cols-3 sm:pb-16">
        {CHANNELS.map((channel) => (
          <div
            key={channel.title}
            className="flex flex-col items-start gap-3 rounded-card border border-ink-100 bg-white p-6"
          >
            <span className="rounded-full bg-brand-50 p-2.5 text-brand-600">
              <channel.icon className="h-5 w-5" />
            </span>
            <div>
              <p className="font-semibold text-ink-900">{channel.title}</p>
              <p className="text-sm text-ink-500">{channel.detail}</p>
            </div>
            <LinkButton
              href={channel.href}
              target={channel.external ? "_blank" : undefined}
              variant="outline"
              size="sm"
              className="mt-1"
            >
              {channel.action}
            </LinkButton>
          </div>
        ))}
      </Container>

      <LocationSection />
    </div>
  );
}
