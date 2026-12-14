
import "server-only";
import { createClient } from "@supabase/supabase-js";

function obterConfiguracao() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

  if (!supabaseUrl) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL não configurada.");
  }

  if (!supabaseSecretKey) {
    throw new Error("SUPABASE_SECRET_KEY não configurada.");
  }

  return { supabaseUrl, supabaseSecretKey };
}

export function createAdminClient() {
  const { supabaseUrl, supabaseSecretKey } = obterConfiguracao();

  return createClient(supabaseUrl, supabaseSecretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

// Mantém compatibilidade com as rotas existentes do sistema.
export const supabaseAdmin = createAdminClient();
