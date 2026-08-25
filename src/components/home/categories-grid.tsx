import Link from "next/link";
import {
  Axe,
  Battery,
  Droplet,
  HardHat,
  Package,
  Sprout,
  Wrench,
  Zap,
} from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Category } from "@/lib/types/database.types";

const ICONS: Record<string, typeof Wrench> = {
  "motosierras-motoguadanas": Axe,
  "bombas-fumigacion": Droplet,
  "repuestos-agricolas": Sprout,
  herramientas: Wrench,
  "aceites-lubricantes": Droplet,
  baterias: Battery,
  "indumentaria-seguridad": HardHat,
  "accesorios-repuestos": Zap,
};

export function CategoriesGrid({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="py-14 sm:py-20">
      <Container className="flex flex-col gap-8">
        <SectionHeading eyebrow="Explorá" title="Categorías" />

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {categories.map((category) => {
            const Icon = ICONS[category.slug] ?? Package;
            return (
              <Link
                key={category.id}
                href={`/tienda?categoria=${category.slug}`}
                className="group flex flex-col items-start gap-3 rounded-card border border-ink-100 bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-ink-900/5"
              >
                <span className="rounded-full bg-brand-50 p-2.5 text-brand-600 transition-colors group-hover:bg-brand-500 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-medium leading-tight text-ink-900">{category.name}</span>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
