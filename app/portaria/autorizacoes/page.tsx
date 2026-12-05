import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import Autorizacoes from "./autorizacoes";

export default function AutorizacoesPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 text-white px-3 py-3 sm:px-4 md:px-6 md:py-5">
          <div className="max-w-4xl mx-auto">
            <div className="text-slate-400 text-center py-12">
              Carregando liberações de acesso...
            </div>
          </div>
        </main>
      }
    >
      <AutorizacoesConteudo />
    </Suspense>
  );
}

async function AutorizacoesConteudo() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: perfil } = await supabase
    .from("profiles")
    .select("id, nome, role, condominio_id, unidade_id")
    .eq("id", user.id)
    .single();

  if (
    !perfil ||
    !["morador", "sindico", "subsindico"].includes(perfil.role) ||
    !perfil.condominio_id
  ) {
    redirect("/portaria");
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white px-3 py-3 sm:px-4 md:px-6 md:py-5">
      <div className="max-w-4xl mx-auto space-y-4">
        <Header
          showBackButton={true}
          backUrl={perfil.role === "morador" ? "/protected" : "/portaria"}
          backText="Voltar"
        />
        <Suspense
          fallback={
            <div className="text-center text-slate-400 py-8">
              Carregando...
            </div>
          }
        >
          <Autorizacoes
            usuarioId={perfil.id}
            condominioId={perfil.condominio_id}
            unidadeId={perfil.unidade_id}
            nomeUsuario={perfil.nome ?? ""}
            perfil={perfil.role}
          />
        </Suspense>
      </div>
    </main>
  );
}
