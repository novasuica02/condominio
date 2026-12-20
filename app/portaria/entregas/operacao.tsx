
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import {
  Package,
  Camera,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Clock,
  ChevronDown,
  ChevronUp,
  Calendar,
  ClipboardList,
  UserRound,
  X,
  MessageCircle,
} from "lucide-react";

type Unidade = {
  id: number;
  nome: string;
};

type Morador = {
  id: string;
  nome: string;
  unidade_id: number | null;
  whatsapp: string | null;
  telefone: string | null;
};

type EntregaEsperada = {
  id: number;
  unidade_id: number;
  destinatario_id: string;
  transportadora: string | null;
  codigo_rastreio: string | null;
  previsao_entrega: string | null;
  observacoes: string | null;
  created_at: string;
};

type Entrega = {
  id: number;
  unidade_id: number;
  transportadora: string | null;
  observacoes: string | null;
  recebido_em: string | null;
  destinatario_id: string;
};

type RegistroWhatsApp = {
  id: number;
  entrega_id: number;
  destinatario_id: string;
  acionado_por: string;
  telefone_destino: string;
  acionado_em: string;
  nome_funcionario: string;
};

type Props = {
  condominioId: number;
  unidades?: Unidade[] | null;
  moradores?: Morador[] | null;
  esperadas?: EntregaEsperada[] | null;
  entregas?: Entrega[] | null;
};

const LISTA_UNIDADES: Unidade[] = [];
const LISTA_MORADORES: Morador[] = [];
const LISTA_ESPERADAS: EntregaEsperada[] = [];
const LISTA_ENTREGAS: Entrega[] = [];

const MAX_FOTO = 5 * 1024 * 1024;
const TIPOS_FOTO = ["image/jpeg", "image/webp"];
const EXTENSOES_FOTO = ["jpg", "jpeg", "webp"];

function obterMensagemErro(error: unknown): string {
  if (error instanceof Error) return error.message;

  if (typeof error === "object" && error !== null) {
    const erro = error as {
      message?: unknown;
      details?: unknown;
      hint?: unknown;
      code?: unknown;
    };

    const partes = [
      erro.message,
      erro.details,
      erro.hint,
      erro.code ? `Código: ${erro.code}` : null,
    ].filter(
      (parte): parte is string =>
        typeof parte === "string" && parte.length > 0
    );

    if (partes.length > 0) return partes.join(" | ");
  }

  return "Ocorreu um erro inesperado.";
}

function normalizarTelefone(telefone: string) {
  let numero = telefone.replace(/\D/g, "");

  if (numero.startsWith("00")) {
    numero = numero.slice(2);
  }

  if (numero.startsWith("0") && numero.length > 11) {
    numero = numero.replace(/^0+/, "");
  }

  if (numero.length === 10 || numero.length === 11) {
    numero = `55${numero}`;
  }

  return numero;
}

export default function OperacaoEntregas({
  condominioId,
  unidades: unidadesRecebidas,
  moradores: moradoresRecebidos,
  esperadas: esperadasRecebidas,
  entregas: entregasRecebidas,
}: Props) {
  const router = useRouter();

  const unidades = Array.isArray(unidadesRecebidas)
    ? unidadesRecebidas
    : LISTA_UNIDADES;

  const moradores = Array.isArray(moradoresRecebidos)
    ? moradoresRecebidos
    : LISTA_MORADORES;

  const esperadas = Array.isArray(esperadasRecebidas)
    ? esperadasRecebidas
    : LISTA_ESPERADAS;

  const entregas = Array.isArray(entregasRecebidas)
    ? entregasRecebidas
    : LISTA_ENTREGAS;

  const [unidadeId, setUnidadeId] = useState("");
  const [moradorId, setMoradorId] = useState("");
  const [transportadora, setTransportadora] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [processando, setProcessando] = useState(false);
  const [recebendoId, setRecebendoId] = useState<number | null>(null);
  const [expandidaId, setExpandidaId] = useState<number | null>(null);
  const [confirmandoId, setConfirmandoId] = useState<number | null>(null);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const [retiradaExpandidaId, setRetiradaExpandidaId] =
    useState<number | null>(null);
  const [retiradaNome, setRetiradaNome] = useState("");
  const [retiradaRelacao, setRetiradaRelacao] = useState("");
  const [retiradaArquivo, setRetiradaArquivo] = useState<File | null>(null);
  const [processandoRetiradaId, setProcessandoRetiradaId] =
    useState<number | null>(null);

  const [whatsappProcessandoId, setWhatsappProcessandoId] =
    useState<number | null>(null);

  const [historicoWhatsApp, setHistoricoWhatsApp] = useState<
    RegistroWhatsApp[]
  >([]);

  const [erroHistorico, setErroHistorico] = useState<string | null>(null);

  const [resultado, setResultado] = useState<{
    sucesso: boolean;
    mensagem: string;
  } | null>(null);

  const moradoresDaUnidade = useMemo(
    () =>
      moradores.filter(
        (morador) => String(morador.unidade_id) === unidadeId
      ),
    [moradores, unidadeId]
  );

  useEffect(() => {
    let ativo = true;

    async function carregarHistorico() {
      if (entregas.length === 0) {
        setHistoricoWhatsApp([]);
        setErroHistorico(null);
        return;
      }

      const supabase = createClient();
      const ids = entregas.map((entrega) => entrega.id);

      const { data, error } = await supabase
        .from("entregas_whatsapp_historico")
        .select(
          "id, entrega_id, destinatario_id, acionado_por, telefone_destino, acionado_em"
        )
        .in("entrega_id", ids)
        .order("acionado_em", { ascending: false });

      if (error) {
        console.error("Erro ao carregar histórico WhatsApp:", error);

        if (ativo) {
          setErroHistorico(
            "Não foi possível consultar o histórico de acionamentos."
          );
        }
        return;
      }

      const registros = data ?? [];

      const funcionariosIds = Array.from(
        new Set(registros.map((item) => item.acionado_por))
      );

      let nomes: Record<string, string> = {};

      if (funcionariosIds.length > 0) {
        const { data: perfis, error: perfisError } = await supabase
          .from("profiles")
          .select("id, nome")
          .in("id", funcionariosIds);

        if (perfisError) {
          console.error(
            "Erro ao consultar nomes dos funcionários:",
            perfisError
          );
        } else {
          nomes = Object.fromEntries(
            (perfis ?? []).map((perfil) => [perfil.id, perfil.nome])
          );
        }
      }

      if (!ativo) return;

      setHistoricoWhatsApp(
        registros.map((item) => ({
          ...item,
          nome_funcionario:
            nomes[item.acionado_por] || "Funcionário não identificado",
        }))
      );

      setErroHistorico(null);
    }

    carregarHistorico();

    return () => {
      ativo = false;
    };
  }, [entregas]);

  function formatarData(data: string | null) {
    if (!data) return "Não informada";

    return new Date(data).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  function nomeUnidade(id: number) {
    return unidades.find((item) => item.id === id)?.nome || String(id);
  }

  function nomeMorador(id: string) {
    return (
      moradores.find((item) => item.id === id)?.nome ||
      "Morador não localizado"
    );
  }

  function obterMorador(id: string) {
    return moradores.find((item) => item.id === id);
  }

  function registrosDaEntrega(entregaId: number) {
    return historicoWhatsApp.filter(
      (item) => item.entrega_id === entregaId
    );
  }

  function validarFoto(foto: File | null) {
    if (!foto) return null;

    const extensao = foto.name.split(".").pop()?.toLowerCase() || "";

    if (
      !TIPOS_FOTO.includes(foto.type) ||
      !EXTENSOES_FOTO.includes(extensao)
    ) {
      return "Formato não permitido. Selecione uma foto JPG, JPEG ou WEBP.";
    }

    if (foto.size > MAX_FOTO) {
      return "A foto não pode ultrapassar 5 MB.";
    }

    return null;
  }

  function prepararJanelaWhatsApp(destinatarioId: string) {
    const morador = obterMorador(destinatarioId);
    const telefone =
      morador?.whatsapp?.trim() || morador?.telefone?.trim() || "";

    if (!telefone || normalizarTelefone(telefone).length < 12) {
      return null;
    }

    return window.open("about:blank", "_blank");
  }

  async function avisarPeloWhatsApp(
    entrega: Entrega,
    janelaPreaberta?: Window | null
  ) {
    if (whatsappProcessandoId !== null) {
      janelaPreaberta?.close();
      return;
    }

    const morador = obterMorador(entrega.destinatario_id);

    if (!morador) {
      janelaPreaberta?.close();
      setResultado({
        sucesso: false,
        mensagem: "Não foi possível localizar os dados do morador.",
      });
      return;
    }

    const telefoneOriginal =
      morador.whatsapp?.trim() || morador.telefone?.trim() || "";

    if (!telefoneOriginal) {
      janelaPreaberta?.close();
      setResultado({
        sucesso: false,
        mensagem:
          "Encomenda registrada, mas o morador não possui telefone cadastrado para o aviso pelo WhatsApp.",
      });
      return;
    }

    const telefone = normalizarTelefone(telefoneOriginal);

    if (telefone.length < 12) {
      janelaPreaberta?.close();
      setResultado({
        sucesso: false,
        mensagem:
          "Encomenda registrada, mas o telefone cadastrado parece inválido. Confira o cadastro do morador.",
      });
      return;
    }

    const mensagem = [
      "Olá, tudo bem?",
      "",
      "A portaria do Condomínio Nova Suíça 02 informa que sua encomenda já foi recebida e está disponível para retirada.",
      "",
      `Morador: ${morador.nome}`,
      `Unidade: ${nomeUnidade(entrega.unidade_id)}`,
      `Encomenda: #${entrega.id}`,
      `Origem: ${entrega.transportadora || "Não informada"}`,
      "",
      "Quando puder, compareça à portaria para retirar sua encomenda.",
      "",
      "Atenciosamente,",
      "Portaria - Condomínio Nova Suíça 02",
    ].join("\n");

    // No computador, abre o WhatsApp Web.
    // No celular, usa wa.me para permitir o encaminhamento ao aplicativo instalado.
    const textoWhatsApp = encodeURIComponent(mensagem);

    const url = `https://wa.me/${telefone}?text=${encodeURIComponent(
      mensagem
    )}`;

    const janela =
      janelaPreaberta === undefined
        ? window.open("about:blank", "_blank")
        : janelaPreaberta;

    if (!janela) {
      setResultado({
        sucesso: false,
        mensagem:
          "A encomenda foi registrada, mas o navegador bloqueou a abertura do WhatsApp. Permita pop-ups para este site. Você poderá tentar novamente em Aguardando retirada.",
      });
      return;
    }

    setWhatsappProcessandoId(entrega.id);
    setResultado(null);

    const supabase = createClient();

    try {
      const { error } = await supabase.rpc(
        "entregas_registrar_whatsapp_acionado",
        {
          p_entrega_id: entrega.id,
          p_telefone_destino: telefone,
        }
      );

      if (error) throw error;

      // Navega somente na nova aba.
      // A tela original do condomínio permanece aberta.
      janela.location.href = url;

      setResultado({
        sucesso: true,
        mensagem: `WhatsApp aberto para ${morador.nome}, referente à encomenda #${entrega.id}. Envie a mensagem e depois volte à aba do condomínio para continuar o atendimento.`,
      });

      const { data: registros, error: historicoError } = await supabase
        .from("entregas_whatsapp_historico")
        .select(
          "id, entrega_id, destinatario_id, acionado_por, telefone_destino, acionado_em"
        )
        .eq("entrega_id", entrega.id)
        .order("acionado_em", { ascending: false });

      if (historicoError) {
        console.error(
          "Erro ao atualizar histórico WhatsApp:",
          historicoError
        );
      } else {
        const funcionariosIds = Array.from(
          new Set((registros ?? []).map((item) => item.acionado_por))
        );

        let nomes: Record<string, string> = {};

        if (funcionariosIds.length > 0) {
          const { data: perfis } = await supabase
            .from("profiles")
            .select("id, nome")
            .in("id", funcionariosIds);

          nomes = Object.fromEntries(
            (perfis ?? []).map((perfil) => [perfil.id, perfil.nome])
          );
        }

        const novosRegistros = (registros ?? []).map((item) => ({
          ...item,
          nome_funcionario:
            nomes[item.acionado_por] || "Funcionário não identificado",
        }));

        setHistoricoWhatsApp((anterior) => [
          ...anterior.filter((item) => item.entrega_id !== entrega.id),
          ...novosRegistros,
        ]);
      }
    } catch (error: unknown) {
      janela.close();

      console.error(
        "Erro ao registrar acionamento do WhatsApp:",
        error
      );

      setResultado({
        sucesso: false,
        mensagem: `A encomenda foi registrada, mas não foi possível acionar o WhatsApp: ${obterMensagemErro(error)}`,
      });
    } finally {
      setWhatsappProcessandoId(null);
    }
  }

  async function registrarRecebimentoDireto() {
    if (!unidadeId || !moradorId) {
      setResultado({
        sucesso: false,
        mensagem: "Selecione a unidade e o morador destinatário.",
      });
      return;
    }

    const erroFoto = validarFoto(arquivo);

    if (erroFoto) {
      setResultado({ sucesso: false, mensagem: erroFoto });
      return;
    }

    const janelaWhatsApp = prepararJanelaWhatsApp(moradorId);

    setProcessando(true);
    setResultado(null);

    const supabase = createClient();

    let recebimentoConcluido = false;
    let entregaIdRegistrada: number | null = null;

    try {
      const { data: entregaId, error } = await supabase.rpc(
        "entregas_registrar_recebimento_direto",
        {
          p_unidade_id: Number(unidadeId),
          p_destinatario_id: moradorId,
          p_transportadora: transportadora.trim() || null,
          p_observacoes: observacoes.trim() || null,
        }
      );

      if (error) throw error;

      if (!entregaId) {
        throw new Error("O banco não retornou o número da encomenda.");
      }

      recebimentoConcluido = true;
      entregaIdRegistrada = Number(entregaId);

      let avisoFoto = "";

      if (arquivo) {
        const extensao =
          arquivo.name.split(".").pop()?.toLowerCase() || "jpg";

        const nomeArquivo = `recebimento-${Date.now()}.${extensao}`;
        const caminho =
          `${condominioId}/${entregaId}/recebimento/${nomeArquivo}`;

        const { error: uploadError } = await supabase.storage
          .from("entregas")
          .upload(caminho, arquivo, {
            contentType: arquivo.type,
            upsert: false,
          });

        if (uploadError) {
          avisoFoto =
            ` A encomenda foi registrada, mas houve erro ao enviar a foto: ${uploadError.message}`;
        } else {
          const { error: anexoError } = await supabase.rpc(
            "entregas_registrar_anexo",
            {
              p_entrega_id: Number(entregaId),
              p_tipo: "recebimento",
              p_nome_arquivo: arquivo.name,
              p_caminho_arquivo: caminho,
              p_tipo_mime: arquivo.type,
              p_tamanho: arquivo.size,
            }
          );

          if (anexoError) {
            avisoFoto =
              ` A encomenda foi registrada, mas não foi possível salvar os dados da foto: ${anexoError.message}`;
          }
        }
      }

      const entregaRecebida: Entrega = {
        id: Number(entregaId),
        unidade_id: Number(unidadeId),
        transportadora: transportadora.trim() || null,
        observacoes: observacoes.trim() || null,
        recebido_em: new Date().toISOString(),
        destinatario_id: moradorId,
      };

      setUnidadeId("");
      setMoradorId("");
      setTransportadora("");
      setObservacoes("");
      setArquivo(null);

      const inputArquivo = document.getElementById(
        "foto-encomenda"
      ) as HTMLInputElement | null;

      if (inputArquivo) inputArquivo.value = "";

      setResultado({
        sucesso: true,
        mensagem: `Encomenda #${entregaId} registrada e disponibilizada para retirada.${avisoFoto}`,
      });

      await avisarPeloWhatsApp(entregaRecebida, janelaWhatsApp);

      router.refresh();
    } catch (error: unknown) {
      janelaWhatsApp?.close();

      console.error(
        "Erro ao registrar recebimento direto:",
        error
      );

      if (recebimentoConcluido && entregaIdRegistrada !== null) {
        setResultado({
          sucesso: true,
          mensagem:
            `Encomenda #${entregaIdRegistrada} registrada e disponibilizada para retirada. ` +
            `Houve uma falha complementar: ${obterMensagemErro(error)}`,
        });

        router.refresh();
      } else {
        setResultado({
          sucesso: false,
          mensagem: `Erro ao registrar recebimento: ${obterMensagemErro(error)}`,
        });
      }
    } finally {
      setProcessando(false);
    }
  }

  async function confirmarEntregaEsperada(entrega: EntregaEsperada) {
    const janelaWhatsApp = prepararJanelaWhatsApp(
      entrega.destinatario_id
    );

    setRecebendoId(entrega.id);
    setResultado(null);

    const supabase = createClient();

    let recebimentoConcluido = false;

    try {
      const { data, error } = await supabase.rpc(
        "entregas_registrar_recebimento_por_id",
        {
          p_entrega_id: entrega.id,
          p_transportadora: null,
          p_observacoes: null,
        }
      );

      if (error) throw error;

      recebimentoConcluido = true;

      setExpandidaId(null);
      setConfirmandoId(null);

      const entregaRecebida: Entrega = {
        id: Number(data ?? entrega.id),
        unidade_id: entrega.unidade_id,
        transportadora: entrega.transportadora,
        observacoes: entrega.observacoes,
        recebido_em: new Date().toISOString(),
        destinatario_id: entrega.destinatario_id,
      };

      setResultado({
        sucesso: true,
        mensagem: `Encomenda #${entregaRecebida.id} recebida e disponibilizada para retirada.`,
      });

      await avisarPeloWhatsApp(entregaRecebida, janelaWhatsApp);

      router.refresh();
    } catch (error: unknown) {
      janelaWhatsApp?.close();

      console.error("Erro ao confirmar recebimento:", error);

      setResultado({
        sucesso: recebimentoConcluido,
        mensagem: recebimentoConcluido
          ? `Encomenda recebida, mas houve uma falha complementar: ${obterMensagemErro(error)}`
          : `Erro ao confirmar recebimento: ${obterMensagemErro(error)}`,
      });

      if (recebimentoConcluido) {
        router.refresh();
      }
    } finally {
      setRecebendoId(null);
      setConfirmandoId(null);
    }
  }

  function abrirRetirada(entrega: Entrega) {
    if (retiradaExpandidaId === entrega.id) {
      setRetiradaExpandidaId(null);
      setRetiradaNome("");
      setRetiradaRelacao("");
      setRetiradaArquivo(null);
      return;
    }

    setRetiradaExpandidaId(entrega.id);
    setRetiradaNome("");
    setRetiradaRelacao("");
    setRetiradaArquivo(null);
    setResultado(null);
  }

  async function confirmarRetirada(entrega: Entrega) {
    if (!retiradaNome.trim()) {
      setResultado({
        sucesso: false,
        mensagem: "Informe o nome de quem retirou a encomenda.",
      });
      return;
    }

    if (!retiradaRelacao.trim()) {
      setResultado({
        sucesso: false,
        mensagem: "Informe o vínculo de quem retirou com o morador.",
      });
      return;
    }

    const erroFoto = validarFoto(retiradaArquivo);

    if (erroFoto) {
      setResultado({ sucesso: false, mensagem: erroFoto });
      return;
    }

    setProcessandoRetiradaId(entrega.id);
    setResultado(null);

    const supabase = createClient();

    try {
      const { error } = await supabase.rpc(
        "entregas_confirmar_retirada",
        {
          p_entrega_id: entrega.id,
          p_retirado_por_nome: retiradaNome.trim(),
          p_retirado_por_relacao: retiradaRelacao.trim(),
        }
      );

      if (error) throw error;

      let mensagem =
        `Retirada da encomenda #${entrega.id} confirmada com sucesso.`;

      if (retiradaArquivo) {
        const extensao =
          retiradaArquivo.name.split(".").pop()?.toLowerCase() || "jpg";

        const nomeArquivo = `retirada-${Date.now()}.${extensao}`;
        const caminho =
          `${condominioId}/${entrega.id}/retirada/${nomeArquivo}`;

        const { error: uploadError } = await supabase.storage
          .from("entregas")
          .upload(caminho, retiradaArquivo, {
            contentType: retiradaArquivo.type,
            upsert: false,
          });

        if (uploadError) {
          mensagem +=
            ` A retirada foi confirmada, mas não foi possível enviar a foto: ${uploadError.message}`;
        } else {
          const { error: anexoError } = await supabase.rpc(
            "entregas_registrar_anexo",
            {
              p_entrega_id: entrega.id,
              p_tipo: "retirada",
              p_nome_arquivo: retiradaArquivo.name,
              p_caminho_arquivo: caminho,
              p_tipo_mime: retiradaArquivo.type,
              p_tamanho: retiradaArquivo.size,
            }
          );

          if (anexoError) {
            mensagem +=
              ` A retirada foi confirmada, mas não foi possível registrar a foto: ${anexoError.message}`;
          } else {
            mensagem += " A foto também foi registrada.";
          }
        }
      }

      setResultado({
        sucesso: true,
        mensagem,
      });

      setRetiradaExpandidaId(null);
      setRetiradaNome("");
      setRetiradaRelacao("");
      setRetiradaArquivo(null);

      router.refresh();
    } catch (error: unknown) {
      console.error("Erro ao confirmar retirada:", error);

      setResultado({
        sucesso: false,
        mensagem: `Erro ao confirmar retirada: ${obterMensagemErro(error)}`,
      });
    } finally {
      setProcessandoRetiradaId(null);
    }
  }

  return (
    <div className="space-y-5">
      {resultado && (
        <div
          className={`p-3 rounded-lg border flex items-start gap-3 ${
            resultado.sucesso
              ? "bg-green-900/20 border-green-800 text-green-300"
              : "bg-red-900/20 border-red-800 text-red-300"
          }`}
        >
          {resultado.sucesso ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}

          <p className="text-sm break-words">{resultado.mensagem}</p>
        </div>
      )}

      {/* ENCOMENDAS ESPERADAS */}
      <section className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <div>
            <h2 className="font-bold flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-sky-400" />
              Aguardando recebimento
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Encomendas cadastradas pelos moradores.
            </p>
          </div>

          <span className="text-sm font-semibold text-sky-300 bg-sky-500/10 px-3 py-1 rounded-full">
            {esperadas.length}
          </span>
        </div>

        {esperadas.length === 0 ? (
          <p className="p-5 text-sm text-slate-400 text-center">
            Nenhuma encomenda esperada no momento.
          </p>
        ) : (
          <div className="divide-y divide-slate-700">
            {esperadas.map((entrega) => {
              const aberta = expandidaId === entrega.id;
              const confirmando = confirmandoId === entrega.id;
              const recebendo = recebendoId === entrega.id;

              return (
                <div key={entrega.id}>
                  <div className="w-full p-3 sm:px-4 flex items-center gap-2 hover:bg-slate-700/40 transition-colors">
                    <button
                      type="button"
                      onClick={() => {
                        setExpandidaId(aberta ? null : entrega.id);
                        setConfirmandoId(null);
                      }}
                      className="min-w-0 flex-1 flex items-center gap-1.5 text-left overflow-hidden"
                    >
                      <span className="font-semibold text-white shrink-0">
                        {nomeUnidade(entrega.unidade_id)}
                      </span>
                      <span className="text-slate-500 shrink-0">·</span>
                      <span className="text-sm text-slate-200 shrink-0">
                        {nomeMorador(entrega.destinatario_id)}
                      </span>
                      <span className="text-slate-500 shrink-0">·</span>
                      <span className="text-xs text-slate-400 truncate">
                        {entrega.transportadora || "Sem identificação"}
                        {entrega.codigo_rastreio
                          ? ` · ${entrega.codigo_rastreio}`
                          : ""}
                      </span>

                      {aberta ? (
                        <ChevronUp className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-1" />
                      )}
                    </button>

                    {!confirmando ? (
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmandoId(entrega.id);
                          setResultado(null);
                        }}
                        disabled={recebendoId !== null}
                        className="shrink-0 flex items-center justify-center gap-1.5 bg-green-700 hover:bg-green-600 disabled:opacity-50 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Receber</span>
                      </button>
                    ) : (
                      <div className="shrink-0 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => confirmarEntregaEsperada(entrega)}
                          disabled={recebendo}
                          className="flex items-center justify-center gap-1 bg-green-700 hover:bg-green-600 disabled:opacity-50 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors"
                        >
                          {recebendo ? (
                            <RefreshCw className="w-4 h-4 animate-spin" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4" />
                          )}
                          <span>{recebendo ? "..." : "Confirmar"}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setConfirmandoId(null)}
                          disabled={recebendo}
                          className="text-slate-300 hover:text-white border border-slate-600 rounded-lg px-2 py-2 text-xs transition-colors"
                        >
                          Voltar
                        </button>
                      </div>
                    )}
                  </div>

                  {aberta && (
                    <div className="px-4 pb-4 pt-1 bg-slate-900/40 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-slate-500 mb-1">
                            Destinatário
                          </p>
                          <p className="text-slate-200">
                            {nomeMorador(entrega.destinatario_id)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500 mb-1">
                            Unidade
                          </p>
                          <p className="text-slate-200">
                            {nomeUnidade(entrega.unidade_id)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500 mb-1">
                            Transportadora / origem
                          </p>
                          <p className="text-slate-200">
                            {entrega.transportadora || "Não informada"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500 mb-1">
                            Código de rastreio
                          </p>
                          <p className="text-slate-200 break-all">
                            {entrega.codigo_rastreio || "Não informado"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            Previsão de entrega
                          </p>
                          <p className="text-slate-200">
                            {entrega.previsao_entrega
                              ? formatarData(entrega.previsao_entrega)
                              : "Não informada"}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-slate-500 mb-1">
                            Cadastrada em
                          </p>
                          <p className="text-slate-200">
                            {formatarData(entrega.created_at)}
                          </p>
                        </div>
                      </div>

                      {entrega.observacoes && (
                        <div>
                          <p className="text-xs text-slate-500 mb-1">
                            Observações
                          </p>
                          <p className="text-sm text-slate-300">
                            {entrega.observacoes}
                          </p>
                        </div>
                      )}

                      <div className="border-t border-slate-700 pt-3">
                        <p className="text-xs text-slate-500">
                          Encomenda #{entrega.id}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* RECEBIMENTO DIRETO */}
      <section className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setMostrarFormulario(!mostrarFormulario)}
          className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-slate-700/30"
        >
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-500/10 rounded-lg">
              <Package className="w-5 h-5 text-green-400" />
            </div>

            <div>
              <h2 className="font-bold">
                Recebimento sem cadastro prévio
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Para encomendas que chegaram sem aviso do morador.
              </p>
            </div>
          </div>

          {mostrarFormulario ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </button>

        {mostrarFormulario && (
          <div className="p-4 border-t border-slate-700 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Unidade
                </label>
                <select
                  value={unidadeId}
                  onChange={(e) => {
                    setUnidadeId(e.target.value);
                    setMoradorId("");
                  }}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2.5 text-sm text-white"
                >
                  <option value="">Selecione a unidade</option>
                  {unidades.map((unidade) => (
                    <option key={unidade.id} value={unidade.id}>
                      {unidade.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1">
                  Morador destinatário
                </label>
                <select
                  value={moradorId}
                  onChange={(e) => setMoradorId(e.target.value)}
                  disabled={!unidadeId}
                  className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2.5 text-sm text-white disabled:opacity-50"
                >
                  <option value="">Selecione o morador</option>
                  {moradoresDaUnidade.map((morador) => (
                    <option key={morador.id} value={morador.id}>
                      {morador.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {unidadeId && moradoresDaUnidade.length === 0 && (
              <p className="text-xs text-amber-400">
                Não encontramos moradores cadastrados nesta unidade.
              </p>
            )}

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Transportadora ou origem
              </label>
              <input
                value={transportadora}
                onChange={(e) => setTransportadora(e.target.value)}
                placeholder="Ex.: Correios, Mercado Livre, Amazon..."
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2.5 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Observações
              </label>
              <textarea
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                rows={2}
                placeholder="Ex.: caixa grande, pacote frágil..."
                className="w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2.5 text-sm text-white resize-y"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-400 mb-1">
                Foto da encomenda (opcional)
              </label>
              <label
                htmlFor="foto-encomenda"
                className="flex items-center gap-2 border border-dashed border-slate-600 hover:border-sky-500 rounded-lg px-3 py-2.5 cursor-pointer text-sm text-slate-300"
              >
                <Camera className="w-4 h-4 text-sky-400 shrink-0" />
                <span className="truncate">
                  {arquivo ? arquivo.name : "Selecionar foto JPG, JPEG ou WEBP"}
                </span>
              </label>
              <input
                id="foto-encomenda"
                type="file"
                accept=".jpg,.jpeg,.webp,image/jpeg,image/webp"
                capture="environment"
                className="hidden"
                onChange={(e) => {
                  const foto = e.target.files?.[0] ?? null;
                  const erro = validarFoto(foto);

                  if (erro) {
                    setArquivo(null);
                    e.target.value = "";
                    setResultado({ sucesso: false, mensagem: erro });
                    return;
                  }

                  setArquivo(foto);
                  setResultado(null);
                }}
              />
              <p className="text-xs text-slate-500 mt-1">
                JPG, JPEG ou WEBP · máximo de 5 MB.
              </p>
            </div>

            <button
              type="button"
              onClick={registrarRecebimentoDireto}
              disabled={processando || !unidadeId || !moradorId}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-700 hover:bg-green-600 disabled:opacity-40 rounded-lg px-5 py-2.5 text-sm font-semibold transition-colors"
            >
              {processando ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Registrando...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Registrar recebimento
                </>
              )}
            </button>
          </div>
        )}
      </section>

      {/* ENCOMENDAS AGUARDANDO RETIRADA */}
      <section className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-700 flex items-center justify-between">
          <div>
            <h2 className="font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-amber-400" />
              Aguardando retirada
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Encomendas já recebidas pela portaria.
            </p>
          </div>

          <span className="text-sm font-semibold text-amber-300 bg-amber-500/10 px-3 py-1 rounded-full">
            {entregas.length}
          </span>
        </div>

        {entregas.length === 0 ? (
          <p className="p-5 text-sm text-slate-400 text-center">
            Nenhuma encomenda aguardando retirada.
          </p>
        ) : (
          <div className="divide-y divide-slate-700">
            {entregas.map((entrega) => {
              const aberta = retiradaExpandidaId === entrega.id;
              const processandoEsta =
                processandoRetiradaId === entrega.id;
              const morador = obterMorador(entrega.destinatario_id);
              const telefoneWhatsApp =
                morador?.whatsapp?.trim() ||
                morador?.telefone?.trim() ||
                "";
              const registros = registrosDaEntrega(entrega.id);
              const ultimoRegistro = registros[0];
              const acionandoWhatsApp =
                whatsappProcessandoId === entrega.id;

              return (
                <div key={entrega.id}>
                  <div className="p-3 sm:px-4 flex items-center gap-2 hover:bg-slate-700/40 transition-colors">
                    <div className="min-w-0 flex-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="font-semibold text-sm text-white shrink-0">
                        {nomeUnidade(entrega.unidade_id)}
                      </span>
                      <span className="text-slate-500">·</span>
                      <span className="text-sm text-slate-200 truncate">
                        {nomeMorador(entrega.destinatario_id)}
                      </span>
                      <span className="text-slate-500">·</span>
                      <span className="text-xs text-slate-400 truncate">
                        {entrega.transportadora || "Origem não informada"}
                      </span>
                      <span className="text-slate-500 hidden sm:inline">
                        ·
                      </span>
                      <span className="text-xs text-slate-500">
                        {formatarData(entrega.recebido_em)}
                      </span>
                      <span className="text-xs text-slate-500">
                        #{entrega.id}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => abrirRetirada(entrega)}
                      disabled={processandoRetiradaId !== null}
                      className={`shrink-0 flex items-center gap-1.5 text-xs font-semibold px-2.5 py-2 rounded-lg transition-colors disabled:opacity-50 ${
                        aberta
                          ? "bg-slate-600 text-white"
                          : "bg-amber-500/10 text-amber-300 hover:bg-amber-500/20"
                      }`}
                    >
                      {aberta ? (
                        <>
                          <ChevronUp className="w-4 h-4" />
                          <span>Fechar</span>
                        </>
                      ) : (
                        <>
                          <Clock className="w-4 h-4" />
                          <span>Disponível</span>
                        </>
                      )}
                    </button>
                  </div>

                  {aberta && (
                    <div className="px-4 pb-4 pt-3 bg-slate-900/50 border-t border-slate-700 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                            <UserRound className="w-4 h-4 text-amber-400" />
                            Confirmar retirada
                          </h3>
                          <p className="text-xs text-slate-400 mt-1">
                            Encomenda #{entrega.id} ·{" "}
                            {nomeUnidade(entrega.unidade_id)} ·{" "}
                            {nomeMorador(entrega.destinatario_id)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => abrirRetirada(entrega)}
                          disabled={processandoEsta}
                          className="text-slate-400 hover:text-white p-1"
                          aria-label="Fechar confirmação"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      {/* AVISO PELO WHATSAPP */}
                      <div className="rounded-lg border border-green-800/70 bg-green-900/10 p-3 space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-green-300 flex items-center gap-2">
                              <MessageCircle className="w-4 h-4" />
                              Aviso pelo WhatsApp
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                              {telefoneWhatsApp
                                ? "O WhatsApp será aberto com a mensagem pronta."
                                : "Morador sem telefone cadastrado."}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => avisarPeloWhatsApp(entrega)}
                            disabled={
                              !telefoneWhatsApp ||
                              whatsappProcessandoId !== null
                            }
                            className="shrink-0 flex items-center justify-center gap-1.5 bg-green-700 hover:bg-green-600 disabled:opacity-40 rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
                          >
                            {acionandoWhatsApp ? (
                              <>
                                <RefreshCw className="w-4 h-4 animate-spin" />
                                Registrando...
                              </>
                            ) : (
                              <>
                                <MessageCircle className="w-4 h-4" />
                                Avisar pelo WhatsApp
                              </>
                            )}
                          </button>
                        </div>

                        {ultimoRegistro && (
                          <div className="border-t border-green-900/70 pt-2">
                            <p className="text-xs text-green-300 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5 inline mr-1" />
                              WhatsApp acionado
                            </p>
                            <p className="text-xs text-slate-400 mt-1">
                              Último acionamento:{" "}
                              {formatarData(ultimoRegistro.acionado_em)}
                            </p>
                            <p className="text-xs text-slate-400">
                              Funcionário: {ultimoRegistro.nome_funcionario}
                            </p>
                            {registros.length > 1 && (
                              <p className="text-xs text-slate-500 mt-1">
                                {registros.length} acionamentos registrados.
                              </p>
                            )}
                          </div>
                        )}

                        {registros.length > 1 && (
                          <details className="border-t border-green-900/70 pt-2">
                            <summary className="text-xs text-slate-400 cursor-pointer hover:text-white">
                              Consultar histórico completo
                            </summary>
                            <div className="mt-2 space-y-2">
                              {registros.map((registro) => (
                                <div
                                  key={registro.id}
                                  className="text-xs text-slate-400"
                                >
                                  <p>{formatarData(registro.acionado_em)}</p>
                                  <p>{registro.nome_funcionario}</p>
                                </div>
                              ))}
                            </div>
                          </details>
                        )}

                        {erroHistorico && (
                          <p className="text-xs text-amber-300">
                            {erroHistorico}
                          </p>
                        )}

                        <p className="text-[11px] text-slate-500">
                          O registro confirma que o WhatsApp foi acionado,
                          não que a mensagem foi efetivamente enviada.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-slate-400 mb-1">
                            Nome de quem retirou *
                          </label>
                          <input
                            value={retiradaNome}
                            onChange={(e) => setRetiradaNome(e.target.value)}
                            placeholder="Nome completo"
                            disabled={processandoEsta}
                            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-sm text-white placeholder:text-slate-500 disabled:opacity-50"
                          />
                        </div>

                        <div>
                          <label className="block text-xs text-slate-400 mb-1">
                            Vínculo com o morador *
                          </label>
                          <select
                            value={retiradaRelacao}
                            onChange={(e) =>
                              setRetiradaRelacao(e.target.value)
                            }
                            disabled={processandoEsta}
                            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-sm text-white disabled:opacity-50"
                          >
                            <option value="">Selecione o vínculo</option>
                            <option value="Próprio morador">
                              Próprio morador
                            </option>
                            <option value="Familiar">Familiar</option>
                            <option value="Funcionário">Funcionário</option>
                            <option value="Terceiro autorizado">
                              Terceiro autorizado
                            </option>
                            <option value="Outro">Outro</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs text-slate-400 mb-1">
                          Foto da retirada (opcional)
                        </label>
                        <label
                          htmlFor={`foto-retirada-${entrega.id}`}
                          className="flex items-center gap-2 border border-dashed border-slate-600 hover:border-amber-500 rounded-lg px-3 py-2.5 cursor-pointer text-sm text-slate-300"
                        >
                          <Camera className="w-4 h-4 text-amber-400 shrink-0" />
                          <span className="truncate">
                            {retiradaArquivo
                              ? retiradaArquivo.name
                              : "Selecionar ou tirar foto JPG, JPEG ou WEBP"}
                          </span>
                        </label>
                        <input
                          id={`foto-retirada-${entrega.id}`}
                          type="file"
                          accept=".jpg,.jpeg,.webp,image/jpeg,image/webp"
                          capture="environment"
                          className="hidden"
                          disabled={processandoEsta}
                          onChange={(e) => {
                            const foto = e.target.files?.[0] ?? null;
                            const erro = validarFoto(foto);

                            if (erro) {
                              setRetiradaArquivo(null);
                              e.target.value = "";
                              setResultado({
                                sucesso: false,
                                mensagem: erro,
                              });
                              return;
                            }

                            setRetiradaArquivo(foto);
                            setResultado(null);
                          }}
                        />
                        <p className="text-xs text-slate-500 mt-1">
                          JPG, JPEG ou WEBP · máximo de 5 MB.
                        </p>
                      </div>

                      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => abrirRetirada(entrega)}
                          disabled={processandoEsta}
                          className="flex items-center justify-center gap-2 border border-slate-600 hover:bg-slate-700 disabled:opacity-50 rounded-lg px-4 py-2.5 text-sm text-slate-300"
                        >
                          Cancelar
                        </button>

                        <button
                          type="button"
                          onClick={() => confirmarRetirada(entrega)}
                          disabled={
                            processandoEsta ||
                            !retiradaNome.trim() ||
                            !retiradaRelacao
                          }
                          className="flex items-center justify-center gap-2 bg-green-700 hover:bg-green-600 disabled:opacity-40 rounded-lg px-4 py-2.5 text-sm font-semibold"
                        >
                          {processandoEsta ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              Confirmando...
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              Confirmar retirada
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
