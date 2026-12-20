
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  ChevronDown,
  ChevronUp,
  Package,
  MessageCircle,
  FileText,
  Image as ImageIcon,
  Clock,
  CheckCircle2,
  XCircle,
  UserRound,
  X,
} from "lucide-react";

type Entrega = {
  id: number;
  unidade_id: number;
  unidade_nome: string;
  destinatario_id: string | null;
  morador_nome: string;
  origem: string | null;
  transportadora: string | null;
  codigo_rastreio: string | null;
  previsao_entrega: string | null;
  observacoes: string | null;
  status: string;
  recebido_em: string | null;
  recebido_por_nome: string | null;
  retirado_em: string | null;
  retirado_por_nome: string | null;
  retirado_por_relacao: string | null;
  retirado_por_funcionario_nome: string | null;
  cancelado_em: string | null;
  cancelado_por_nome: string | null;
  created_at: string;
  criado_por_nome: string | null;
};

type Historico = {
  id: number;
  entrega_id: number;
  evento: string;
  descricao: string | null;
  autor_nome: string;
  dados: Record<string, unknown> | null;
  created_at: string;
};

type Whatsapp = {
  id: number;
  entrega_id: number;
  telefone_destino: string;
  acionado_em: string;
  acionado_por_nome: string;
};

type Anexo = {
  id: number;
  entrega_id: number;
  tipo: string;
  nome_arquivo: string;
  tipo_mime: string | null;
  tamanho: number | null;
  created_at: string;
  autor_nome: string;
  url: string | null;
};

type Props = {
  entregas: Entrega[];
  historico: Historico[];
  whatsapp: Whatsapp[];
  anexos: Anexo[];
};

const formatarNome = (valor: string | null | undefined) => {
  if (!valor?.trim()) return "Não identificado";

  const particulas = new Set([
    "da",
    "das",
    "de",
    "do",
    "dos",
    "e",
  ]);

  return valor
    .trim()
    .toLocaleLowerCase("pt-BR")
    .split(/\s+/)
    .map((palavra, indice) => {
      if (indice > 0 && particulas.has(palavra)) {
        return palavra;
      }

      return palavra
        .split("-")
        .map((parte) =>
          parte
            .split("'")
            .map((trecho) =>
              trecho
                ? trecho.charAt(0).toLocaleUpperCase("pt-BR") +
                  trecho.slice(1)
                : ""
            )
            .join("'")
        )
        .join("-");
    })
    .join(" ");
};

const dataHora = (valor: string | null) => {
  if (!valor) return "Data não informada";

  return new Date(valor).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const dataCurta = (valor: string | null) => {
  if (!valor) return null;

  return new Date(valor).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

const nomeEvento = (evento: string) => {
  const nomes: Record<string, string> = {
    criada: "Encomenda cadastrada",
    recebida: "Encomenda recebida",
    retirada: "Encomenda retirada",
    cancelada: "Encomenda cancelada",
  };

  return nomes[evento] ?? evento.replaceAll("_", " ");
};

const statusInfo = (status: string) => {
  switch (status) {
    case "esperada":
      return {
        texto: "Aguardando entrega",
        classe: "text-amber-300",
      };
    case "disponivel":
      return {
        texto: "Recebida",
        classe: "text-sky-300",
      };
    case "retirada":
      return {
        texto: "Entregue",
        classe: "text-emerald-300",
      };
    case "cancelada":
      return {
        texto: "Cancelada",
        classe: "text-red-300",
      };
    default:
      return {
        texto: status || "Status não informado",
        classe: "text-slate-300",
      };
  }
};

const tamanhoArquivo = (bytes: number | null) => {
  if (!bytes) return "";

  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function HistoricoEntregas({
  entregas,
  historico,
  whatsapp,
  anexos,
}: Props) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState("todas");
  const [aberta, setAberta] = useState<number | null>(null);
  const [imagemAberta, setImagemAberta] = useState<string | null>(null);

  const entregasFiltradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");

    return entregas.filter((entrega) => {
      const correspondeBusca =
        !termo ||
        String(entrega.id).includes(termo) ||
        entrega.unidade_nome.toLocaleLowerCase("pt-BR").includes(termo) ||
        entrega.morador_nome.toLocaleLowerCase("pt-BR").includes(termo) ||
        (entrega.transportadora ?? "")
          .toLocaleLowerCase("pt-BR")
          .includes(termo) ||
        (entrega.codigo_rastreio ?? "")
          .toLocaleLowerCase("pt-BR")
          .includes(termo);

      const correspondeFiltro =
        filtro === "todas" ||
        (filtro === "aguardando" && entrega.status === "disponivel") ||
        (filtro === "retiradas" && entrega.status === "retirada") ||
        (filtro === "canceladas" && entrega.status === "cancelada");

      return correspondeBusca && correspondeFiltro;
    });
  }, [entregas, busca, filtro]);

  const contagem = {
    todas: entregas.length,
    aguardando: entregas.filter((e) => e.status === "disponivel").length,
    retiradas: entregas.filter((e) => e.status === "retirada").length,
    canceladas: entregas.filter((e) => e.status === "cancelada").length,
  };

  const filtros = [
    { id: "todas", label: "Todas", quantidade: contagem.todas },
    {
      id: "aguardando",
      label: "Aguardando retirada",
      quantidade: contagem.aguardando,
    },
    {
      id: "retiradas",
      label: "Retiradas",
      quantidade: contagem.retiradas,
    },
    {
      id: "canceladas",
      label: "Canceladas",
      quantidade: contagem.canceladas,
    },
  ];

  const eventosDaEntrega = (entrega: Entrega) => {
    const eventos: {
      id: string;
      data: string;
      titulo: string;
      descricao: string;
      responsavel: string;
      tipo: "historico" | "whatsapp" | "anexo";
      anexo?: Anexo;
    }[] = [];

    historico
      .filter((item) => item.entrega_id === entrega.id)
      .forEach((item) => {
        eventos.push({
          id: `h-${item.id}`,
          data: item.created_at,
          titulo: nomeEvento(item.evento),
          descricao: item.descricao ?? "",
          responsavel: item.autor_nome,
          tipo: "historico",
        });
      });

    whatsapp
      .filter((item) => item.entrega_id === entrega.id)
      .forEach((item) => {
        eventos.push({
          id: `w-${item.id}`,
          data: item.acionado_em,
          titulo: "WhatsApp acionado",
          descricao: `Telefone de destino: ${item.telefone_destino}`,
          responsavel: item.acionado_por_nome,
          tipo: "whatsapp",
        });
      });

    anexos
      .filter((item) => item.entrega_id === entrega.id)
      .forEach((item) => {
        eventos.push({
          id: `a-${item.id}`,
          data: item.created_at,
          titulo: "Anexo registrado",
          descricao: item.nome_arquivo,
          responsavel: item.autor_nome,
          tipo: "anexo",
          anexo: item,
        });
      });

    return eventos.sort(
      (a, b) => new Date(a.data).getTime() - new Date(b.data).getTime()
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-700 bg-slate-800/70 p-4 space-y-3">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <Search className="h-4 w-4 text-slate-400" />
          Pesquisar encomendas
        </label>

        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Número, unidade, morador, transportadora ou rastreio..."
          className="w-full rounded-lg border border-slate-600 bg-slate-900 px-3 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-500"
        />

        <div className="flex gap-2 overflow-x-auto pb-1">
          {filtros.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFiltro(item.id)}
              className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                filtro === item.id
                  ? "border-sky-500 bg-sky-500/15 text-sky-300"
                  : "border-slate-600 bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              {item.label} ({item.quantidade})
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-slate-400">
        <span>{entregasFiltradas.length} encomenda(s) encontrada(s)</span>
        <span>{entregas.length} registro(s) no total</span>
      </div>

      {entregasFiltradas.length === 0 ? (
        <div className="rounded-xl border border-slate-700 bg-slate-800/50 p-8 text-center">
          <Package className="mx-auto h-9 w-9 text-slate-500" />
          <p className="mt-3 font-medium text-slate-300">
            Nenhuma encomenda encontrada
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Tente alterar a pesquisa ou o filtro selecionado.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {entregasFiltradas.map((entrega) => {
            const expandida = aberta === entrega.id;
            const status = statusInfo(entrega.status);
            const eventos = eventosDaEntrega(entrega);

            const eventoRetirada = historico.find(
              (item) =>
                item.entrega_id === entrega.id && item.evento === "retirada"
            );

            const confirmadoPor =
              eventoRetirada?.autor_nome || "Não identificado";

            const dataResumo =
              entrega.status === "retirada"
                ? entrega.retirado_em
                : entrega.status === "disponivel"
                  ? entrega.recebido_em
                  : entrega.status === "esperada"
                    ? entrega.previsao_entrega
                    : entrega.cancelado_em;

            const descricaoData =
              entrega.status === "retirada"
                ? "Entregue em"
                : entrega.status === "disponivel"
                  ? "Recebida em"
                  : entrega.status === "esperada"
                    ? "Prevista para"
                    : entrega.status === "cancelada"
                      ? "Cancelada em"
                      : "Registrada em";

            return (
              <section
                key={entrega.id}
                className="overflow-hidden rounded-xl border border-slate-700 bg-slate-800/70"
              >
                <button
                  type="button"
                  onClick={() => setAberta(expandida ? null : entrega.id)}
                  className="w-full px-3 py-3 text-left hover:bg-slate-800 transition"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="min-w-0 flex-1 text-sm leading-relaxed text-slate-200">
                      <span className="font-bold text-white">
                        Entrega {String(entrega.id).padStart(2, "0")}
                      </span>
                      {" - "}
                      <span>{entrega.unidade_nome}</span>
                      {" - "}
                      <span>{formatarNome(entrega.morador_nome)}</span>
                      {" - "}
                      <span>
                        {entrega.transportadora ||
                          "Transportadora não informada"}
                      </span>
                      {" - "}
                      <span className={status.classe}>
                        {descricaoData} {dataCurta(dataResumo) || status.texto}
                      </span>
                    </p>

                    <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-sky-300">
                      Detalhes
                      {expandida ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </span>
                  </div>
                </button>

                {expandida && (
                  <div className="border-t border-slate-700 p-4 space-y-5">
                    <div className="rounded-lg bg-slate-900/70 px-3 py-2">
                      <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-300">
                        <span>
                          <span className="text-slate-500">Origem:</span>{" "}
                          <span className="font-medium text-white">
                            {entrega.origem || "Não informada"}
                          </span>
                        </span>

                        <span className="text-slate-600">·</span>

                        <span>
                          <span className="text-slate-500">
                            Quem cadastrou:
                          </span>{" "}
                          <span className="font-medium text-white">
                            {formatarNome(entrega.criado_por_nome)}
                          </span>
                        </span>

                        <span className="text-slate-600">·</span>

                        <span>
                          <span className="text-slate-500">
                            Destinatário:
                          </span>{" "}
                          <span className="font-medium text-white">
                            {formatarNome(entrega.morador_nome)}
                          </span>
                        </span>
                      </p>
                    </div>

                    {entrega.observacoes && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          Observações
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-sm text-slate-300">
                          {entrega.observacoes}
                        </p>
                      </div>
                    )}

                    {entrega.retirado_em && (
                      <div className="rounded-lg border border-emerald-700/40 bg-emerald-900/10 p-3">
                        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-200">
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                          <span className="font-semibold text-emerald-300">
                            Retirado:
                          </span>
                          <span>
                            {formatarNome(entrega.retirado_por_nome)}
                          </span>

                          {entrega.retirado_por_relacao && (
                            <>
                              <span className="text-slate-500">·</span>
                              <span>{entrega.retirado_por_relacao}</span>
                            </>
                          )}

                          <span className="text-slate-500">·</span>
                          <span>{dataHora(entrega.retirado_em)}</span>

                          <span className="text-slate-500">·</span>
                          <span className="font-semibold text-emerald-300">
                            Confirmado por:
                          </span>
                          <span>{formatarNome(confirmadoPor)}</span>
                        </p>
                      </div>
                    )}

                    {entrega.cancelado_em && (
                      <div className="rounded-lg border border-red-700/40 bg-red-900/10 p-3">
                        <p className="flex items-center gap-2 text-sm font-semibold text-red-300">
                          <XCircle className="h-4 w-4" />
                          Cancelamento
                        </p>
                        <p className="mt-1 text-sm text-slate-300">
                          Por: {formatarNome(entrega.cancelado_por_nome)}
                        </p>
                        <p className="text-xs text-slate-400">
                          {dataHora(entrega.cancelado_em)}
                        </p>
                      </div>
                    )}

                    <div>
                      <h3 className="mb-3 flex items-center gap-2 font-semibold text-white">
                        <Clock className="h-4 w-4 text-sky-400" />
                        Linha do tempo
                      </h3>

                      {eventos.length === 0 ? (
                        <p className="text-sm text-slate-500">
                          Não há movimentações registradas para esta encomenda.
                        </p>
                      ) : (
                        <div className="relative ml-2 space-y-2 border-l border-slate-700 pl-4">
                          {eventos.map((evento) => (
                            <div key={evento.id} className="relative">
                              <span
                                className={`absolute -left-[20px] top-2 h-2.5 w-2.5 rounded-full border-2 border-slate-800 ${
                                  evento.tipo === "whatsapp"
                                    ? "bg-green-400"
                                    : evento.tipo === "anexo"
                                      ? "bg-amber-400"
                                      : "bg-sky-400"
                                }`}
                              />

                              <div className="rounded-lg bg-slate-900/70 px-3 py-2">
                                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                                  <div className="flex min-w-0 items-center gap-1.5">
                                    {evento.tipo === "whatsapp" ? (
                                      <MessageCircle className="h-3.5 w-3.5 shrink-0 text-green-400" />
                                    ) : evento.tipo === "anexo" ? (
                                      <FileText className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                                    ) : (
                                      <Package className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                                    )}

                                    <p className="text-xs font-semibold text-white">
                                      {evento.titulo}
                                    </p>
                                  </div>

                                  <div className="flex flex-wrap items-center gap-x-2 text-[10px] text-slate-500">
                                    <span className="inline-flex items-center gap-1">
                                      <UserRound className="h-3 w-3" />
                                      {formatarNome(evento.responsavel)}
                                    </span>
                                    <span>{dataHora(evento.data)}</span>
                                  </div>
                                </div>

                                {evento.descricao && (
                                  <p className="mt-1.5 whitespace-pre-wrap break-words text-xs leading-relaxed text-slate-300">
                                    {evento.descricao}
                                  </p>
                                )}

                                {evento.anexo && (
                                  <div className="mt-2">
                                    {evento.anexo.url ? (
                                      evento.anexo.tipo_mime?.startsWith(
                                        "image/"
                                      ) ? (
                                        <div className="space-y-1.5">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setImagemAberta(evento.anexo!.url)
                                            }
                                            className="group relative block overflow-hidden rounded-lg border border-slate-700 bg-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500"
                                            aria-label={`Ampliar foto ${evento.anexo.nome_arquivo}`}
                                          >
                                            <img
                                              src={evento.anexo.url}
                                              alt={evento.anexo.nome_arquivo}
                                              loading="lazy"
                                              className="h-24 w-32 object-cover transition duration-200 group-hover:scale-105"
                                            />
                                            <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
                                              <ImageIcon className="h-6 w-6 drop-shadow" />
                                            </span>
                                          </button>

                                          <p className="text-[10px] text-slate-400">
                                            {evento.anexo.nome_arquivo}
                                            {evento.anexo.tamanho
                                              ? ` · ${tamanhoArquivo(evento.anexo.tamanho)}`
                                              : ""}
                                            <span className="ml-2 text-sky-300">
                                              Ampliar foto
                                            </span>
                                          </p>
                                        </div>
                                      ) : (
                                        <a
                                          href={evento.anexo.url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-sky-300 hover:bg-slate-700"
                                        >
                                          <FileText className="h-4 w-4" />
                                          Abrir anexo
                                          {evento.anexo.tamanho
                                            ? ` · ${tamanhoArquivo(evento.anexo.tamanho)}`
                                            : ""}
                                        </a>
                                      )
                                    ) : (
                                      <p className="text-xs text-amber-300">
                                        Não foi possível gerar o link deste
                                        arquivo.
                                      </p>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}

      {imagemAberta && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setImagemAberta(null)}
        >
          <button
            type="button"
            onClick={() => setImagemAberta(null)}
            className="absolute right-4 top-4 z-10 rounded-full border border-slate-600 bg-slate-800 p-3 text-white hover:bg-slate-700"
            aria-label="Fechar imagem"
          >
            <X className="h-6 w-6" />
          </button>

          <img
            src={imagemAberta}
            alt="Foto da encomenda"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-full rounded-lg object-contain"
          />
        </div>
      )}
    </div>
  );
}
