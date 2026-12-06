import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";

export async function getSession() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, profile: null };
  const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
  return { supabase, user, profile };
}

export function homeFor(role) {
  return role === "admin" ? "/admin" : role === "doctor" ? "/doctor" : "/patient";
}

/** Server-side guard: only `role` may view this page. */
export async function requireRole(role) {
  const s = await getSession();
  if (!s.user) redirect("/login");
  if (s.profile?.role !== role) redirect(homeFor(s.profile?.role));
  return s;
}
