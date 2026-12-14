
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function verificarSuperadmin() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data, error } = await supabase.rpc("is_superadmin");

  if (error || data !== true) {
    redirect("/");
  }

  return user;
}
