
"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Upload, FileText, X } from "lucide-react";

type Categoria = {
  id: number;
  nome: string;
};

export default function NovoDocumentoPage() {
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState("");
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [arquivos, setArquivos] = useState<File[]>([]);
  const [condominioId, setCondominioId] = useState<number | null>(null);
  const [carregandoDados, setCarregandoDados] = useState(true);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarDados() {
      const supabase = createClient();

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
          throw new Error("Você precisa estar autenticado para cadastrar documentos.");
        }

        const { data: perfil, error: perfilError } = await supabase
          .from("profiles")
          .select("id, condominio_id, role")
          .eq("id", user.id)
          .single();

        if (perfilError || !perfil) {
          throw new Error("Não foi possível identificar seu perfil.");
        }

        if (!["sindico", "subsindico"].includes(perfil.role)) {
          throw new Error("Somente síndicos e subsíndicos podem cadastrar documentos.");
        }

        if (!perfil.condominio_id) {
          throw new Error("Seu usuário não está vinculado a um condomínio.");
        }

        setCondominioId(perfil.condominio_id);

        const { data, error: categoriasError } = await supabase
          .from("categorias_documentos")
          .select("*")
          .order("nome");

        if (categoriasError) {
          throw new Error("Erro ao carregar categorias: " + categoriasError.message);
        }

        if (data && data.length > 0) {
          setCategorias(data);
          setCategoria(data[0].nome);
        }
      } catch (error: any) {
        setErro(error.message || "Erro ao carregar os dados.");
      } finally {
        setCarregandoDados(false);
      }
    }

    carregarDados();
  }, []);

  function selecionarArquivos(lista: FileList | null) {
    if (!lista) return;

    const novosArquivos = Array.from(lista);
    const permitidos = novosArquivos.filter((file) => {
      const tipoValido =
        file.type === "application/pdf" ||
        file.type.startsWith("image/");

      return tipoValido;
    });

    if (permitidos.length !== novosArquivos.length) {
      setErro("Selecione somente arquivos PDF ou imagens.");
      return;
    }

    setErro("");
    setArquivos((anteriores) => [...anteriores, ...permitidos]);
  }

  function removerArquivo(index: number) {
    setArquivos((anteriores) =>
      anteriores.filter((_, i) => i !== index)
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    if (!arquivos.length) {
      setErro("Selecione pelo menos um arquivo.");
      return;
    }

    if (!condominioId) {
      setErro("Não foi possível identificar o condomínio.");
      return;
    }

    if (!categoria) {
      setErro("Selecione uma categoria.");
      return;
    }

    setLoading(true);

    const supabase = createClient();
    const caminhosEnviados: string[] = [];

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        throw new Error("Sua sessão expirou. Entre novamente.");
      }

      // Confirma novamente o vínculo e a permissão do usuário.
      const { data: perfil, error: perfilError } = await supabase
        .from("profiles")
        .select("condominio_id, role")
        .eq("id", user.id)
        .single();

      if (
        perfilError ||
        !perfil ||
        Number(perfil.condominio_id) !== Number(condominioId) ||
        !["sindico", "subsindico"].includes(perfil.role)
      ) {
        throw new Error("Você não tem permissão para cadastrar este documento.");
      }

      const arquivosPreparados = [];

      // Envia todos os arquivos para o Storage.
      for (const arquivo of arquivos) {
        const partes = arquivo.name.split(".");
        const extensao = partes.length > 1
          ? partes.pop()!.toLowerCase().replace(/[^a-z0-9]/g, "")
          : "arquivo";

        const caminho =
          `${condominioId}/documentos/${Date.now()}-${crypto.randomUUID()}.${extensao}`;

        const { error: uploadError } = await supabase.storage
          .from("documentos")
          .upload(caminho, arquivo, {
            contentType: arquivo.type || undefined,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(
            `Erro ao enviar ${arquivo.name}: ${uploadError.message}`
          );
        }

        caminhosEnviados.push(caminho);

        arquivosPreparados.push({
          nome_arquivo: arquivo.name,
          caminho_arquivo: caminho,
          arquivo_url: null,
          tipo_mime: arquivo.type || null,
          tamanho: arquivo.size,
          autor_id: user.id,
          condominio_id: condominioId,
        });
      }

      // Cria o documento principal.
      // A coluna arquivo_url é NOT NULL e recebe o caminho do primeiro arquivo.
      const { data: documento, error: documentoError } = await supabase
        .from("documentos")
        .insert({
          titulo: titulo.trim(),
          categoria,
          arquivo_url: caminhosEnviados[0],
          autor_id: user.id,
          condominio_id: condominioId,
        })
        .select("id")
        .single();

      if (documentoError || !documento) {
        throw new Error(
          "Erro ao salvar o documento: " +
          (documentoError?.message || "Registro não retornado.")
        );
      }

      // Vincula todos os arquivos ao documento principal.
      const registrosArquivos = arquivosPreparados.map((arquivo) => ({
        ...arquivo,
        documento_id: documento.id,
      }));

      const { error: arquivosError } = await supabase
        .from("documentos_arquivos")
        .insert(registrosArquivos);

      if (arquivosError) {
        // Remove o documento; os registros vinculados usam ON DELETE CASCADE.
        await supabase
          .from("documentos")
          .delete()
          .eq("id", documento.id);

        throw new Error(
          "O documento foi criado, mas houve erro ao vincular os arquivos: " +
          arquivosError.message
        );
      }

      window.location.href = "/documentos";
    } catch (error: any) {
      // Remove os arquivos enviados caso o cadastro não seja concluído.
      if (caminhosEnviados.length > 0) {
        await supabase.storage
          .from("documentos")
          .remove(caminhosEnviados);
      }

      setErro(error.message || "Ocorreu um erro ao cadastrar o documento.");
      setLoading(false);
    }
  }

  return (
    <div className="flex-1 w-full flex flex-col items-center p-6 md:p-12 bg-slate-900 min-h-screen">
      <div className="w-full max-w-2xl bg-slate-800 p-6 md:p-8 rounded-xl border border-slate-700 shadow-sm">

        <div className="flex items-center justify-between mb-6 border-b border-slate-700 pb-4">
          <div className="flex items-center gap-2">
            <Link href="/documentos">
              <Button variant="ghost" size="icon" className="-ml-2 text-slate-300 hover:text-white hover:bg-slate-700">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>

            <h1 className="text-xl font-bold text-white">
              Enviar Novo Documento
            </h1>
          </div>

          <Link href="/documentos/categorias">
            <Button variant="outline" size="sm" className="border-slate-600 bg-slate-700 text-slate-200 hover:bg-slate-600">
              Gerenciar Tipos
            </Button>
          </Link>
        </div>

        {erro && (
          <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {erro}
          </div>
        )}

        {carregandoDados ? (
          <div className="py-10 text-center text-slate-400">
            Carregando informações...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-5">

            <div>
              <label className="block text-sm font-medium mb-1.5 text-slate-200">
                Título do Documento
              </label>

              <Input
                required
                placeholder="Ex: Ata da Assembleia de Outubro"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="bg-slate-900 border-slate-600 text-white placeholder:text-slate-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5 text-slate-200">
                Tipo de Documento
              </label>

              <select
                className="flex h-10 w-full rounded-md border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                required
              >
                <option value="">Selecione uma categoria</option>
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.nome}>
                    {cat.nome}
                  </option>
                ))}
              </select>

              {categorias.length === 0 && (
                <p className="mt-2 text-sm text-amber-400">
                  Cadastre uma categoria antes de enviar documentos.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5 text-slate-200">
                Arquivos do Documento
              </label>

              <p className="text-xs text-slate-400 mb-2">
                Você pode selecionar vários arquivos PDF ou imagens.
                Todos ficarão vinculados ao mesmo documento.
              </p>

              <input
                type="file"
                multiple
                required={arquivos.length === 0}
                accept=".pdf,image/*"
                onChange={(e) => selecionarArquivos(e.target.files)}
                className="flex w-full min-h-11 rounded-md border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-slate-300 file:border-0 file:bg-emerald-900/50 file:text-emerald-300 file:font-medium file:mr-4 file:px-4 file:py-1.5 file:rounded-md hover:file:bg-emerald-900 transition-all cursor-pointer"
              />

              {arquivos.length > 0 && (
                <div className="mt-3 space-y-2">
                  {arquivos.map((arquivo, index) => (
                    <div
                      key={`${arquivo.name}-${index}`}
                      className="flex items-center justify-between gap-3 rounded-lg border border-slate-700 bg-slate-900/70 p-3"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <FileText className="w-5 h-5 text-emerald-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-sm text-slate-200 truncate">
                            {arquivo.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {(arquivo.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removerArquivo(index)}
                        className="text-slate-400 hover:text-red-400 p-1"
                        title="Remover arquivo"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button
              type="submit"
              disabled={
                loading ||
                !condominioId ||
                !categorias.length ||
                !categoria ||
                !arquivos.length
              }
              className="mt-4 bg-emerald-600 hover:bg-emerald-700 h-11 text-base text-white"
            >
              {loading ? (
                "Enviando arquivos..."
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Enviar Documento
                </>
              )}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
