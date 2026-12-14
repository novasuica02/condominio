
"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  ArrowLeft,
  FileText,
  FilePlus,
  Download,
  Save,
  Loader2,
  Calendar,
  Trash2,
  Paperclip,
} from "lucide-react";

type Documento = {
  id: number;
  titulo: string;
  categoria: string;
  arquivo_url: string;
  created_at: string;
  condominio_id: number;
};

type ArquivoDocumento = {
  id: number;
  documento_id: number;
  nome_arquivo: string;
  caminho_arquivo: string;
  arquivo_url: string | null;
  tipo_mime: string | null;
  tamanho: number | null;
  created_at: string;
  url_assinada?: string;
};

function DocumentoDetalheConteudo() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);

  const [documento, setDocumento] = useState<Documento | null>(null);
  const [arquivos, setArquivos] = useState<ArquivoDocumento[]>([]);
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState("");
  const [novosArquivos, setNovosArquivos] = useState<File[]>([]);

  const [condominioId, setCondominioId] = useState<number | null>(null);
  const [podeEditar, setPodeEditar] = useState(false);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  const supabase = createClient();

  const obterCaminhoArquivo = (valor: string | null) => {
    if (!valor) return "";

    if (valor.startsWith("http")) {
      const marcadores = [
        "/storage/v1/object/public/documentos/",
        "/storage/v1/object/sign/documentos/",
      ];

      for (const marcador of marcadores) {
        if (valor.includes(marcador)) {
          return decodeURIComponent(
            valor.split(marcador)[1].split("?")[0]
          );
        }
      }
    }

    return valor;
  };

  const gerarUrlAssinada = async (caminho: string) => {
    if (!caminho) return "";

    const { data, error } = await supabase.storage
      .from("documentos")
      .createSignedUrl(caminho, 3600);

    if (error) {
      console.error("Erro ao gerar URL:", error);
      return "";
    }

    return data.signedUrl;
  };

  const carregarDocumento = useCallback(async () => {
    setLoading(true);
    setErro("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        router.push("/login");
        return;
      }

      const { data: perfil, error: perfilError } = await supabase
        .from("profiles")
        .select("role, condominio_id")
        .eq("id", user.id)
        .single();

      if (perfilError || !perfil) {
        throw new Error("Não foi possível identificar seu perfil.");
      }

      setCondominioId(perfil.condominio_id);

      const admin =
        perfil.role === "sindico" ||
        perfil.role === "subsindico";

      setPodeEditar(admin);

      const { data: doc, error: docError } = await supabase
        .from("documentos")
        .select("*")
        .eq("id", id)
        .eq("condominio_id", perfil.condominio_id)
        .single();

      if (docError || !doc) {
        throw new Error(
          "Documento não encontrado ou sem permissão de acesso."
        );
      }

      setDocumento(doc);
      setTitulo(doc.titulo);
      setCategoria(doc.categoria);

      const { data: listaArquivos, error: arquivosError } = await supabase
        .from("documentos_arquivos")
        .select("*")
        .eq("documento_id", id)
        .eq("condominio_id", perfil.condominio_id)
        .order("created_at", { ascending: true });

      if (arquivosError) {
        throw new Error("Erro ao carregar os arquivos do documento.");
      }

      let lista: ArquivoDocumento[] = listaArquivos || [];

      // Compatibilidade com documentos antigos sem registros
      // na tabela documentos_arquivos.
      if (lista.length === 0 && doc.arquivo_url) {
        const caminho = obterCaminhoArquivo(doc.arquivo_url);

        if (caminho) {
          lista = [
            {
              id: -doc.id,
              documento_id: doc.id,
              nome_arquivo: caminho.split("/").pop() || "Arquivo",
              caminho_arquivo: caminho,
              arquivo_url: doc.arquivo_url,
              tipo_mime: null,
              tamanho: null,
              created_at: doc.created_at,
            },
          ];
        }
      }

      const arquivosComUrl = await Promise.all(
        lista.map(async (arquivo) => {
          const caminho = obterCaminhoArquivo(
            arquivo.caminho_arquivo || arquivo.arquivo_url
          );

          const url = await gerarUrlAssinada(caminho);

          return {
            ...arquivo,
            url_assinada: url,
          };
        })
      );

      setArquivos(arquivosComUrl);
    } catch (e: any) {
      setErro(e.message || "Erro ao carregar documento.");
    } finally {
      setLoading(false);
    }
  }, [id, router, supabase]);

  useEffect(() => {
    if (!Number.isNaN(id) && id > 0) {
      carregarDocumento();
    } else {
      setErro("Identificação do documento inválida.");
      setLoading(false);
    }
  }, [id, carregarDocumento]);

  const selecionarArquivos = (lista: FileList | null) => {
    if (!lista) return;

    const permitidos = Array.from(lista).filter((arquivo) => {
      return (
        arquivo.type === "application/pdf" ||
        arquivo.type.startsWith("image/")
      );
    });

    if (permitidos.length !== lista.length) {
      setErro("São permitidos apenas arquivos PDF e imagens.");
    } else {
      setErro("");
    }

    setNovosArquivos((anteriores) => [
      ...anteriores,
      ...permitidos,
    ]);
  };

  const removerNovoArquivo = (indice: number) => {
    setNovosArquivos((anteriores) =>
      anteriores.filter((_, i) => i !== indice)
    );
  };

  const salvarAlteracoes = async () => {
    if (!documento || !condominioId || !podeEditar) return;

    if (!titulo.trim() || !categoria.trim()) {
      setErro("Preencha o título e a categoria.");
      return;
    }

    setSalvando(true);
    setErro("");
    setSucesso("");

    const caminhosEnviados: string[] = [];

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Sessão expirada. Entre novamente.");
      }

      const { data: perfil, error: perfilError } = await supabase
        .from("profiles")
        .select("role, condominio_id")
        .eq("id", user.id)
        .single();

      if (
        perfilError ||
        !perfil ||
        perfil.condominio_id !== condominioId ||
        !["sindico", "subsindico"].includes(perfil.role)
      ) {
        throw new Error(
          "Você não tem permissão para editar este documento."
        );
      }

      const { error: updateError } = await supabase
        .from("documentos")
        .update({
          titulo: titulo.trim(),
          categoria: categoria.trim(),
        })
        .eq("id", documento.id)
        .eq("condominio_id", condominioId);

      if (updateError) throw updateError;

      if (novosArquivos.length > 0) {
        const registros = [];

        for (const arquivo of novosArquivos) {
          const extensao =
            arquivo.name.split(".").pop()?.toLowerCase() || "bin";

          const caminho =
            `${condominioId}/documentos/${Date.now()}-${crypto.randomUUID()}.${extensao}`;

          const { error: uploadError } = await supabase.storage
            .from("documentos")
            .upload(caminho, arquivo, {
              contentType: arquivo.type,
              upsert: false,
            });

          if (uploadError) throw uploadError;

          caminhosEnviados.push(caminho);

          registros.push({
            documento_id: documento.id,
            condominio_id: condominioId,
            nome_arquivo: arquivo.name,
            caminho_arquivo: caminho,
            arquivo_url: null,
            tipo_mime: arquivo.type,
            tamanho: arquivo.size,
            autor_id: user.id,
          });
        }

        const { error: insertError } = await supabase
          .from("documentos_arquivos")
          .insert(registros);

        if (insertError) throw insertError;
      }

      setNovosArquivos([]);
      setSucesso("Documento atualizado com sucesso!");

      await carregarDocumento();
    } catch (e: any) {
      if (caminhosEnviados.length > 0) {
        await supabase.storage
          .from("documentos")
          .remove(caminhosEnviados);
      }

      setErro(e.message || "Não foi possível salvar as alterações.");
    } finally {
      setSalvando(false);
    }
  };

  const formatarData = (data: string) =>
    new Date(data).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatarTamanho = (bytes: number | null) => {
    if (!bytes) return "";

    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(0)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <Loader2 className="animate-spin mr-2" />
        Carregando documento...
      </div>
    );
  }

  if (!documento) {
    return (
      <div className="min-h-screen bg-slate-900 text-white p-6">
        <Link
          href="/documentos"
          className="inline-flex items-center gap-2 text-slate-300 hover:text-white"
        >
          <ArrowLeft size={18} />
          Voltar aos documentos
        </Link>

        <div className="mt-8 rounded-xl border border-red-800 bg-red-950/40 p-5 text-red-300">
          {erro || "Documento não encontrado."}
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-900 text-slate-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <Link
          href="/documentos"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-6"
        >
          <ArrowLeft size={18} />
          Voltar aos documentos
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold">
            Documento
          </h1>
          <p className="text-slate-400 mt-1">
            Visualize os arquivos e consulte as informações.
          </p>
        </div>

        {erro && (
          <div className="mb-5 rounded-lg border border-red-800 bg-red-950/40 p-3 text-red-300">
            {erro}
          </div>
        )}

        {sucesso && (
          <div className="mb-5 rounded-lg border border-emerald-800 bg-emerald-950/40 p-3 text-emerald-300">
            {sucesso}
          </div>
        )}

        <section className="bg-slate-800 border border-slate-700 rounded-xl p-5 md:p-6 mb-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="bg-slate-700 p-3 rounded-lg">
              <FileText size={24} className="text-blue-400" />
            </div>
            <div>
              <h2 className="font-semibold text-lg">
                Informações do documento
              </h2>
              <p className="text-sm text-slate-400">
                Cadastrado em {formatarData(documento.created_at)}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-300 mb-2">
                Título
              </label>
              <input
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                disabled={!podeEditar}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white disabled:opacity-70"
              />
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-2">
                Categoria
              </label>
              <input
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                disabled={!podeEditar}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white disabled:opacity-70"
              />
            </div>
          </div>
        </section>

        <section className="bg-slate-800 border border-slate-700 rounded-xl p-5 md:p-6 mb-6">
          <div className="mb-5">
            <h2 className="font-semibold text-lg flex items-center gap-2">
              <Paperclip size={19} className="text-blue-400" />
              Arquivos anexados
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              {arquivos.length} arquivo(s) cadastrado(s).
            </p>
          </div>

          {arquivos.length === 0 ? (
            <p className="text-slate-400 text-sm">
              Nenhum arquivo anexado.
            </p>
          ) : (
            <div className="space-y-3">
              {arquivos.map((arquivo) => (
                <div
                  key={arquivo.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-900 border border-slate-700 rounded-lg p-4"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <FileText
                      size={21}
                      className="text-blue-400 shrink-0 mt-1"
                    />
                    <div className="min-w-0">
                      <p className="font-medium break-all">
                        {arquivo.nome_arquivo}
                      </p>
                      <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                        <Calendar size={13} />
                        Incluído em {formatarData(arquivo.created_at)}
                        {arquivo.tamanho
                          ? ` · ${formatarTamanho(arquivo.tamanho)}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  {arquivo.url_assinada ? (
                    <a
                      href={arquivo.url_assinada}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg px-4 py-2 text-sm shrink-0"
                    >
                      <Download size={16} />
                      Visualizar
                    </a>
                  ) : (
                    <span className="text-xs text-red-400">
                      Não foi possível gerar o acesso ao arquivo.
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {podeEditar && (
          <>
            <section className="bg-slate-800 border border-slate-700 rounded-xl p-5 md:p-6 mb-6">
              <h2 className="font-semibold text-lg flex items-center gap-2 mb-2">
                <FilePlus size={20} className="text-blue-400" />
                Acrescentar arquivos
              </h2>

              <p className="text-sm text-slate-400 mb-4">
                Os novos arquivos serão adicionados sem excluir os anteriores.
                São aceitos PDF e imagens.
              </p>

              <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-600 hover:border-blue-500 rounded-xl p-6 cursor-pointer transition">
                <FilePlus size={30} className="text-slate-400 mb-2" />
                <span className="text-sm text-slate-300">
                  Clique para selecionar arquivos
                </span>
                <span className="text-xs text-slate-500 mt-1">
                  PDF ou imagens
                </span>
                <input
                  type="file"
                  multiple
                  accept=".pdf,image/*"
                  className="hidden"
                  onChange={(e) => {
                    selecionarArquivos(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>

              {novosArquivos.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-medium text-slate-300">
                    Arquivos selecionados:
                  </p>

                  {novosArquivos.map((arquivo, indice) => (
                    <div
                      key={`${arquivo.name}-${indice}`}
                      className="flex items-center justify-between gap-3 bg-slate-900 rounded-lg p-3"
                    >
                      <span className="text-sm break-all">
                        {arquivo.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => removerNovoArquivo(indice)}
                        className="text-red-400 hover:text-red-300 p-2"
                        title="Remover da seleção"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={salvarAlteracoes}
                disabled={salvando}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-medium rounded-lg px-6 py-3"
              >
                {salvando ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Salvar alterações
                  </>
                )}
              </button>
            </div>
          </>
        )}

        {!podeEditar && (
          <p className="text-sm text-slate-500 text-center mt-6">
            Você tem permissão para visualizar este documento.
          </p>
        )}
      </div>
    </main>
  );
}

export default function DocumentoDetalhePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
          <Loader2 className="animate-spin mr-2" />
          Carregando documento...
        </div>
      }
    >
      <DocumentoDetalheConteudo />
    </Suspense>
  );
}
