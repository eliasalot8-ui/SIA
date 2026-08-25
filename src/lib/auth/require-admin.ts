import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// Segunda barrera de seguridad (la primera es el middleware, que sólo
// exige sesión). Esta confirma el ROL admin consultando profiles con
// el propio cliente del usuario, así que sigue pasando por RLS.
// Se usa en el layout de /admin y de nuevo dentro de cada server
// action de escritura, porque las acciones no heredan protección de
// layouts.
export async function requireAdmin() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/admin/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/admin/login?error=unauthorized");

  return { supabase, user };
}
