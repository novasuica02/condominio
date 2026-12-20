
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import { History, AlertCircle, ArrowLeft } from "lucide-react";
import HistoricoEntregas from "./historico-client";

export const instant = false;

export default async function HistoricoEntregasPage() {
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
    entregasResult,
    historicoResult,
    whatsappResult,
    anexosResult,
    unidadesResult,
  ] = await Promise.all([
    supabase
      .from("entregas")
      .select(`
        id,
        unidade_id,
        destinatario_id,
        criado_por,
        origem,
        transportadora,
        codigo_rastreio,
        previsao_entrega,
        observacoes,
        status,
        recebido_em,
        recebido_por,
        retirado_em,
        retirado_por,
        retirado_por_nome,
        retirado_por_relacao,
        cancelado_em,
        cancelado_por,
        created_at
      `)
      .eq("condominio_id", condominioId)
      .order("created_at", { ascending: false }),

    supabase
      .from("entregas_historico")
      .select(`
        id,
        entrega_id,
        evento,
        descricao,
        autor_id,
        dados,
        created_at
      `)
      .eq("condominio_id", condominioId)
      .order("created_at", { ascending: true }),

    supabase
      .from("entregas_whatsapp_historico")
      .select(`
        id,
        entrega_id,
        acionado_por,
        telefone_destino,
        acionado_em
      `)
      .eq("condominio_id", condominioId)
      .order("acionado_em", { ascending: true }),

    supabase
      .from("entregas_anexos")
      .select(`
        id,
        entrega_id,
        tipo,
        nome_arquivo,
        caminho_arquivo,
        tipo_mime,
        tamanho,
        autor_id,
        created_at
      `)
      .eq("condominio_id", condominioId)
      .order("created_at", { ascending: true }),

    supabase
      .from("unidades")
      .select("id, nome")
      .eq("condominio_id", condominioId),
  ]);

  const erro =
    entregasResult.error ||
    historicoResult.error ||
    whatsappResult.error ||
    anexosResult.error ||
    unidadesResult.error;

  if (erro) {
    console.error("Erro ao carregar histórico de encomendas:", erro);
  }

  const entregas = entregasResult.data ?? [];
  const historico = historicoResult.data ?? [];
  const whatsapp = whatsappResult.data ?? [];
  const anexos = anexosResult.data ?? [];
  const unidades = unidadesResult.data ?? [];

  const idsPerfis = Array.from(
    new Set(
      [
        ...entregas.flatMap((e) => [
          e.destinatario_id,
          e.criado_por,
          e.recebido_por,
          e.retirado_por,
          e.cancelado_por,
        ]),
        ...historico.map((h) => h.autor_id),
        ...whatsapp.map((w) => w.acionado_por),
        ...anexos.map((a) => a.autor_id),
      ].filter((id): id is string => Boolean(id))
    )
  );

  let perfis: { id: string; nome: string }[] = [];

  if (idsPerfis.length > 0) {
    const { data, error: perfisError } = await supabase
      .from("profiles")
      .select("id, nome")
      .in("id", idsPerfis);

    if (perfisError) {
      console.error("Erro ao consultar nomes do histórico:", perfisError);
    }

    perfis = data ?? [];
  }

  const nomes = new Map(perfis.map((p) => [p.id, p.nome]));
  const unidadesMap = new Map(unidades.map((u) => [u.id, u.nome]));

  const anexosComUrl = await Promise.all(
    anexos.map(async (anexo) => {
      const { data, error: urlError } = await supabase.storage
        .from("entregas")
        .createSignedUrl(anexo.caminho_arquivo, 60 * 60);

      if (urlError) {
        console.error(
          `Erro ao gerar link do anexo ${anexo.id}:`,
          urlError
        );
      }

      return {
        ...anexo,
        url: data?.signedUrl ?? null,
        autor_nome: nomes.get(anexo.autor_id) ?? "Usuário",
      };
    })
  );

  const entregasFormatadas = entregas.map((entrega) => ({
    ...entrega,
    unidade_nome: unidadesMap.get(entrega.unidade_id) ?? `Unidade ${entrega.unidade_id}`,
    morador_nome: entrega.destinatario_id
      ? nomes.get(entrega.destinatario_id) ?? "Morador não identificado"
      : "Não informado",
    criado_por_nome: entrega.criado_por
      ? nomes.get(entrega.criado_por) ?? "Não identificado"
      : null,
    recebido_por_nome: entrega.recebido_por
      ? nomes.get(entrega.recebido_por) ?? "Não identificado"
      : null,
    retirado_por_funcionario_nome: entrega.retirado_por
      ? nomes.get(entrega.retirado_por) ?? "Não identificado"
      : null,
    cancelado_por_nome: entrega.cancelado_por
      ? nomes.get(entrega.cancelado_por) ?? "Não identificado"
      : null,
  }));

  const historicoFormatado = historico.map((item) => ({
    ...item,
    autor_nome: item.autor_id
      ? nomes.get(item.autor_id) ?? "Usuário não identificado"
      : "Sistema",
  }));

  const whatsappFormatado = whatsapp.map((item) => ({
    ...item,
    acionado_por_nome: item.acionado_por
      ? nomes.get(item.acionado_por) ?? "Usuário não identificado"
      : "Não identificado",
  }));

  if (erro) {
    return (
      <main className="min-h-screen bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-4 py-5 md:px-8 md:py-8 space-y-5">
          <Header showBackButton backUrl="/portaria/entregas" backText="Encomendas" />
          <div className="rounded-xl border border-red-800 bg-red-900/20 p-4 text-red-300 flex gap-3">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <p className="text-sm">
              Não foi possível carregar o histórico. Verifique as permissões
              de leitura das tabelas de entregas, histórico, anexos e unidades.
            </p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 text-white">
      <div className="max-w-5xl mx-auto px-4 py-5 md:px-8 md:py-8 space-y-5">
        <Header
          showBackButton
          backUrl="/portaria/entregas"
          backText="Encomendas"
        />

        <header className="border-b border-slate-700 pb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-sky-500/10 p-3">
              <History className="h-7 w-7 text-sky-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">
                Histórico de encomendas
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Consulta de registros, movimentações, avisos e anexos.
              </p>
            </div>
          </div>
        </header>

        <HistoricoEntregas
          entregas={entregasFormatadas}
          historico={historicoFormatado}
          whatsapp={whatsappFormatado}
          anexos={anexosComUrl}
        />

        <div className="pt-2">
          <Link
            href="/portaria/entregas"
            className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar ao controle de encomendas
          </Link>
        </div>
      </div>
    </main>
  );
}