
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { Package, AlertCircle, History } from "lucide-react";
import OperacaoEntregas from "./operacao";

export const instant = false;

export default async function PortariaEntregasPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile) redirect("/");

  const { data: condominioId } = await supabase.rpc(
    "current_condominio_id"
  );

  if (!condominioId) redirect("/portaria");

  const { data: isAdmin } = await supabase.rpc(
    "is_admin_in_condominio",
    { p_condominio_id: condominioId }
  );

  const { data: isFuncionario } = await supabase.rpc(
    "is_portaria_funcionario",
    { p_condominio_id: condominioId }
  );

  if (isAdmin !== true && isFuncionario !== true) {
    redirect("/");
  }

  const [
    { data: unidades, error: unidadesError },
    { data: esperadas, error: esperadasError },
    { data: entregas, error: entregasError },
  ] = await Promise.all([
    supabase
      .from("unidades")
      .select("id, nome")
      .eq("condominio_id", condominioId)
      .eq("ativo", true)
      .order("nome"),

    supabase
      .from("entregas")
      .select(
        "id, unidade_id, destinatario_id, transportadora, codigo_rastreio, previsao_entrega, observacoes, created_at"
      )
      .eq("condominio_id", condominioId)
      .eq("status", "esperada")
      .order("created_at", { ascending: true }),

    supabase
      .from("entregas")
      .select(
        "id, unidade_id, transportadora, observacoes, recebido_em, destinatario_id"
      )
      .eq("condominio_id", condominioId)
      .eq("status", "disponivel")
      .order("recebido_em", { ascending: false }),
  ]);

  const destinatariosIds = Array.from(
    new Set(
      [
        ...(esperadas ?? []).map((entrega) => entrega.destinatario_id),
        ...(entregas ?? []).map((entrega) => entrega.destinatario_id),
      ].filter((id): id is string => Boolean(id))
    )
  );

  let moradores: {
    id: string;
    nome: string;
    unidade_id: number | null;
    whatsapp: string | null;
    telefone: string | null;
  }[] = [];

  let moradoresError = null;

  if (destinatariosIds.length > 0) {
    const resultadoMoradores = await supabase
      .from("profiles")
      .select("id, nome, unidade_id, whatsapp, telefone")
      .in("id", destinatariosIds);

    moradores = resultadoMoradores.data ?? [];
    moradoresError = resultadoMoradores.error;
  }

  const erro =
    unidadesError ||
    moradoresError ||
    esperadasError ||
    entregasError;

  if (erro) {
    console.error("Erro ao carregar dados das entregas:", erro);
  }

  return (
    <main className="min-h-screen bg-slate-900 text-white">
      <div className="max-w-4xl mx-auto px-4 py-5 md:px-8 md:py-8 space-y-5">
        <Header
          showBackButton
          backUrl="/portaria/painel"
          backText="Painel"
        />

        <header className="border-b border-slate-700 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-500/10 rounded-xl">
              <Package className="w-7 h-7 text-amber-400" />
            </div>

            <div>
              <h1 className="text-2xl font-bold">
                Controle de encomendas
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Recebimentos e retiradas da portaria.
              </p>
            </div>
          </div>
        </header>

        <Link
          href="/portaria/entregas/historico"
          className="flex items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-800/70 p-4 hover:bg-slate-800 transition"
        >
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-sky-500/10 p-2">
              <History className="h-5 w-5 text-sky-400" />
            </div>
            <div>
              <p className="font-semibold text-white">
                Histórico de encomendas
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Consulte recebimentos, retiradas, avisos e anexos.
              </p>
            </div>
          </div>
          <span className="text-slate-400 text-xl">›</span>
        </Link>

        {erro ? (
          <div className="bg-red-900/20 border border-red-800 rounded-xl p-4 flex gap-3 text-red-300">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm">
              Não foi possível carregar todos os dados. Verifique as
              permissões de leitura das unidades, moradores e entregas.
            </p>
          </div>
        ) : (
          <OperacaoEntregas
            condominioId={condominioId}
            unidades={unidades ?? []}
            moradores={moradores}
            esperadas={esperadas ?? []}
            entregas={entregas ?? []}
          />
        )}
      </div>
    </main>
  );
}
