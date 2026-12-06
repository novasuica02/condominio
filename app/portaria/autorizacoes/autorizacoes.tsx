
"use client";

import { useCallback, useEffect, useState, FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { QRCodeSVG } from "qrcode.react";
import {
  Plus,
  QrCode,
  X,
  RefreshCw,
  Ban,
  CalendarDays,
  UserRound,
  Clock,
} from "lucide-react";

type AutorizacoesProps = {
  usuarioId: string;
  condominioId: number;
  unidadeId: number | null;
  nomeUsuario: string;
  perfil: string;
};

type Morador = {
  id: string;
  nome: string;
  unidade_id: number | null;
};

type CategoriaAcesso = "visitante" | "prestador" | "entregador";

type Autorizacao = {
  id: number;
  condominio_id: number;
  unidade_id: number;
  morador_id: string;
  nome_visitante: string;
  documento_visitante: string;
  finalidade: string | null;
  categoria_acesso: CategoriaAcesso;
  data_inicio: string;
  data_fim: string | null;
  tipo_acesso: "unico" | "periodo";
  origem: string;
  status: string;
  observacoes: string | null;
  created_at: string;
};

type Movimento = {
  id: number;
  autorizacao_id: number;
  tipo_movimento: string;
  registrado_em: string;
  metodo: string | null;
};

type QrResultado = {
  sucesso: boolean;
  token: string;
  token_id: number;
  tipo_acesso: string;
  valido_de: string;
  valido_ate: string | null;
};

const supabase = createClient();

function dataLocalInput(data: Date) {
  const ajuste = new Date(
    data.getTime() - data.getTimezoneOffset() * 60000
  );

  return ajuste.toISOString().slice(0, 16);
}

function formatarData(data: string | null) {
  if (!data) return "Não definida";

  return new Date(data).toLocaleString("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}

function adicionarCincoAnos(data: string) {
  const inicio = new Date(data);
  inicio.setFullYear(inicio.getFullYear() + 5);
  return dataLocalInput(inicio);
}

function nomeStatus(status: string) {
  const nomes: Record<string, string> = {
    aguardando_confirmacao: "Aguardando confirmação",
    autorizado: "Autorizado",
    cancelado: "Cancelado",
    expirado: "Expirado",
    concluido: "Concluído",
    negado: "Negado",
  };

  return nomes[status] ?? status;
}

function nomeCategoria(categoria: string | null | undefined) {
  const nomes: Record<string, string> = {
    visitante: "Visitante",
    prestador: "Prestador",
    entregador: "Entregador",
  };

  return nomes[categoria ?? "visitante"] ?? "Visitante";
}

function corStatus(status: string) {
  if (status === "autorizado") {
    return "border-emerald-800 bg-emerald-950/50 text-emerald-300";
  }

  if (status === "cancelado" || status === "negado") {
    return "border-red-900 bg-red-950/40 text-red-300";
  }

  if (status === "expirado" || status === "concluido") {
    return "border-slate-700 bg-slate-800 text-slate-300";
  }

  return "border-amber-800 bg-amber-950/40 text-amber-300";
}

function corCategoria(categoria: string | null | undefined) {
  const cores: Record<string, string> = {
    visitante: "border-blue-800 bg-blue-950/40 text-blue-300",
    prestador: "border-amber-800 bg-amber-950/40 text-amber-300",
    entregador: "border-purple-800 bg-purple-950/40 text-purple-300",
  };

  return cores[categoria ?? "visitante"] ?? cores.visitante;
}

function dataExpirada(autorizacao: Autorizacao) {
  if (autorizacao.tipo_acesso === "unico") return false;

  if (!autorizacao.data_fim) return false;

  return new Date(autorizacao.data_fim).getTime() < Date.now();
}

function dataIniciada(autorizacao: Autorizacao) {
  return new Date(autorizacao.data_inicio).getTime() <= Date.now();
}

export default function Autorizacoes({
  usuarioId,
  condominioId,
  unidadeId,
  nomeUsuario,
  perfil,
}: AutorizacoesProps) {
  const administrador =
    perfil === "sindico" || perfil === "subsindico";

  const [autorizacoes, setAutorizacoes] = useState<Autorizacao[]>([]);
  const [movimentacoes, setMovimentacoes] = useState<Movimento[]>([]);
  const [moradores, setMoradores] = useState<Morador[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [moradorSelecionado, setMoradorSelecionado] = useState("");

  const [categoria, setCategoria] =
    useState<CategoriaAcesso>("visitante");

  const [nomeVisitante, setNomeVisitante] = useState("");
  const [documento, setDocumento] = useState("");
  const [finalidade, setFinalidade] = useState("");
  const [tipoAcesso, setTipoAcesso] = useState("periodo");
  const [permanente, setPermanente] = useState(false);

  const [dataInicio, setDataInicio] = useState("");
  const [dataFim, setDataFim] = useState("");

  const [qrAtual, setQrAtual] = useState<{
    autorizacaoId: number;
    token: string;
    validade: string | null;
  } | null>(null);

  const carregarAutorizacoes = useCallback(async () => {
    setCarregando(true);
    setErro("");

    const { data, error } = await supabase
      .from("portaria_autorizacoes")
      .select("*")
      .eq("condominio_id", condominioId)
      .order("created_at", { ascending: false });

    if (error) {
      setErro("Não foi possível carregar as autorizações: " + error.message);
      setAutorizacoes([]);
      setMovimentacoes([]);
      setCarregando(false);
      return;
    }

    const lista = (data ?? []) as Autorizacao[];
    setAutorizacoes(lista);

    if (lista.length === 0) {
      setMovimentacoes([]);
      setCarregando(false);
      return;
    }

    const ids = lista.map((item) => item.id);

    const { data: movimentos, error: erroMovimentos } = await supabase
      .from("portaria_acessos")
      .select("id, autorizacao_id, tipo_movimento, registrado_em, metodo")
      .eq("condominio_id", condominioId)
      .in("autorizacao_id", ids)
      .order("registrado_em", { ascending: false });

    if (erroMovimentos) {
      setErro(
        "As autorizações foram carregadas, mas não foi possível consultar as movimentações: " +
          erroMovimentos.message
      );
      setMovimentacoes([]);
    } else {
      setMovimentacoes((movimentos ?? []) as Movimento[]);
    }

    setCarregando(false);
  }, [condominioId]);

  const carregarMoradores = useCallback(async () => {
    if (!administrador) return;

    const { data, error } = await supabase
      .from("profiles")
      .select("id, nome, unidade_id")
      .eq("condominio_id", condominioId)
      .eq("role", "morador")
      .not("unidade_id", "is", null)
      .order("nome");

    if (error) {
      setErro("Não foi possível carregar os moradores: " + error.message);
      return;
    }

    setMoradores((data ?? []) as Morador[]);
  }, [administrador, condominioId]);

  useEffect(() => {
    const agora = new Date();

    setDataInicio(dataLocalInput(agora));
    setDataFim(
      dataLocalInput(new Date(agora.getTime() + 24 * 60 * 60 * 1000))
    );

    carregarAutorizacoes();
    carregarMoradores();
  }, [carregarAutorizacoes, carregarMoradores]);

  const moradorAtual = moradores.find(
    (morador) => morador.id === moradorSelecionado
  );

  const unidadeAtual = administrador
    ? moradorAtual?.unidade_id ?? null
    : unidadeId;

  function ultimaMovimentacao(autorizacaoId: number) {
    return movimentacoes.find(
      (movimento) => movimento.autorizacao_id === autorizacaoId
    );
  }

  function limparFormulario() {
    const agora = new Date();

    setCategoria("visitante");
    setNomeVisitante("");
    setDocumento("");
    setFinalidade("");
    setTipoAcesso("periodo");
    setPermanente(false);
    setMoradorSelecionado("");
    setDataInicio(dataLocalInput(agora));
    setDataFim(
      dataLocalInput(new Date(agora.getTime() + 24 * 60 * 60 * 1000))
    );
    setErro("");
  }

  async function criarAutorizacao(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErro("");
    setMensagem("");

    if (!nomeVisitante.trim()) {
      setErro("Informe o nome da pessoa que terá acesso.");
      return;
    }

    if (!documento.trim()) {
      setErro("O documento de identificação é obrigatório.");
      return;
    }

    if (!unidadeAtual) {
      setErro(
        administrador
          ? "Selecione o morador responsável pela autorização."
          : "Seu perfil não possui uma unidade vinculada."
      );
      return;
    }

    if (!dataInicio) {
      setErro("Aguarde a inicialização das datas e tente novamente.");
      return;
    }

    const inicio = new Date(dataInicio);

    if (Number.isNaN(inicio.getTime())) {
      setErro("Informe uma data de início válida.");
      return;
    }

    let fim: Date | null = null;

    if (tipoAcesso === "periodo") {
      const valorFim = permanente
        ? adicionarCincoAnos(dataInicio)
        : dataFim;

      if (!valorFim) {
        setErro("Informe a data final da autorização.");
        return;
      }

      fim = new Date(valorFim);

      if (Number.isNaN(fim.getTime()) || fim <= inicio) {
        setErro("A data final precisa ser posterior à data inicial.");
        return;
      }
    }

    const payload = {
      condominio_id: condominioId,
      unidade_id: unidadeAtual,
      morador_id: administrador ? moradorSelecionado : usuarioId,
      nome_visitante: nomeVisitante.trim(),
      documento_visitante: documento.trim(),
      categoria_acesso: categoria,
      finalidade: finalidade.trim() || null,
      data_inicio: inicio.toISOString(),
      data_fim: fim ? fim.toISOString() : null,
      tipo_acesso: tipoAcesso,
      origem: "morador",
      status: "autorizado",
      criado_por: usuarioId,
      aprovado_por: usuarioId,
    };

    setSalvando(true);

    const { error } = await supabase
      .from("portaria_autorizacoes")
      .insert(payload);

    setSalvando(false);

    if (error) {
      setErro("Não foi possível cadastrar a autorização: " + error.message);
      return;
    }

    setMensagem("Autorização cadastrada com sucesso!");
    limparFormulario();
    setMostrarFormulario(false);
    await carregarAutorizacoes();
  }

  async function gerarQr(autorizacaoId: number) {
    setErro("");
    setMensagem("");

    const { data, error } = await supabase.rpc("portaria_gerar_qr", {
      p_autorizacao_id: autorizacaoId,
    });

    if (error) {
      setErro("Não foi possível gerar o QR Code: " + error.message);
      return;
    }

    const resultado = data as QrResultado;

    if (!resultado?.sucesso || !resultado.token) {
      setErro("O sistema não retornou um QR Code válido.");
      return;
    }

    setQrAtual({
      autorizacaoId,
      token: resultado.token,
      validade: resultado.valido_ate,
    });
  }

  async function cancelarAutorizacao(autorizacaoId: number) {
    const confirmar = window.confirm(
      "Deseja realmente cancelar esta autorização? O QR Code ativo também será invalidado."
    );

    if (!confirmar) return;

    setErro("");
    setMensagem("");

    const { error } = await supabase.rpc("portaria_cancelar_autorizacao", {
      p_autorizacao_id: autorizacaoId,
    });

    if (error) {
      setErro("Não foi possível cancelar: " + error.message);
      return;
    }

    setMensagem("Autorização cancelada com sucesso.");

    if (qrAtual?.autorizacaoId === autorizacaoId) {
      setQrAtual(null);
    }

    await carregarAutorizacoes();
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-bold text-white">
          Liberações de acesso
        </h2>

        <button
          type="button"
          onClick={() => {
            setErro("");
            setMensagem("");
            setMostrarFormulario(!mostrarFormulario);
            setQrAtual(null);
          }}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-2 text-xs font-medium text-white transition"
        >
          {mostrarFormulario ? <X size={15} /> : <Plus size={15} />}
          {mostrarFormulario ? "Fechar" : "Nova autorização"}
        </button>
      </div>

      {mensagem && (
        <div className="rounded-lg border border-emerald-800 bg-emerald-950/40 px-3 py-2 text-xs text-emerald-300">
          {mensagem}
        </div>
      )}

      {erro && (
        <div className="rounded-lg border border-red-900 bg-red-950/40 px-3 py-2 text-xs text-red-300">
          {erro}
        </div>
      )}

      {mostrarFormulario && (
        <form
          onSubmit={criarAutorizacao}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 space-y-3"
        >
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
            <Plus size={16} className="text-blue-400" />
            <h3 className="text-sm font-semibold text-white">
              Cadastrar autorização
            </h3>
          </div>

          {administrador ? (
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Morador responsável
              </label>
              <select
                value={moradorSelecionado}
                onChange={(e) => setMoradorSelecionado(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="">Selecione o morador</option>
                {moradores.map((morador) => (
                  <option key={morador.id} value={morador.id}>
                    {morador.nome}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-slate-500 mt-1">
                A autorização será vinculada à unidade do morador escolhido.
              </p>
            </div>
          ) : (
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 px-3 py-2">
              <p className="text-[11px] text-slate-400">
                Responsável pela autorização
              </p>
              <p className="text-sm text-white font-medium">
                {nomeUsuario}
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Categoria
              </label>
              <select
                value={categoria}
                onChange={(e) =>
                  setCategoria(e.target.value as CategoriaAcesso)
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
              >
                <option value="visitante">Visitante</option>
                <option value="prestador">Prestador</option>
                <option value="entregador">Entregador</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-300 mb-1">
                Nome completo
              </label>
              <input
                value={nomeVisitante}
                onChange={(e) => setNomeVisitante(e.target.value)}
                required
                maxLength={150}
                placeholder="Nome da pessoa"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Documento de identificação *
            </label>
            <input
              value={documento}
              onChange={(e) => setDocumento(e.target.value)}
              required
              maxLength={50}
              placeholder="CPF, RG ou outro documento"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Obrigatório para todas as autorizações.
            </p>
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1">
              Finalidade da entrada
            </label>
            <input
              value={finalidade}
              onChange={(e) => setFinalidade(e.target.value)}
              maxLength={200}
              placeholder="Ex.: entrega, manutenção, visita..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <div>
            <label className="block text-xs text-slate-300 mb-1.5">
              Tipo de acesso
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setTipoAcesso("unico");
                  setPermanente(false);
                }}
                className={`rounded-lg border px-2 py-2 text-xs transition ${
                  tipoAcesso === "unico"
                    ? "border-blue-500 bg-blue-950/50 text-blue-200"
                    : "border-slate-700 bg-slate-950 text-slate-300"
                }`}
              >
                <span className="block font-medium">Acesso único</span>
                <span className="block text-[11px] mt-0.5 opacity-70">
                  Uma utilização
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTipoAcesso("periodo")}
                className={`rounded-lg border px-2 py-2 text-xs transition ${
                  tipoAcesso === "periodo"
                    ? "border-blue-500 bg-blue-950/50 text-blue-200"
                    : "border-slate-700 bg-slate-950 text-slate-300"
                }`}
              >
                <span className="block font-medium">Por período</span>
                <span className="block text-[11px] mt-0.5 opacity-70">
                  Entradas repetidas
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-slate-300 mb-1">
                <CalendarDays size={12} className="inline mr-1" />
                Início da validade
              </label>
              <input
                type="datetime-local"
                value={dataInicio}
                onChange={(e) => {
                  setDataInicio(e.target.value);
                  if (permanente && e.target.value) {
                    setDataFim(adicionarCincoAnos(e.target.value));
                  }
                }}
                required
                disabled={!dataInicio}
                className="w-full min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-white disabled:opacity-50"
              />
            </div>

            {tipoAcesso === "periodo" && (
              <div>
                <label className="block text-xs text-slate-300 mb-1">
                  <Clock size={12} className="inline mr-1" />
                  Fim da validade
                </label>
                <input
                  type="datetime-local"
                  value={
                    permanente && dataInicio
                      ? adicionarCincoAnos(dataInicio)
                      : dataFim
                  }
                  onChange={(e) => setDataFim(e.target.value)}
                  disabled={permanente}
                  required
                  className="w-full min-w-0 rounded-lg border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-white disabled:opacity-50"
                />
              </div>
            )}
          </div>

          {tipoAcesso === "periodo" && (
            <label className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-950/60 p-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={permanente}
                onChange={(e) => setPermanente(e.target.checked)}
                className="mt-0.5 accent-blue-500"
              />
              <span>
                <span className="block text-xs text-white font-medium">
                  Autorização permanente
                </span>
                <span className="block text-[11px] text-slate-400 mt-0.5">
                  Validade de cinco anos. Pode ser cancelada pelo responsável.
                </span>
              </span>
            </label>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-800 pt-2">
            <button
              type="button"
              onClick={() => {
                limparFormulario();
                setMostrarFormulario(false);
              }}
              className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={
                salvando ||
                !dataInicio ||
                (tipoAcesso === "periodo" && !permanente && !dataFim) ||
                (administrador && !moradorSelecionado)
              }
              className="rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-3 py-2 text-xs font-medium text-white"
            >
              {salvando ? "Salvando..." : "Cadastrar"}
            </button>
          </div>
        </form>
      )}

      {qrAtual && (
        <div className="rounded-xl border border-blue-800 bg-slate-900 p-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div>
              <h3 className="text-sm font-semibold text-white">
                QR Code da autorização
              </h3>
              <p className="text-[11px] text-slate-400">
                Apresente este código na portaria.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setQrAtual(null)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800"
              aria-label="Fechar QR Code"
            >
              <X size={17} />
            </button>
          </div>

          <div className="flex flex-col items-center rounded-lg bg-white p-3">
            <QRCodeSVG
              value={qrAtual.token}
              size={210}
              level="H"
              includeMargin
            />
            <p className="text-xs text-slate-700 mt-2 text-center">
              Autorização #{qrAtual.autorizacaoId}
            </p>
          </div>

          <p className="text-[11px] text-slate-400 text-center mt-2">
            Válido até: {formatarData(qrAtual.validade)}
          </p>
          <p className="text-[11px] text-amber-300 text-center mt-1">
            Este QR Code é pessoal. Não compartilhe publicamente.
          </p>
        </div>
      )}

      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <h3 className="text-sm font-semibold text-white">
          Autorizações cadastradas
          <span className="ml-1.5 text-[11px] font-normal text-slate-500">
            ({autorizacoes.length})
          </span>
        </h3>

        <button
          type="button"
          onClick={carregarAutorizacoes}
          disabled={carregando}
          className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white disabled:opacity-50"
        >
          <RefreshCw
            size={12}
            className={carregando ? "animate-spin" : ""}
          />
          Atualizar
        </button>
      </div>

      {carregando ? (
        <div className="py-8 text-center text-xs text-slate-400">
          Carregando autorizações...
        </div>
      ) : autorizacoes.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 text-center">
          <UserRound size={25} className="mx-auto text-slate-600 mb-2" />
          <p className="text-sm text-slate-300">
            Nenhuma autorização cadastrada.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Utilize Nova autorização para começar.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {autorizacoes.map((autorizacao) => {
            const ultima = ultimaMovimentacao(autorizacao.id);
            const entradaRegistrada = movimentacoes.some(
              (movimento) =>
                movimento.autorizacao_id === autorizacao.id &&
                movimento.tipo_movimento === "entrada"
            );

            const encerradaUsoUnico =
              autorizacao.tipo_acesso === "unico" && entradaRegistrada;

            const expirada =
              autorizacao.status === "expirado" ||
              autorizacao.status === "cancelado" ||
              autorizacao.status === "negado" ||
              autorizacao.status === "concluido" ||
              dataExpirada(autorizacao);

            const dentroDaValidade = dataIniciada(autorizacao);

            const autorizacaoAtiva =
              autorizacao.status === "autorizado" &&
              !expirada &&
              dentroDaValidade;

            const pertenceAoUsuario =
              administrador || autorizacao.morador_id === usuarioId;

            const podeGerarQr =
              autorizacaoAtiva &&
              !encerradaUsoUnico;

            const podeCancelar =
              autorizacaoAtiva &&
              pertenceAoUsuario &&
              !encerradaUsoUnico;

            const categoriaAtual =
              autorizacao.categoria_acesso ?? "visitante";

            const acoesDisponiveis =
              podeGerarQr || podeCancelar;

            return (
              <article
                key={autorizacao.id}
                className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 space-y-2"
              >
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-[11px] text-slate-500">
                    #{autorizacao.id}
                  </span>

                  <h4 className="text-sm font-semibold text-white break-words">
                    {autorizacao.nome_visitante}
                  </h4>

                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] ${corCategoria(
                      categoriaAtual
                    )}`}
                  >
                    {nomeCategoria(categoriaAtual)}
                  </span>

                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] ${corStatus(
                      autorizacao.status
                    )}`}
                  >
                    {nomeStatus(autorizacao.status)}
                  </span>

                  {encerradaUsoUnico && (
                    <span className="rounded-full border border-slate-700 bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                      Utilizado
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400">
                  <span>
                    Documento:{" "}
                    <span className="text-slate-300">
                      {autorizacao.documento_visitante}
                    </span>
                  </span>
                  <span>
                    Tipo:{" "}
                    <span className="text-slate-300">
                      {autorizacao.tipo_acesso === "unico"
                        ? "Acesso único"
                        : "Por período"}
                    </span>
                  </span>
                  <span>
                    Início:{" "}
                    <span className="text-slate-300">
                      {formatarData(autorizacao.data_inicio)}
                    </span>
                  </span>
                  <span>
                    Validade:{" "}
                    <span className="text-slate-300">
                      {formatarData(autorizacao.data_fim)}
                    </span>
                  </span>
                </div>

                {autorizacao.finalidade && (
                  <p className="text-[11px] text-slate-400">
                    Finalidade:{" "}
                    <span className="text-slate-300">
                      {autorizacao.finalidade}
                    </span>
                  </p>
                )}

                {ultima && (
                  <p className="text-[11px] text-slate-500">
                    Última movimentação:{" "}
                    <span className="text-slate-300">
                      {ultima.tipo_movimento === "entrada"
                        ? "Entrada"
                        : "Saída"}
                    </span>
                    {" · "}
                    {formatarData(ultima.registrado_em)}
                    {ultima.metodo ? ` · ${ultima.metodo}` : ""}
                  </p>
                )}

                {acoesDisponiveis && (
                  <div className="flex flex-wrap justify-end gap-2 border-t border-slate-800 pt-2">
                    {podeGerarQr && (
                      <button
                        type="button"
                        onClick={() => gerarQr(autorizacao.id)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-2 text-[11px] font-medium text-white transition"
                      >
                        <QrCode size={13} />
                        Gerar QR Code
                      </button>
                    )}

                    {podeCancelar && (
                      <button
                        type="button"
                        onClick={() => cancelarAutorizacao(autorizacao.id)}
                        className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-900 px-3 py-2 text-[11px] text-red-300 hover:bg-red-950/50 transition"
                      >
                        <Ban size={13} />
                        Cancelar
                      </button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
