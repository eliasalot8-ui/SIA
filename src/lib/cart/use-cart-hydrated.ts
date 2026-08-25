"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

// El store de carrito persiste en localStorage, que no existe en el
// servidor. useSyncExternalStore devuelve `false` en el snapshot del
// servidor (y en el primer render del cliente, antes de hidratar) y
// `true` una vez montado, evitando el mismatch de hidratación sin
// necesitar un useEffect que haga setState.
export function useCartHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
