import { CheckCircle2 } from "lucide-react";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/config/site";

const POINTS = [
  "Más de una década asesorando a productores y jardines de Rafaela.",
  "Stock real y actualizado: lo que ves publicado, lo tenemos.",
  "Repuestos originales y compatibles para las principales marcas del agro.",
  "Retiro en el local o envío a domicilio en la zona.",
];

export function AboutSection() {
  return (
    <section className="py-14 sm:py-20">
      <Container className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div
          className="aspect-[4/3] rounded-card bg-ink-100 bg-cover bg-center"
          style={{ backgroundImage: `url(${siteConfig.media.tiendaSection})` }}
          role="img"
          aria-label="Interior del local de SIA Agro Rafaela"
        />

        <div className="flex flex-col gap-5">
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-brand-600">
            Sobre SIA
          </span>
          <h2 className="font-display text-2xl font-bold text-ink-900 sm:text-3xl">
            Repuestos, herramientas y asesoramiento real para el campo y el jardín.
          </h2>
          <p className="text-ink-500">
            Somos un local de Rafaela especializado en repuestos agrícolas, motoimplementos y
            herramientas. Trabajamos con distribución oficial de marcas líderes y con gente que
            conoce lo que vende: si no sabemos qué repuesto necesitás, te ayudamos a encontrarlo.
          </p>

          <ul className="flex flex-col gap-3">
            {POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm text-ink-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
