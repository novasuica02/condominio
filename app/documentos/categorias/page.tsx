
"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Tag,
  Loader2,
} from "lucide-react";

type Categoria = {
  id: number;
  nome: string;
  condominio_id: number;
};

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [novaCategoria, setNovaCategoria] = useState("");
  const [condominioId, setCondominioId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [excluindo, setExcluindo] = useState<number | null>(null);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  async function carregarCategorias() {
    const supabase = createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setErro("Você precisa estar autenticado para acessar esta página.");
      setLoading(false);
      return;
    }

    const { data: perfil, error: perfilError } = await supabase
      .from("profiles")
      .select("condominio_id, role")
      .eq("id", user.id)
      .single();

    if (
      perfilError ||
      !perfil ||
      !["sindico", "subsindico"].includes(perfil.role)
    ) {
      setErro("Somente síndicos e subsíndicos podem gerenciar categorias.");
      setLoading(false);
      return;
    }

    if (!perfil.condominio_id) {
      setErro("Não foi possível identificar o condomínio deste usuário.");
      setLoading(false);
      return;
    }

    setCondominioId(perfil.condominio_id);

    const { data, error: categoriasError } = await supabase
      .from("categorias_documentos")
      .select("id, nome, condominio_id")
      .eq("condominio_id", perfil.condominio_id)
      .order("nome");

    if (categoriasError) {
      setErro("Erro ao carregar categorias: " + categoriasError.message);
    } else {
      setCategorias(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    carregarCategorias();
  }, []);

  async function handleCriar(e: React.FormEvent) {
    e.preventDefault();

    const nome = novaCategoria.trim();

    if (!nome || !condominioId) return;

    setSalvando(true);
    setErro("");
    setSucesso("");

    const supabase = createClient();

    // Confirma novamente a identidade, o condomínio e a permissão.
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setErro("Sua sessão expirou. Entre novamente.");
      setSalvando(false);
      return;
    }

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
      setErro("Você não tem permissão para criar categorias neste condomínio.");
      setSalvando(false);
      return;
    }

    const { error } = await supabase
      .from("categorias_documentos")
      .insert({
        nome,
        condominio_id: condominioId,
      });

    if (error) {
      setErro("Erro ao criar categoria: " + error.message);
    } else {
      setNovaCategoria("");
      setSucesso("Categoria criada com sucesso!");
      await carregarCategorias();
    }

    setSalvando(false);
  }

  async function handleDeletar(id: number) {
    if (!condominioId) return;

    const categoria = categorias.find((cat) => cat.id === id);

    if (!categoria) return;

    const confirmar = confirm(
      `Tem certeza que deseja apagar a categoria "${categoria.nome}"?`
    );

    if (!confirmar) return;

    setExcluindo(id);
    setErro("");
    setSucesso("");

    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setErro("Sua sessão expirou. Entre novamente.");
      setExcluindo(null);
      return;
    }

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
      setErro("Você não tem permissão para excluir categorias.");
      setExcluindo(null);
      return;
    }

    const { error } = await supabase
      .from("categorias_documentos")
      .delete()
      .eq("id", id)
      .eq("condominio_id", condominioId);

    if (error) {
      setErro("Erro ao excluir categoria: " + error.message);
    } else {
      setSucesso("Categoria excluída com sucesso!");
      await carregarCategorias();
    }

    setExcluindo(null);
  }

  return (
    <div className="flex-1 w-full flex flex-col items-center p-6 md:p-12 bg-slate-900 min-h-screen">
      <div className="w-full max-w-2xl bg-slate-800 p-6 md:p-8 rounded-xl border border-slate-700 shadow-sm">

        <div className="flex items-center gap-2 mb-6 border-b border-slate-700 pb-4">
          <Link href="/documentos">
            <Button
              variant="ghost"
              size="icon"
              className="-ml-2 text-slate-300 hover:text-white hover:bg-slate-700"
            >
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>

          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Tag className="w-5 h-5 text-emerald-500" />
            Tipos de Documento
          </h1>
        </div>

        {erro && (
          <div className="mb-4 p-3 rounded-lg border border-red-500/30 bg-red-500/10 text-red-300 text-sm">
            {erro}
          </div>
        )}

        {sucesso && (
          <div className="mb-4 p-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-sm">
            {sucesso}
          </div>
        )}

        {loading ? (
          <div className="py-10 flex justify-center text-slate-400">
            <Loader2 className="w-5 h-5 animate-spin mr-2" />
            Carregando categorias...
          </div>
        ) : !erro || condominioId ? (
          <>
            <form onSubmit={handleCriar} className="flex gap-2 mb-6">
              <Input
                placeholder="Ex: Laudo Técnico, Nota Fiscal..."
                value={novaCategoria}
                onChange={(e) => setNovaCategoria(e.target.value)}
                required
                className="bg-slate-900 border-slate-600 text-white placeholder:text-slate-500"
              />

              <Button
                type="submit"
                disabled={salvando || !novaCategoria.trim()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0"
              >
                {salvando ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Plus className="w-4 h-4 mr-1" />
                    Adicionar
                  </>
                )}
              </Button>
            </form>

            <div className="flex flex-col border border-slate-700 rounded-lg overflow-hidden">
              {categorias.map((cat, index) => (
                <div
                  key={cat.id}
                  className={`flex justify-between items-center gap-3 p-3 bg-slate-800 ${
                    index !== categorias.length - 1
                      ? "border-b border-slate-700"
                      : ""
                  }`}
                >
                  <span className="font-medium text-slate-200">
                    {cat.nome}
                  </span>

                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={excluindo === cat.id}
                    onClick={() => handleDeletar(cat.id)}
                    className="text-red-400 hover:text-red-300 hover:bg-red-500/10 shrink-0"
                    title="Excluir categoria"
                  >
                    {excluindo === cat.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Trash2 className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              ))}

              {categorias.length === 0 && (
                <p className="p-6 text-center text-slate-400">
                  Nenhuma categoria cadastrada neste condomínio.
                </p>
              )}
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
