import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import EquipePortaria from "./equipe";

export default function GestaoPortariaPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 text-white p-3 sm:p-4 md:p-6">
          <div className="max-w-4xl mx-auto">
            <div className="text-slate-400 text-center py-12">
              Carregando gestão da equipe...
            </div>
          </div>
        </main>
      }
    >
      <GestaoPortariaConteudo />
    </Suspense>
  );
}

async function GestaoPortariaConteudo() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: perfil } = await supabase
    .from("profiles")
    .select("id, nome, role, condominio_id")
    .eq("id", user.id)
    .single();

  if (
    !perfil ||
    !["sindico", "subsindico"].includes(perfil.role) ||
    !perfil.condominio_id
  ) {
    redirect("/portaria");
  }

  const { data: equipe, error } = await supabase
    .from("portaria_equipe")
    .select("id, profile_id, funcao, ativo, created_at")
    .eq("condominio_id", perfil.condominio_id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erro ao carregar equipe da portaria:", error);
  }

  const profileIds = (equipe ?? []).map((item) => item.profile_id);

  let perfis: {
    id: string;
    nome: string | null;
    email: string | null;
    telefone: string | null;
  }[] = [];

  if (profileIds.length > 0) {
    const { data } = await supabase
      .from("profiles")
      .select("id, nome, email, telefone")
      .in("id", profileIds);

    perfis = data ?? [];
  }

  const mapaPerfis = new Map(perfis.map((item) => [item.id, item]));

  const funcionarios = (equipe ?? []).map((item) => ({
    id: item.id,
    profile_id: item.profile_id,
    funcao: item.funcao,
    ativo: item.ativo,
    created_at: item.created_at,
    nome: mapaPerfis.get(item.profile_id)?.nome ?? "Nome não encontrado",
    email: mapaPerfis.get(item.profile_id)?.email ?? "",
    telefone: mapaPerfis.get(item.profile_id)?.telefone ?? "",
  }));

  return (
    <main className="min-h-screen bg-slate-950 text-white px-3 py-3 sm:px-4 md:px-6 md:py-5">
      <div className="max-w-4xl mx-auto space-y-4">
        {/* O cabeçalho global deve ser sempre o primeiro elemento da página. */}
        <Header
          showBackButton={true}
          backUrl="/portaria"
          backText="Voltar"
        />

        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-slate-800 pb-3">
          <h1 className="text-lg sm:text-xl font-bold text-white">
            Gestão da equipe
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Cadastre e gerencie os funcionários responsáveis pela portaria.
          </p>
        </div>

        {error && (
          <div className="bg-red-950/40 border border-red-800 text-red-300 rounded-xl p-3 text-sm">
            Não foi possível carregar a equipe. Verifique as permissões do banco de dados.
          </div>
        )}

        <EquipePortaria
          funcionariosIniciais={funcionarios}
          condominioId={perfil.condominio_id}
        />
      </div>
    </main>
  );
}
