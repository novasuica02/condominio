
"use client";

import { ChangeEvent, useCallback, useEffect, useMemo, useState } from "react";
import {
  Package,
  RefreshCw,
  CalendarDays,
  Truck,
  Clock3,
  CheckCircle2,
  Camera,
  Image as ImageIcon,
  History,
  Plus,
  X,
  UserRound,
  Info,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type StatusEntrega =
  | "esperada"
  | "disponivel"
  | "retirada"
  | "cancelada"
  | "nao_recebida";

type Entrega = {
  id: number;
  condominio_id: number;
  unidade_id: number;
  destinatario_id: string;
  criado_por: string;
  origem: "morador" | "portaria";
  transportadora: string | null;
  codigo_rastreio: string | null;
  previsao_entrega: string | null;
  observacoes: string | null;
  status: StatusEntrega;
  recebido_em: string | null;
  recebido_por: string | null;
  retirado_em: string | null;
  retirado_por: string | null;
  retirado_por_nome: string | null;
  retirado_por_relacao: string | null;
  created_at: string;
  updated_at: string;
};

type Historico = {
  id: number;
  entrega_id: number;
  evento: string;
  descricao: string | null;
  autor_id: string | null;
  dados: Record<string, unknown> | null;
  created_at: string;
};

type Anexo = {
  id: number;
  entrega_id: number;
  tipo: "recebimento" | "retirada";
  nome_arquivo: string;
  caminho_arquivo: string;
  tipo_mime: string;
  tamanho: number;
  created_at: string;
  url?: string;
};

type Props = {
  condominioId: number;
  usuarioId: string;
  nomeUsuario: string;
};

const MAX_FOTO = 5 * 1024 * 1024;
const TIPOS_FOTO = ["image/jpeg", "image/webp"];
const EXTENSOES_FOTO = ["jpg", "jpeg", "webp"];

function formatarData(valor: string | null) {
  if (!valor) return "Não informada";
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return "Não informada";
  return data.toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "short",
  });
}

function formatarStatus(status: StatusEntrega) {
  const mapa: Record<StatusEntrega, { nome: string; classe: string }> = {
    esperada: {
      nome: "Esperada",
      classe: "border-blue-700 bg-blue-950/60 text-blue-300",
    },
    disponivel: {
      nome: "Aguardando retirada",
      classe: "border-amber-700 bg-amber-950/50 text-amber-300",
    },
    retirada: {
      nome: "Retirada",
      classe: "border-green-700 bg-green-950/50 text-green-300",
    },
    cancelada: {
      nome: "Cancelada",
      classe: "border-slate-600 bg-slate-700 text-slate-300",
    },
    nao_recebida: {
      nome: "Não recebida",
      classe: "border-red-800 bg-red-950/50 text-red-300",
    },
  };
  return mapa[status] ?? mapa.esperada;
}

function tamanhoArquivo(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function detalharErro(error: unknown): string {
  if (error instanceof Error) return error.message;

  if (error && typeof error === "object") {
    const e = error as Record<string, unknown>;

    const partes = [
      e.message,
      e.details,
      e.hint,
      e.code ? `Código: ${e.code}` : null,
    ].filter(Boolean);

    if (partes.length) return partes.join(" | ");

    return JSON.stringify(error);
  }

  return String(error);
}

export function EntregasLista({ condominioId, usuarioId, nomeUsuario }: Props) {
  const [entregas, setEntregas] = useState<Entrega[]>([]);
  const [historicos, setHistoricos] = useState<Historico[]>([]);
  const [anexos, setAnexos] = useState<Anexo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const [mostrarCadastro, setMostrarCadastro] = useState(false);
  const [transportadora, setTransportadora] = useState("");
  const [codigoRastreio, setCodigoRastreio] = useState("");
  const [previsao, setPrevisao] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [salvandoEsperada, setSalvandoEsperada] = useState(false);

  const [entregaSelecionada, setEntregaSelecionada] = useState<Entrega | null>(null);
  const [nomeRetirada, setNomeRetirada] = useState("");
  const [relacaoRetirada, setRelacaoRetirada] = useState("");
  const [fotoRetirada, setFotoRetirada] = useState<File | null>(null);
  const [confirmandoRetirada, setConfirmandoRetirada] = useState(false);

  const supabase = useMemo(() => createClient(), []);

  const carregarEntregas = useCallback(async () => {
    setCarregando(true);
    setErro("");

    try {
      const { data, error: erroEntregas } = await supabase
        .from("entregas")
        .select("*")
        .eq("condominio_id", condominioId)
        .eq("destinatario_id", usuarioId)
        .order("created_at", { ascending: false });

      if (erroEntregas) throw erroEntregas;

      const lista = (data ?? []) as Entrega[];
      setEntregas(lista);

      if (lista.length === 0) {
        setHistoricos([]);
        setAnexos([]);
        return;
      }

      const ids = lista.map((item) => item.id);

      const [
        { data: dadosHistorico, error: erroHistorico },
        { data: dadosAnexos, error: erroAnexos },
      ] = await Promise.all([
        supabase
          .from("entregas_historico")
          .select("*")
          .eq("condominio_id", condominioId)
          .in("entrega_id", ids)
          .order("created_at", { ascending: false }),
        supabase
          .from("entregas_anexos")
          .select("*")
          .eq("condominio_id", condominioId)
          .in("entrega_id", ids)
          .order("created_at", { ascending: true }),
      ]);

      if (erroHistorico) throw erroHistorico;
      if (erroAnexos) throw erroAnexos;

      setHistoricos((dadosHistorico ?? []) as Historico[]);

      const anexosComUrl = await Promise.all(
        ((dadosAnexos ?? []) as Anexo[]).map(async (anexo) => {
          const { data: arquivo, error: erroUrl } = await supabase.storage
            .from("entregas")
            .createSignedUrl(anexo.caminho_arquivo, 3600);

          return {
            ...anexo,
            url: !erroUrl ? arquivo?.signedUrl : undefined,
          };
        })
      );

      setAnexos(anexosComUrl);
    } catch (error) {
      console.error("Erro ao carregar entregas:", error);
      setErro("Não foi possível carregar suas encomendas. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }, [condominioId, usuarioId, supabase]);

  useEffect(() => {
    carregarEntregas();
  }, [carregarEntregas]);

  function validarFoto(file: File | null) {
    if (!file) return "";

    const extensao = file.name.split(".").pop()?.toLowerCase() || "";

    if (
      !TIPOS_FOTO.includes(file.type) ||
      !EXTENSOES_FOTO.includes(extensao)
    ) {
      return "Formato não permitido. Selecione uma foto JPG, JPEG ou WEBP.";
    }

    if (file.size > MAX_FOTO) {
      return "A foto não pode ultrapassar 5 MB.";
    }

    return "";
  }

  function selecionarFoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    const erroFoto = validarFoto(file);

    if (erroFoto) {
      setErro(erroFoto);
      setFotoRetirada(null);
      event.target.value = "";
      return;
    }

    setErro("");
    setFotoRetirada(file);
  }

  async function cadastrarEsperada() {
    setErro("");
    setMensagem("");
    setSalvandoEsperada(true);

    try {
      const { error } = await supabase.rpc("entregas_criar_esperada", {
        p_transportadora: transportadora.trim() || null,
        p_codigo_rastreio: codigoRastreio.trim() || null,
        p_previsao_entrega: previsao ? new Date(`${previsao}T12:00:00`).toISOString() : null,
        p_observacoes: observacoes.trim() || null,
      });

      if (error) throw error;

      setTransportadora("");
      setCodigoRastreio("");
      setPrevisao("");
      setObservacoes("");
      setMostrarCadastro(false);
      setMensagem("Encomenda esperada cadastrada com sucesso!");
      await carregarEntregas();
    } catch (error) {
      console.error("Erro ao cadastrar encomenda esperada:", error);
      setErro(
        error instanceof Error
          ? error.message
          : "Não foi possível cadastrar a encomenda."
      );
    } finally {
      setSalvandoEsperada(false);
    }
  }

  async function confirmarRetirada() {
    if (!entregaSelecionada) return;

    const erroFoto = validarFoto(fotoRetirada);
    if (erroFoto) {
      setErro(erroFoto);
      return;
    }

    setErro("");
    setMensagem("");
    setConfirmandoRetirada(true);

    let etapa = "Iniciando confirmação";
    let caminhoFoto: string | null = null;
    let arquivoEnviado = false;
    let retiradaConfirmada = false;

    try {
      // 1. Primeiro envia a foto ao Storage.
      if (fotoRetirada) {
        etapa = "Enviando foto para o armazenamento";

        const extensao =
          fotoRetirada.name.split(".").pop()?.toLowerCase() || "jpg";

        const nomeArquivo = `retirada-${Date.now()}.${extensao}`;

        caminhoFoto = `${condominioId}/${entregaSelecionada.id}/retirada/${nomeArquivo}`;

        const { error: erroUpload } = await supabase.storage
          .from("entregas")
          .upload(caminhoFoto, fotoRetirada, {
            contentType: fotoRetirada.type,
            upsert: false,
          });

        if (erroUpload) {
          throw new Error(detalharErro(erroUpload));
        }

        arquivoEnviado = true;
      }

      // 2. Confirma a retirada no banco.
      etapa = "Confirmando retirada no banco de dados";

      const nomeTerceiro = nomeRetirada.trim();

      const { error: erroConfirmacao } = await supabase.rpc(
        "entregas_confirmar_retirada",
        {
          p_entrega_id: entregaSelecionada.id,
          p_retirado_por_nome: nomeTerceiro || null,
          p_retirado_por_relacao: nomeTerceiro
            ? relacaoRetirada.trim() || null
            : null,
        }
      );

      if (erroConfirmacao) {
        throw new Error(detalharErro(erroConfirmacao));
      }

      retiradaConfirmada = true;

      // 3. Agora registra a foto, pois o status já é retirada.
      if (fotoRetirada && caminhoFoto) {
        etapa = "Registrando foto na tabela entregas_anexos";

        const { error: erroRegistro } = await supabase.rpc(
          "entregas_registrar_anexo",
          {
            p_entrega_id: entregaSelecionada.id,
            p_tipo: "retirada",
            p_nome_arquivo: fotoRetirada.name,
            p_caminho_arquivo: caminhoFoto,
            p_tipo_mime: fotoRetirada.type,
            p_tamanho: fotoRetirada.size,
          }
        );

        if (erroRegistro) {
          throw new Error(detalharErro(erroRegistro));
        }
      }

      // 4. Tudo concluído.
      setEntregaSelecionada(null);
      setNomeRetirada("");
      setRelacaoRetirada("");
      setFotoRetirada(null);

      setMensagem("Retirada confirmada com sucesso. Obrigado!");

      await carregarEntregas();

    } catch (error) {
      const detalhe = detalharErro(error);

      console.error("ERRO NA RETIRADA:", {
        etapa,
        detalhe,
        retiradaConfirmada,
        erroOriginal: error,
      });

      if (retiradaConfirmada) {
        // A retirada foi gravada, mas houve falha ao registrar a foto.
        setEntregaSelecionada(null);
        setNomeRetirada("");
        setRelacaoRetirada("");
        setFotoRetirada(null);

        await carregarEntregas();

        setErro(
          `A retirada foi confirmada, mas ocorreu um erro ao registrar a foto: ${detalhe}`
        );
      } else {
        // Se a confirmação falhou, tenta remover a foto enviada.
        if (arquivoEnviado && caminhoFoto) {
          const { error: erroRemocao } = await supabase.storage
            .from("entregas")
            .remove([caminhoFoto]);

          if (erroRemocao) {
            console.error("Não foi possível remover a foto enviada:", erroRemocao);
          }
        }

        setErro(`${etapa}: ${detalhe}`);
      }
    } finally {
      setConfirmandoRetirada(false);
    }
  }

  const aguardandoRetirada = entregas.filter((item) => item.status === "disponivel");
  const esperadas = entregas.filter((item) => item.status === "esperada");
  const historicoEntregas = entregas.filter(
    (item) => ["retirada", "cancelada", "nao_recebida"].includes(item.status)
  );

  const historicoPorEntrega = useMemo(() => {
    const mapa: Record<number, Historico[]> = {};
    historicos.forEach((item) => {
      (mapa[item.entrega_id] ??= []).push(item);
    });
    return mapa;
  }, [historicos]);

  const anexosPorEntrega = useMemo(() => {
    const mapa: Record<number, Anexo[]> = {};
    anexos.forEach((item) => {
      (mapa[item.entrega_id] ??= []).push(item);
    });
    return mapa;
  }, [anexos]);

  function renderAnexos(entregaId: number) {
    const lista = anexosPorEntrega[entregaId] ?? [];
    if (!lista.length) return null;

    return (
      <div className="mt-2 flex flex-wrap gap-2">
        {lista.map((anexo) => (
          <a
            key={anexo.id}
            href={anexo.url}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-900/70 p-1.5 text-xs text-slate-300 hover:border-blue-500"
          >
            {anexo.url ? (
              <img
                src={anexo.url}
                alt={anexo.nome_arquivo}
                className="h-10 w-10 rounded-md object-cover"
              />
            ) : (
              <ImageIcon size={18} className="text-slate-500" />
            )}
            <span className="max-w-36 break-all">
              {anexo.tipo === "retirada" ? "Retirada" : "Recebimento"} · {anexo.nome_arquivo}
            </span>
          </a>
        ))}
      </div>
    );
  }

  function renderHistorico(entregaId: number) {
    const lista = historicoPorEntrega[entregaId] ?? [];
    if (!lista.length) return null;

    return (
      <div className="mt-2 border-t border-slate-700 pt-2">
        <p className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
          <History size={13} /> Movimentações
        </p>
        <div className="space-y-1.5">
          {lista.map((item) => (
            <div key={item.id} className="text-xs text-slate-400">
              <span className="text-slate-300">{item.descricao || item.evento}</span>
              <span className="ml-2 text-slate-500">{formatarData(item.created_at)}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen w-full flex-1 bg-slate-900 px-3 pb-6 pt-0 text-white sm:px-4 sm:pb-8 md:px-12 md:pb-12">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-2 sm:gap-3">
        <section className="rounded-xl border border-slate-700 bg-slate-800 p-3 sm:p-4 shadow-sm">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="flex items-center gap-2 text-lg sm:text-xl font-bold">
                <Package className="h-5 w-5 sm:h-6 sm:w-6 text-cyan-400" />
                Minhas Entregas
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Acompanhe suas encomendas e confirme quando forem retiradas.
              </p>
            </div>
            <div className="flex flex-row gap-2 sm:flex-row">
              <button
                type="button"
                onClick={carregarEntregas}
                disabled={carregando}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-600 bg-slate-700 px-2.5 py-2 text-xs sm:flex-none sm:px-3 sm:py-2.5 sm:text-sm font-semibold text-white hover:bg-slate-600 disabled:opacity-50"
              >
                <RefreshCw size={15} className={carregando ? "animate-spin" : ""} />
                Atualizar
              </button>
              <button
                type="button"
                onClick={() => {
                  setMostrarCadastro((atual) => !atual);
                  setErro("");
                  setMensagem("");
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-2.5 py-2 text-xs sm:flex-none sm:px-3 sm:py-2.5 sm:text-sm font-semibold text-white hover:bg-blue-500"
              >
                {mostrarCadastro ? <X size={16} /> : <Plus size={16} />}
                {mostrarCadastro ? "Fechar" : "Avisar encomenda"}
              </button>
            </div>
          </div>
        </section>

        {mensagem && (
          <div className="rounded-lg border border-green-700 bg-green-950/40 p-2.5 text-xs sm:p-3 sm:text-sm text-green-300">
            {mensagem}
          </div>
        )}
        {erro && (
          <div className="rounded-lg border border-red-800 bg-red-950/40 p-2.5 text-xs sm:p-3 sm:text-sm text-red-300">
            {erro}
          </div>
        )}

        {mostrarCadastro && (
          <section className="rounded-xl border border-blue-800/70 bg-slate-800 p-3 sm:p-4">
            <div className="mb-2 sm:mb-3">
              <h2 className="text-base sm:text-lg font-bold text-white">Cadastrar encomenda esperada</h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-400">
                Avise a portaria que você está aguardando uma entrega. Esse aviso não autoriza automaticamente a entrada do entregador.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-3">
              <label className="text-xs sm:text-sm text-slate-300">
                Transportadora / loja
                <input
                  value={transportadora}
                  onChange={(e) => setTransportadora(e.target.value)}
                  maxLength={120}
                  placeholder="Ex.: Correios, Mercado Livre..."
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 sm:py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </label>
              <label className="text-xs sm:text-sm text-slate-300">
                Código de rastreio (opcional)
                <input
                  value={codigoRastreio}
                  onChange={(e) => setCodigoRastreio(e.target.value)}
                  maxLength={120}
                  placeholder="Código de rastreamento"
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 sm:py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </label>
              <label className="text-xs sm:text-sm text-slate-300">
                Previsão de entrega
                <input
                  type="date"
                  value={previsao}
                  onChange={(e) => setPrevisao(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 sm:py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </label>
              <label className="text-xs sm:text-sm text-slate-300 sm:col-span-2">
                Observações (opcional)
                <textarea
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  rows={2}
                  maxLength={500}
                  placeholder="Alguma informação útil para a portaria..."
                  className="mt-1 w-full resize-y rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 sm:py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </label>
            </div>

            <div className="mt-2.5 sm:mt-3 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setMostrarCadastro(false)}
                className="rounded-lg border border-slate-600 px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-slate-300 hover:bg-slate-700"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={cadastrarEsperada}
                disabled={salvandoEsperada}
                className="rounded-lg bg-blue-600 px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
              >
                {salvandoEsperada ? "Salvando..." : "Cadastrar encomenda"}
              </button>
            </div>
          </section>
        )}

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-blue-800/70 bg-blue-950/30 p-2 sm:p-3">
            <p className="text-xl sm:text-2xl font-bold text-blue-300">{esperadas.length}</p>
            <p className="text-[11px] sm:text-xs text-blue-200/80">Esperadas</p>
          </div>
          <div className="rounded-xl border border-amber-800/70 bg-amber-950/30 p-2 sm:p-3">
            <p className="text-xl sm:text-2xl font-bold text-amber-300">{aguardandoRetirada.length}</p>
            <p className="text-[11px] sm:text-xs text-amber-200/80">Disponíveis</p>
          </div>
          <div className="rounded-xl border border-green-800/70 bg-green-950/30 p-2 sm:p-3">
            <p className="text-xl sm:text-2xl font-bold text-green-300">
              {entregas.filter((item) => item.status === "retirada").length}
            </p>
            <p className="text-[11px] sm:text-xs text-green-200/80">Retiradas</p>
          </div>
        </div>

        {carregando ? (
          <div className="py-8 sm:py-12 text-center text-sm text-slate-400">Carregando suas encomendas...</div>
        ) : erro && entregas.length === 0 ? (
          <div className="rounded-xl border border-red-800 bg-red-950/30 p-4 sm:p-5 text-center text-sm text-red-300">
            Não foi possível carregar as entregas.
            <button onClick={carregarEntregas} className="mt-3 block w-full underline">Tentar novamente</button>
          </div>
        ) : (
          <>
            <section className="rounded-xl border border-slate-700 bg-slate-800 p-3 sm:p-4">
              <div className="mb-2 sm:mb-3 flex items-center gap-2">
                <Clock3 className="h-4 w-4 sm:h-5 sm:w-5 text-amber-400" />
                <h2 className="text-base sm:text-lg font-bold">Aguardando retirada</h2>
                <span className="ml-auto rounded-full bg-amber-900/70 px-2 py-0.5 sm:px-2.5 sm:py-1 text-xs font-bold text-amber-200">
                  {aguardandoRetirada.length}
                </span>
              </div>

              {aguardandoRetirada.length === 0 ? (
                <p className="rounded-lg border border-dashed border-slate-600 p-3 sm:p-5 text-center text-xs sm:text-sm text-slate-400">
                  Nenhuma encomenda disponível para retirada no momento.
                </p>
              ) : (
                <div className="space-y-2 sm:space-y-3">
                  {aguardandoRetirada.map((entrega) => (
                    <article key={entrega.id} className="rounded-xl border border-amber-800/60 bg-slate-900/60 p-2.5 sm:p-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] sm:text-xs font-semibold ${formatarStatus(entrega.status).classe}`}>
                            {formatarStatus(entrega.status).nome}
                          </span>
                          <h3 className="mt-1.5 text-sm sm:text-base font-bold text-white">
                            {entrega.transportadora || "Encomenda"}
                          </h3>
                        </div>
                        <span className="text-[11px] sm:text-xs text-slate-500">#{entrega.id}</span>
                      </div>
                      {entrega.codigo_rastreio && (
                        <p className="mt-1.5 break-all text-xs text-slate-400">Rastreio: {entrega.codigo_rastreio}</p>
                      )}
                      <p className="mt-1.5 flex items-center gap-2 text-xs text-slate-400">
                        <CalendarDays size={13} /> Recebida em {formatarData(entrega.recebido_em)}
                      </p>
                      {entrega.observacoes && (
                        <p className="mt-1.5 whitespace-pre-wrap text-xs sm:text-sm text-slate-300">{entrega.observacoes}</p>
                      )}
                      {renderAnexos(entrega.id)}
                      {renderHistorico(entrega.id)}
                      <button
                        type="button"
                        onClick={() => {
                          setEntregaSelecionada(entrega);
                          setNomeRetirada("");
                          setRelacaoRetirada("");
                          setFotoRetirada(null);
                          setErro("");
                          setMensagem("");
                        }}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-green-500"
                      >
                        <CheckCircle2 size={17} /> Confirmar retirada
                      </button>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-slate-700 bg-slate-800 p-3 sm:p-4">
              <div className="mb-2 sm:mb-3 flex items-center gap-2">
                <Truck className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />
                <h2 className="text-base sm:text-lg font-bold">Encomendas esperadas</h2>
                <span className="ml-auto rounded-full bg-blue-900/70 px-2 py-0.5 sm:px-2.5 sm:py-1 text-xs font-bold text-blue-200">
                  {esperadas.length}
                </span>
              </div>
              {esperadas.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-400">Você não possui encomendas esperadas cadastradas.</p>
              ) : (
                <div className="space-y-2">
                  {esperadas.map((entrega) => (
                    <article key={entrega.id} className="rounded-lg border border-slate-700 bg-slate-900/50 p-2.5 sm:p-3">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-white">{entrega.transportadora || "Encomenda prevista"}</p>
                        <span className={`rounded-full border px-2 py-0.5 text-[11px] sm:text-xs ${formatarStatus(entrega.status).classe}`}>Esperada</span>
                      </div>
                      {entrega.codigo_rastreio && <p className="mt-1 break-all text-xs text-slate-400">Rastreio: {entrega.codigo_rastreio}</p>}
                      <p className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                        <CalendarDays size={12} /> Previsão: {entrega.previsao_entrega ? formatarData(entrega.previsao_entrega) : "Não informada"}
                      </p>
                      {entrega.observacoes && <p className="mt-1.5 whitespace-pre-wrap text-xs sm:text-sm text-slate-400">{entrega.observacoes}</p>}
                      {renderHistorico(entrega.id)}
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="rounded-xl border border-slate-700 bg-slate-800 p-3 sm:p-4">
              <div className="mb-2 sm:mb-3 flex items-center gap-2">
                <History className="h-4 w-4 sm:h-5 sm:w-5 text-slate-400" />
                <h2 className="text-base sm:text-lg font-bold">Histórico</h2>
              </div>
              {historicoEntregas.length === 0 ? (
                <p className="text-xs sm:text-sm text-slate-400">As encomendas retiradas ou encerradas aparecerão aqui.</p>
              ) : (
                <div className="space-y-2">
                  {historicoEntregas.map((entrega) => (
                    <article key={entrega.id} className="rounded-lg border border-slate-700 bg-slate-900/50 p-2.5 sm:p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-white">{entrega.transportadora || "Encomenda"}</p>
                          <p className="mt-1 text-xs text-slate-400">#{entrega.id} · {formatarData(entrega.retirado_em || entrega.updated_at)}</p>
                        </div>
                        <span className={`rounded-full border px-2 py-0.5 sm:px-2.5 sm:py-1 text-[11px] sm:text-xs font-semibold ${formatarStatus(entrega.status).classe}`}>
                          {formatarStatus(entrega.status).nome}
                        </span>
                      </div>
                      {entrega.status === "retirada" && (
                        <p className="mt-1.5 flex items-center gap-2 text-xs text-green-300">
                          <UserRound size={13} />
                          Retirada por: {entrega.retirado_por_nome || nomeUsuario}
                          {entrega.retirado_por_relacao ? ` (${entrega.retirado_por_relacao})` : ""}
                        </p>
                      )}
                      {renderAnexos(entrega.id)}
                      {renderHistorico(entrega.id)}
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        <div className="flex items-start gap-2 rounded-lg border border-slate-700 bg-slate-800/60 p-2.5 sm:p-3 text-xs text-slate-400">
          <Info size={15} className="mt-0.5 shrink-0 text-blue-400" />
          O aviso de encomenda esperada ajuda a portaria a identificar o pacote, mas não libera automaticamente a entrada de entregadores no condomínio.
        </div>
      </div>

      {entregaSelecionada && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4">
          <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border border-slate-600 bg-slate-800 p-3 sm:p-4 shadow-2xl sm:rounded-2xl">
            <div className="mb-2 sm:mb-3 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white">Confirmar retirada</h2>
                <p className="mt-1 text-xs sm:text-sm text-slate-400">
                  {entregaSelecionada.transportadora || `Encomenda #${entregaSelecionada.id}`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEntregaSelecionada(null)}
                className="rounded-lg p-1.5 sm:p-2 text-slate-400 hover:bg-slate-700 hover:text-white"
                aria-label="Fechar"
              >
                <X size={19} />
              </button>
            </div>

            <div className="mb-3 rounded-lg border border-blue-800/60 bg-blue-950/30 p-2.5 sm:p-3 text-xs text-blue-200">
              Se você mesmo está retirando, deixe os campos de outra pessoa em branco. Se outra pessoa retirar, informe o nome e o vínculo.
            </div>

            <div className="space-y-2.5 sm:space-y-3">
              <label className="block text-xs sm:text-sm text-slate-300">
                Nome de quem está retirando (se não for você)
                <input
                  value={nomeRetirada}
                  onChange={(e) => setNomeRetirada(e.target.value)}
                  maxLength={120}
                  placeholder="Nome completo"
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 sm:py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500"
                />
              </label>
              <label className="block text-xs sm:text-sm text-slate-300">
                Relação com o morador
                <input
                  value={relacaoRetirada}
                  onChange={(e) => setRelacaoRetirada(e.target.value)}
                  maxLength={80}
                  placeholder="Ex.: cônjuge, familiar, funcionário..."
                  disabled={!nomeRetirada.trim()}
                  className="mt-1 w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-2 sm:py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-blue-500 disabled:opacity-50"
                />
              </label>
              <label className="block text-xs sm:text-sm text-slate-300">
                Foto da retirada (opcional)
                <span className="mt-1 flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-slate-600 bg-slate-900 px-3 py-2.5 text-sm text-slate-300 hover:border-blue-500">
                  <Camera size={19} className="text-blue-400" />
                  <span className="min-w-0 flex-1">
                    {fotoRetirada ? fotoRetirada.name : "Selecionar foto JPG, JPEG ou WEBP"}
                    <span className="block text-xs text-slate-500">Máximo de 5 MB</span>
                  </span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.webp,image/jpeg,image/webp"
                    onChange={selecionarFoto}
                    className="hidden"
                  />
                </span>
                {fotoRetirada && (
                  <span className="mt-1 block text-xs text-slate-500">{tamanhoArquivo(fotoRetirada.size)}</span>
                )}
              </label>
            </div>

            <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEntregaSelecionada(null)}
                disabled={confirmandoRetirada}
                className="rounded-lg border border-slate-600 px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold text-slate-300 hover:bg-slate-700"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={confirmarRetirada}
                disabled={confirmandoRetirada}
                className="flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-green-500 disabled:opacity-50"
              >
                <CheckCircle2 size={16} />
                {confirmandoRetirada ? "Confirmando..." : "Confirmar retirada"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
