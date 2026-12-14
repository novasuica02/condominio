
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  FileText,
  Eye,
  Calendar,
  Paperclip,
  Pencil,
  Search,
  X,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type ArquivoDocumento = {
  id: number;
  nome_arquivo: string;
  caminho_arquivo: string;
  arquivo_url: string | null;
  created_at: string;
  tamanho: number | null;
};

type Documento = {
  id: number;
  titulo: string;
  categoria: string;
  arquivo_url: string;
  created_at: string;
  documentos_arquivos: ArquivoDocumento[];
};

function formatarTamanho(bytes: number | null) {
  if (!bytes) return "";

  return bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(0)} KB`
    : `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export default function ListaDocumentosClient({
  documentos,
  podeEditar,
}: {
  documentos: Documento[];
  podeEditar: boolean;
}) {
  const [busca, setBusca] = useState("");
  const [categoriaSelecionada, setCategoriaSelecionada] =
    useState("todas");

  const categorias = useMemo(() => {
    return Array.from(
      new Set(documentos.map((doc) => doc.categoria).filter(Boolean))
    ).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [documentos]);

  const documentosFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");

    return documentos.filter((doc) => {
      const correspondeCategoria =
        categoriaSelecionada === "todas" ||
        doc.categoria === categoriaSelecionada;

      const correspondeBusca =
        !termo ||
        doc.titulo.toLocaleLowerCase("pt-BR").includes(termo) ||
        doc.documentos_arquivos.some((arquivo) =>
          arquivo.nome_arquivo.toLocaleLowerCase("pt-BR").includes(termo)
        );

      return correspondeCategoria && correspondeBusca;
    });
  }, [documentos, busca, categoriaSelecionada]);

  const categoriasExibidas =
    categoriaSelecionada === "todas"
      ? categorias
      : [categoriaSelecionada];

  return (
    <div className="w-full flex flex-col gap-5">

      {/* CABEÇALHO */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-3">
        <div className="flex flex-wrap items-center justify-between gap-3">

          {/* TÍTULO À ESQUERDA */}
          <h1 className="text-lg font-bold text-white flex items-center gap-2 shrink-0">
            <FileText className="w-5 h-5 text-emerald-500" />
            Documentos
          </h1>

          {/* FILTROS E BOTÃO À DIREITA */}
          <div className="flex flex-wrap items-center gap-2 ml-auto">

            {/* BUSCA */}
            <div className="relative w-36 sm:w-40">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />

              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar..."
                className="w-full h-8 rounded-md bg-slate-900 border border-slate-700 pl-8 pr-8 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-600"
              />

              {busca && (
                <button
                  type="button"
                  onClick={() => setBusca("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  title="Limpar busca"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* CATEGORIA */}
            <select
              value={categoriaSelecionada}
              onChange={(e) => setCategoriaSelecionada(e.target.value)}
              className="h-8 w-40 rounded-md bg-slate-900 border border-slate-700 px-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-600"
            >
              <option value="todas">Todas as categorias</option>

              {categorias.map((categoria) => (
                <option key={categoria} value={categoria}>
                  {categoria}
                </option>
              ))}
            </select>

            {/* NOVO DOCUMENTO */}
            {podeEditar && (
              <Link href="/documentos/novo" className="shrink-0">
                <Button className="bg-emerald-600 hover:bg-emerald-500 text-white h-8 px-3 text-xs">
                  <Plus className="w-3.5 h-3.5 mr-1" />
                  Novo
                </Button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* CONTADOR */}
      <p className="text-xs text-slate-500">
        {documentosFiltrados.length}{" "}
        {documentosFiltrados.length === 1
          ? "documento encontrado"
          : "documentos encontrados"}
      </p>

      {/* RESULTADOS */}
      {documentosFiltrados.length === 0 ? (
        <div className="text-center p-8 bg-slate-800 rounded-xl border border-slate-700">
          <FileText className="w-8 h-8 text-slate-600 mx-auto mb-2" />

          <p className="text-sm text-slate-400">
            {documentos.length === 0
              ? "Nenhum documento publicado ainda."
              : "Nenhum documento encontrado com esses filtros."}
          </p>

          {(busca || categoriaSelecionada !== "todas") &&
            documentos.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setBusca("");
                  setCategoriaSelecionada("todas");
                }}
                className="text-xs text-blue-400 hover:text-blue-300 mt-3"
              >
                Limpar filtros
              </button>
            )}
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          {categoriasExibidas.map((categoria) => {
            const documentosDaCategoria = documentosFiltrados.filter(
              (doc) => doc.categoria === categoria
            );

            if (documentosDaCategoria.length === 0) return null;

            return (
              <section key={categoria} className="flex flex-col gap-3">
                <h2 className="text-sm font-bold text-white border-b border-slate-700 pb-2">
                  {categoria}
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {documentosDaCategoria.map((doc) => (
                    <div
                      key={doc.id}
                      className="bg-slate-800 border border-slate-700 rounded-xl p-3 shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-2 min-w-0">
                          <FileText className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />

                          <div className="min-w-0">
                            <h3 className="font-semibold text-white text-sm break-words">
                              {doc.titulo}
                            </h3>

                            <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                              <Calendar className="w-3 h-3" />
                              {new Date(doc.created_at).toLocaleDateString("pt-BR")}
                            </p>
                          </div>
                        </div>

                        {podeEditar && (
                          <Link href={`/documentos/${doc.id}`}>
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-2 text-xs bg-transparent border-blue-700 text-blue-300 hover:bg-blue-950 hover:text-white"
                            >
                              <Pencil className="w-3 h-3 mr-1" />
                              Editar
                            </Button>
                          </Link>
                        )}
                      </div>

                      {/* ARQUIVOS DO DOCUMENTO */}
                      <div className="border-t border-slate-700 mt-3 pt-3">
                        <div className="flex items-center gap-2 text-xs font-medium text-slate-300 mb-2">
                          <Paperclip className="w-3.5 h-3.5 text-emerald-400" />
                          Arquivos ({doc.documentos_arquivos.length})
                        </div>

                        <div className="flex flex-col gap-2">
                          {doc.documentos_arquivos.map((arquivo) => (
                            <div
                              key={arquivo.id}
                              className="flex items-center justify-between gap-2 rounded-lg bg-slate-900/70 border border-slate-700 px-3 py-2"
                            >
                              <div className="min-w-0">
                                <p className="text-xs text-slate-200 break-words">
                                  {arquivo.nome_arquivo}
                                </p>

                                <p className="text-[11px] text-slate-500 mt-1">
                                  Incluído em{" "}
                                  {new Date(arquivo.created_at).toLocaleDateString("pt-BR")}
                                  {arquivo.tamanho
                                    ? ` · ${formatarTamanho(arquivo.tamanho)}`
                                    : ""}
                                </p>
                              </div>

                              {arquivo.arquivo_url ? (
                                <a
                                  href={arquivo.arquivo_url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="Visualizar arquivo"
                                  className="inline-flex items-center gap-1 bg-slate-700 hover:bg-slate-600 text-white px-2.5 py-2 rounded-md text-xs shrink-0"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  Abrir
                                </a>
                              ) : (
                                <span className="text-[11px] text-amber-400">
                                  Indisponível
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
