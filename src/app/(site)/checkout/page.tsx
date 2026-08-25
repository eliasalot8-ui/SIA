"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { useCartStore } from "@/lib/cart/cart-store";
import { useCartHydrated } from "@/lib/cart/use-cart-hydrated";
import { formatPrice } from "@/lib/utils/format";
import { siteConfig } from "@/lib/config/site";
import { checkoutSchema, type CheckoutFormValues } from "@/lib/validation/checkout";
import { submitOrder } from "@/app/(site)/actions/checkout";
import { CONFIRMATION_STORAGE_KEY } from "@/lib/orders/confirmation-storage";
import { cn } from "@/lib/utils/cn";

const emptyForm: CheckoutFormValues = {
  firstName: "",
  lastName: "",
  phone: "",
  email: "",
  deliveryMethod: "pickup",
  province: "",
  city: "",
  postalCode: "",
  address: "",
  addressNumber: "",
  addressExtra: "",
  notes: "",
};

export default function CheckoutPage() {
  const hydrated = useCartHydrated();
  const router = useRouter();
  const items = useCartStore((state) => state.items);
  const subtotal = useCartStore((state) => state.subtotal());
  const clear = useCartStore((state) => state.clear);

  const [form, setForm] = useState<CheckoutFormValues>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  useEffect(() => {
    if (hydrated && items.length === 0) router.replace("/carrito");
  }, [hydrated, items.length, router]);

  const shippingCost = useMemo(() => {
    if (form.deliveryMethod === "pickup") return 0;
    if (subtotal >= siteConfig.shipping.freeShippingThreshold) return 0;
    return siteConfig.shipping.flatRate;
  }, [form.deliveryMethod, subtotal]);

  const total = subtotal + shippingCost;

  function update<K extends keyof CheckoutFormValues>(key: K, value: CheckoutFormValues[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setServerError(null);

    const parsed = checkoutSchema.safeParse(form);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) fieldErrors[String(issue.path[0])] = issue.message;
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSubmitting(true);

    const result = await submitOrder({
      ...parsed.data,
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    });

    setSubmitting(false);

    if (!result.ok) {
      setServerError(result.message);
      if (result.fieldErrors) setErrors(result.fieldErrors);
      return;
    }

    sessionStorage.setItem(
      CONFIRMATION_STORAGE_KEY(result.order.id),
      JSON.stringify({ order: result.order, items: result.items })
    );
    clear();
    router.push(`/checkout/confirmacion/${result.order.id}`);
  }

  if (!hydrated || items.length === 0) {
    return (
      <Container className="py-16">
        <div className="h-64 animate-pulse rounded-card bg-ink-50" />
      </Container>
    );
  }

  return (
    <Container className="flex flex-col gap-8 py-10 sm:py-14">
      <h1 className="font-display text-3xl font-bold text-ink-900">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="flex flex-col gap-8">
          <section className="flex flex-col gap-4 rounded-card border border-ink-100 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-ink-900">Datos personales</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nombre" htmlFor="firstName" required error={errors.firstName}>
                <Input
                  id="firstName"
                  value={form.firstName}
                  onChange={(e) => update("firstName", e.target.value)}
                  autoComplete="given-name"
                />
              </Field>
              <Field label="Apellido" htmlFor="lastName" required error={errors.lastName}>
                <Input
                  id="lastName"
                  value={form.lastName}
                  onChange={(e) => update("lastName", e.target.value)}
                  autoComplete="family-name"
                />
              </Field>
              <Field label="Teléfono" htmlFor="phone" required error={errors.phone}>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => update("phone", e.target.value)}
                  autoComplete="tel"
                  placeholder="+54 9 3401 000000"
                />
              </Field>
              <Field label="Email" htmlFor="email" required error={errors.email}>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  autoComplete="email"
                />
              </Field>
            </div>
          </section>

          <section className="flex flex-col gap-4 rounded-card border border-ink-100 bg-white p-6">
            <h2 className="font-display text-lg font-bold text-ink-900">Entrega</h2>

            <div className="grid gap-3 sm:grid-cols-2">
              {(
                [
                  { value: "pickup", label: "Retiro en el local", detail: siteConfig.contact.address },
                  { value: "shipping", label: "Envío a domicilio", detail: "Se calcula según tu dirección" },
                ] as const
              ).map((opt) => (
                <label
                  key={opt.value}
                  className={cn(
                    "flex cursor-pointer flex-col gap-1 rounded-control border-2 p-4 transition-colors",
                    form.deliveryMethod === opt.value
                      ? "border-brand-500 bg-brand-50"
                      : "border-ink-200 hover:border-ink-300"
                  )}
                >
                  <span className="flex items-center gap-2 font-medium text-ink-900">
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value={opt.value}
                      checked={form.deliveryMethod === opt.value}
                      onChange={() => update("deliveryMethod", opt.value)}
                      className="accent-brand-500"
                    />
                    {opt.label}
                  </span>
                  <span className="text-xs text-ink-500">{opt.detail}</span>
                </label>
              ))}
            </div>

            {form.deliveryMethod === "shipping" && (
              <div className="grid gap-4 pt-2 sm:grid-cols-2">
                <Field label="Provincia" htmlFor="province" required error={errors.province}>
                  <Input id="province" value={form.province} onChange={(e) => update("province", e.target.value)} />
                </Field>
                <Field label="Localidad" htmlFor="city" required error={errors.city}>
                  <Input id="city" value={form.city} onChange={(e) => update("city", e.target.value)} />
                </Field>
                <Field label="Código postal" htmlFor="postalCode" error={errors.postalCode}>
                  <Input id="postalCode" value={form.postalCode} onChange={(e) => update("postalCode", e.target.value)} />
                </Field>
                <Field label="Dirección" htmlFor="address" required error={errors.address}>
                  <Input id="address" value={form.address} onChange={(e) => update("address", e.target.value)} />
                </Field>
                <Field label="Número" htmlFor="addressNumber" required error={errors.addressNumber}>
                  <Input
                    id="addressNumber"
                    value={form.addressNumber}
                    onChange={(e) => update("addressNumber", e.target.value)}
                  />
                </Field>
                <Field label="Depto / referencia" htmlFor="addressExtra" error={errors.addressExtra}>
                  <Input
                    id="addressExtra"
                    value={form.addressExtra}
                    onChange={(e) => update("addressExtra", e.target.value)}
                  />
                </Field>
              </div>
            )}

            <Field label="Información adicional" htmlFor="notes" error={errors.notes} className="pt-1">
              <Textarea
                id="notes"
                rows={3}
                value={form.notes}
                onChange={(e) => update("notes", e.target.value)}
                placeholder="Referencias de entrega, horarios, etc. (opcional)"
              />
            </Field>
          </section>
        </div>

        <div className="flex h-fit flex-col gap-4 rounded-card border border-ink-100 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-ink-900">Resumen del pedido</h2>

          <div className="flex flex-col gap-3 divide-y divide-ink-100">
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between gap-3 pt-3 first:pt-0 text-sm">
                <span className="text-ink-600">
                  {item.name} <span className="text-ink-400">× {item.quantity}</span>
                </span>
                <span className="shrink-0 font-medium text-ink-900">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-1.5 border-t border-ink-100 pt-3 text-sm">
            <div className="flex justify-between text-ink-500">
              <span>Subtotal</span>
              <span className="text-ink-900">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-ink-500">
              <span>Envío</span>
              <span className="text-ink-900">{shippingCost === 0 ? "Gratis" : formatPrice(shippingCost)}</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-bold text-ink-900">
              <span>Total</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          {serverError && <p className="text-sm font-medium text-red-600">{serverError}</p>}

          <Button type="submit" size="lg" fullWidth disabled={submitting}>
            {submitting ? "Confirmando..." : "Confirmar compra"}
          </Button>
        </div>
      </form>
    </Container>
  );
}
