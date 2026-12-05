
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
      setErro(
        "Não foi possível carregar as autorizações: " + error.message
      );
      setAutorizacoes([]);
    } else {
      setAutorizacoes((data ?? []) as Autorizacao[]);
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
      setErro(
        "Não foi possível carregar os moradores: " + error.message
      );
      return;
    }

    setMoradores((data ?? []) as Morador[]);
  }, [administrador, condominioId]);

  useEffect(() => {
    const agora = new Date();

    setDataInicio(dataLocalInput(agora));

    setDataFim(
      dataLocalInput(
        new Date(agora.getTime() + 24 * 60 * 60 * 1000)
      )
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
      dataLocalInput(
        new Date(agora.getTime() + 24 * 60 * 60 * 1000)
      )
    );

    setErro("");
  }

  async function criarAutorizacao(
    event: FormEvent<HTMLFormElement>
  ) {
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
        setErro(
          "A data final precisa ser posterior à data inicial."
        );
        return;
      }
    }

    const payload = {
      condominio_id: condominioId,
      unidade_id: unidadeAtual,
      morador_id: administrador
        ? moradorSelecionado
        : usuarioId,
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
      setErro(
        "Não foi possível cadastrar a autorização: " + error.message
      );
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

    const { data, error } = await supabase.rpc(
      "portaria_gerar_qr",
      { p_autorizacao_id: autorizacaoId }
    );

    if (error) {
      setErro(
        "Não foi possível gerar o QR Code: " + error.message
      );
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

    const { error } = await supabase.rpc(
      "portaria_cancelar_autorizacao",
      { p_autorizacao_id: autorizacaoId }
    );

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
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg sm:text-xl font-bold text-white">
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
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-2 text-sm font-medium text-white transition"
        >
          {mostrarFormulario ? <X size={16} /> : <Plus size={16} />}

          <span className="hidden sm:inline">
            {mostrarFormulario ? "Fechar" : "Nova autorização"}
          </span>

          <span className="sm:hidden">
            {mostrarFormulario ? "Fechar" : "Nova"}
          </span>
        </button>
      </div>

      {mensagem && (
        <div className="rounded-lg border border-emerald-800 bg-emerald-950/40 p-3 text-sm text-emerald-300">
          {mensagem}
        </div>
      )}

      {erro && (
        <div className="rounded-lg border border-red-900 bg-red-950/40 p-3 text-sm text-red-300">
          {erro}
        </div>
      )}

      {/* Formulário */}
      {mostrarFormulario && (
        <form
          onSubmit={criarAutorizacao}
          className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
            <Plus size={18} className="text-blue-400" />
            <h3 className="font-semibold text-white">
              Cadastrar autorização
            </h3>
          </div>

          {administrador && (
            <div>
              <label className="block text-sm text-slate-300 mb-1">
                Morador responsável
              </label>

              <select
                value={moradorSelecionado}
                onChange={(e) =>
                  setMoradorSelecionado(e.target.value)
                }
                required
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              >
                <option value="">Selecione o morador</option>

                {moradores.map((morador) => (
                  <option key={morador.id} value={morador.id}>
                    {morador.nome}
                  </option>
                ))}
              </select>

              <p className="text-xs text-slate-500 mt-1">
                A autorização será vinculada à unidade do morador escolhido.
              </p>
            </div>
          )}

          {!administrador && (
            <div className="rounded-lg border border-slate-800 bg-slate-950/60 p-3">
              <p className="text-xs text-slate-400">
                Responsável pela autorização
              </p>

              <p className="text-sm text-white font-medium mt-1">
                {nomeUsuario}
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-slate-300 mb-1">
                Categoria de acesso
              </label>

              <select
                value={categoria}
                onChange={(e) =>
                  setCategoria(e.target.value as CategoriaAcesso)
                }
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white"
              >
                <option value="visitante">Visitante</option>
                <option value="prestador">Prestador</option>
                <option value="entregador">Entregador</option>
              </select>
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1">
                Nome completo
              </label>

              <input
                value={nomeVisitante}
                onChange={(e) => setNomeVisitante(e.target.value)}
                required
                maxLength={150}
                placeholder="Nome da pessoa"
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">
              Documento de identificação *
            </label>

            <input
              value={documento}
              onChange={(e) => setDocumento(e.target.value)}
              required
              maxLength={50}
              placeholder="CPF, RG ou outro documento"
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
            />

            <p className="text-xs text-slate-500 mt-1">
              O documento é obrigatório para todas as autorizações.
            </p>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">
              Finalidade da entrada
            </label>

            <input
              value={finalidade}
              onChange={(e) => setFinalidade(e.target.value)}
              maxLength={200}
              placeholder="Ex.: entrega de encomenda, manutenção, visita..."
              className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white placeholder:text-slate-500"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-2">
              Tipo de acesso
            </label>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setTipoAcesso("unico");
                  setPermanente(false);
                }}
                className={`rounded-lg border px-3 py-3 text-sm transition ${
                  tipoAcesso === "unico"
                    ? "border-blue-500 bg-blue-950/50 text-blue-200"
                    : "border-slate-700 bg-slate-950 text-slate-300"
                }`}
              >
                <span className="block font-medium">
                  Acesso único
                </span>

                <span className="block text-xs mt-1 opacity-70">
                  Uma utilização
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTipoAcesso("periodo")}
                className={`rounded-lg border px-3 py-3 text-sm transition ${
                  tipoAcesso === "periodo"
                    ? "border-blue-500 bg-blue-950/50 text-blue-200"
                    : "border-slate-700 bg-slate-950 text-slate-300"
                }`}
              >
                <span className="block font-medium">
                  Por período
                </span>

                <span className="block text-xs mt-1 opacity-70">
                  Uma ou mais entradas
                </span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-slate-300 mb-1">
                <CalendarDays size={14} className="inline mr-1" />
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
                className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white disabled:opacity-50"
              />
            </div>

            {tipoAcesso === "periodo" && (
              <div>
                <label className="block text-sm text-slate-300 mb-1">
                  <Clock size={14} className="inline mr-1" />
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
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white disabled:opacity-50"
                />
              </div>
            )}
          </div>

          {tipoAcesso === "periodo" && (
            <label className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3 cursor-pointer">
              <input
                type="checkbox"
                checked={permanente}
                onChange={(e) => setPermanente(e.target.checked)}
                className="mt-1 accent-blue-500"
              />

              <span>
                <span className="block text-sm text-white font-medium">
                  Autorização permanente
                </span>

                <span className="block text-xs text-slate-400 mt-1">
                  Validade de cinco anos. A autorização poderá ser cancelada
                  pelo responsável.
                </span>
              </span>
            </label>
          )}

          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-800 pt-3">
            <button
              type="button"
              onClick={() => {
                limparFormulario();
                setMostrarFormulario(false);
              }}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800"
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
              className="rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-4 py-2 text-sm font-medium text-white"
            >
              {salvando ? "Salvando..." : "Cadastrar autorização"}
            </button>
          </div>
        </form>
      )}

      {/* QR Code */}
      {qrAtual && (
        <div className="rounded-xl border border-blue-800 bg-slate-900 p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="font-semibold text-white">
                QR Code da autorização
              </h3>

              <p className="text-xs text-slate-400 mt-1">
                Apresente este código na portaria.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setQrAtual(null)}
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-800"
              aria-label="Fechar QR Code"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex flex-col items-center rounded-lg bg-white p-4">
            <QRCodeSVG
              value={qrAtual.token}
              size={230}
              level="H"
              includeMargin
            />

            <p className="text-xs text-slate-700 mt-3 text-center">
              Autorização #{qrAtual.autorizacaoId}
            </p>
          </div>

          <p className="text-xs text-slate-400 text-center mt-3">
            Válido até: {formatarData(qrAtual.validade)}
          </p>

          <p className="text-xs text-amber-300 text-center mt-2">
            Este QR Code é pessoal. Não compartilhe publicamente.
          </p>
        </div>
      )}

      {/* Lista de autorizações */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-2">
        <h3 className="text-sm font-semibold text-white">
          Autorizações cadastradas
        </h3>

        <button
          type="button"
          onClick={carregarAutorizacoes}
          disabled={carregando}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white disabled:opacity-50"
        >
          <RefreshCw
            size={13}
            className={carregando ? "animate-spin" : ""}
          />
          Atualizar
        </button>
      </div>

      {carregando ? (
        <div className="py-10 text-center text-sm text-slate-400">
          Carregando autorizações...
        </div>
      ) : autorizacoes.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-6 text-center">
          <UserRound
            size={28}
            className="mx-auto text-slate-600 mb-2"
          />

          <p className="text-sm text-slate-300">
            Nenhuma autorização cadastrada.
          </p>

          <p className="text-xs text-slate-500 mt-1">
            Utilize o botão Nova autorização para começar.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {autorizacoes.map((autorizacao) => {
            const podeCancelar =
              autorizacao.status === "autorizado" &&
              (administrador ||
                autorizacao.morador_id === usuarioId);

            const podeGerarQr =
              autorizacao.status === "autorizado";

            const categoriaAtual =
              autorizacao.categoria_acesso ?? "visitante";

            return (
              <article
                key={autorizacao.id}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-3 sm:p-4 space-y-3"
              >
                {/* Linha 1: identificação da pessoa */}
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-x-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-xs text-slate-500">
                      Autorização #{autorizacao.id}
                    </span>

                    <h4 className="text-sm font-semibold text-white break-words">
                      {autorizacao.nome_visitante}
                    </h4>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="text-xs text-slate-500">
                      Documento:
                    </span>

                    <span className="text-xs text-slate-300 break-all">
                      {autorizacao.documento_visitante}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs ${corCategoria(
                        categoriaAtual
                      )}`}
                    >
                      {nomeCategoria(categoriaAtual)}
                    </span>

                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs ${corStatus(
                        autorizacao.status
                      )}`}
                    >
                      {nomeStatus(autorizacao.status)}
                    </span>
                  </div>
                </div>

                {/* Linha 2: dados do acesso */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 border-t border-slate-800 pt-3">
                  <div className="min-w-0">
                    <span className="block text-xs text-slate-500">
                      Tipo de acesso
                    </span>

                    <span className="block text-sm text-slate-300">
                      {autorizacao.tipo_acesso === "unico"
                        ? "Acesso único"
                        : "Por período"}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <span className="block text-xs text-slate-500">
                      Início
                    </span>

                    <span className="block text-sm text-slate-300">
                      {formatarData(autorizacao.data_inicio)}
                    </span>
                  </div>

                  <div className="min-w-0">
                    <span className="block text-xs text-slate-500">
                      Validade final
                    </span>

                    <span className="block text-sm text-slate-300">
                      {formatarData(autorizacao.data_fim)}
                    </span>
                  </div>
                </div>

                {/* Linha 3: finalidade e ações */}
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 border-t border-slate-800 pt-3">
                  <p className="min-w-0 flex-1 text-xs text-slate-400 break-words">
                    <span className="text-slate-500">
                      Finalidade:
                    </span>{" "}
                    {autorizacao.finalidade || "Não informada"}
                  </p>

                  <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2 sm:shrink-0">
                    {podeGerarQr && (
                      <button
                        type="button"
                        onClick={() => gerarQr(autorizacao.id)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 px-3 py-2.5 sm:py-2 text-xs font-medium text-white transition"
                      >
                        <QrCode size={14} />
                        Gerar QR Code
                      </button>
                    )}

                    {podeCancelar && (
                      <button
                        type="button"
                        onClick={() =>
                          cancelarAutorizacao(autorizacao.id)
                        }
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-900 px-3 py-2.5 sm:py-2 text-xs text-red-300 hover:bg-red-950/50 transition"
                      >
                        <Ban size={14} />
                        Cancelar autorização
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
