export function stockLabel(stock: number) {
  if (stock <= 0) return "Sin stock";
  if (stock === 1) return "Última unidad";
  return `${stock} disponibles`;
}

export function stockTone(stock: number): "out" | "low" | "ok" {
  if (stock <= 0) return "out";
  if (stock <= 3) return "low";
  return "ok";
}
