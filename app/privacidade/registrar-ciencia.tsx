
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Loader2 } from "lucide-react";

type Props = {
  condominioId: number;
  versao: string;
};

export default function RegistrarCiencia({
  condominioId,
  versao,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  async function registrar() {
    setLoading(true);
    setErro("");

    try {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Sua sessão expirou. Entre novamente.");
      }

      const { error: insertError } = await supabase
        .from("aceites_politica_privacidade")
        .insert({
          usuario_id: user.id,
          condominio_id: condominioId,
          versao_politica: versao,
        });

      if (insertError && insertError.code !== "23505") {
        throw insertError;
      }

      // Ciência registrada. Retorna automaticamente ao painel.
      router.replace("/protected");
      router.refresh();
    } catch (error) {
      console.error("Erro ao registrar ciência:", error);

      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível registrar sua ciência."
      );

      setLoading(false);
    }
  }

  return (
    <div className="mt-6">
      <Button
        onClick={registrar}
        disabled={loading}
        className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Registrando...
          </>
        ) : (
          <>
            <ShieldCheck className="mr-2 h-4 w-4" />
            Li e estou ciente
          </>
        )}
      </Button>

      {erro && (
        <p className="text-sm text-red-400 mt-3">
          {erro}
        </p>
      )}
    </div>
  );
}
