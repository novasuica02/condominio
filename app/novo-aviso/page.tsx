"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Send,
  Paperclip,
  AlertTriangle,
  Users,
  Building2,
  Home,
  Layers,
  Bell,
  BellOff,
  Megaphone,
  X,
  Search,
  CheckCircle2,
} from "lucide-react";

type Torre = { id: number; nome: string };
type Setor = { id: number; nome: string };
type Unidade = {
  id: number;
  nome: string | null;
  numero: string | null;
};
type Morador = { nome: string; unidade_id: number };

type Distribuicao = "todos" | "selecionados" | "nenhum";
type Prioridade = "normal" | "urgente";

export default function NovoAvisoPage() {
  const router = useRouter();
  const supabase = createClient();

  const [titulo, setTitulo] = useState("");
  const [corpo, setCorpo] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [condominioId, setCondominioId] = useState<number | null>(null);

  const [torres, setTorres] = useState<Torre[]>([]);
  const [setores, setSetores] = useState<Setor[]>([]);
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [moradores, setMoradores] = useState<Morador[]>([]);

  const [torreIds, setTorreIds] = useState<number[]>([]);
  const [setorIds, setSetorIds] = useState<number[]>([]);
  const [unidadeIds, setUnidadeIds] = useState<number[]>([]);

  const [pesquisa, setPesquisa] = useState("");
  const [distribuicao, setDistribuicao] =
    useState<Distribuicao>("todos");

  const [carregando, setCarregando] = useState(false);
  const [carregandoCatalogos, setCarregandoCatalogos] =
    useState(true);

  useEffect(() => {
    async function carregarCatalogos() {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push("/login");
          return;
        }

        const { data: profile, error: profileError } =
          await supabase
            .from("profiles")
            .select("condominio_id")
            .eq("id", user.id)
            .single();

        if (profileError || !profile?.condominio_id) {
          throw new Error("Não foi possível identificar o condomínio.");
        }

        const condominioIdUsuario = Number(profile.condominio_id);
        setCondominioId(condominioIdUsuario);

        const [
          torresResult,
          setoresResult,
          unidadesResult,
          moradoresResult,
        ] = await Promise.all([
          supabase
            .from("torres")
            .select("id, nome")
            .eq("condominio_id", condominioIdUsuario)
            .eq("ativo", true)
            .order("nome"),

          supabase
            .from("setores")
            .select("id, nome")
            .eq("condominio_id", condominioIdUsuario)
            .eq("ativo", true)
            .order("nome"),

          supabase
            .from("unidades")
            .select("id, nome, numero")
            .eq("condominio_id", condominioIdUsuario)
            .eq("ativo", true)
            .order("nome"),

          supabase
            .from("profiles")
            .select("nome, unidade_id")
            .eq("condominio_id", condominioIdUsuario)
            .eq("role", "morador")
            .not("unidade_id", "is", null)
            .order("nome"),
        ]);

        if (torresResult.error) throw torresResult.error;
        if (setoresResult.error) throw setoresResult.error;
        if (unidadesResult.error) throw unidadesResult.error;
        if (moradoresResult.error) throw moradoresResult.error;

        setTorres(torresResult.data || []);
        setSetores(setoresResult.data || []);
        setUnidades(unidadesResult.data || []);

        setMoradores(
          (moradoresResult.data || []).filter(
            (morador): morador is Morador =>
              typeof morador.nome === "string" &&
              typeof morador.unidade_id === "number"
          )
        );
      } catch (error) {
        console.error("Erro ao carregar destinatários:", error);
        alert("Não foi possível carregar os destinatários.");
      } finally {
        setCarregandoCatalogos(false);
      }
    }

    carregarCatalogos();
  }, [router]);

  const pesquisaNormalizada = pesquisa.trim().toLocaleLowerCase("pt-BR");

  const unidadesFiltradas = useMemo(() => {
    if (!pesquisaNormalizada) return unidades;

    return unidades.filter((unidade) => {
      const nomes = moradores
        .filter((morador) => morador.unidade_id === unidade.id)
        .map((morador) => morador.nome)
        .join(" ");

      const identificacao = [
        unidade.nome || "",
        unidade.numero || "",
        `unidade ${unidade.nome || unidade.numero || ""}`,
        nomes,
      ]
        .join(" ")
        .toLocaleLowerCase("pt-BR");

      return identificacao.includes(pesquisaNormalizada);
    });
  }, [unidades, moradores, pesquisaNormalizada]);

  const torresFiltradas = useMemo(() => {
    if (!pesquisaNormalizada) return torres;

    return torres.filter((torre) =>
      torre.nome.toLocaleLowerCase("pt-BR").includes(pesquisaNormalizada)
    );
  }, [torres, pesquisaNormalizada]);

  const setoresFiltrados = useMemo(() => {
    if (!pesquisaNormalizada) return setores;

    return setores.filter((setor) =>
      setor.nome.toLocaleLowerCase("pt-BR").includes(pesquisaNormalizada)
    );
  }, [setores, pesquisaNormalizada]);

  function obterMoradoresDaUnidade(unidadeId: number) {
    return moradores
      .filter((morador) => morador.unidade_id === unidadeId)
      .map((morador) => morador.nome);
  }

  function alternarSelecao(
    id: number,
    lista: number[],
    atualizar: (ids: number[]) => void
  ) {
    atualizar(
      lista.includes(id)
        ? lista.filter((item) => item !== id)
        : [...lista, id]
    );
  }

  async function handleSubmit(prioridadeEscolhida: Prioridade) {
    if (carregando) return;

    if (!titulo.trim()) {
      alert("Informe o título do aviso.");
      return;
    }

    if (!corpo.trim()) {
      alert("Informe a mensagem do aviso.");
      return;
    }

    if (!condominioId) {
      alert(
        "Não foi possível identificar o condomínio. Atualize a página e tente novamente."
      );
      return;
    }

    if (
      distribuicao === "selecionados" &&
      torreIds.length === 0 &&
      setorIds.length === 0 &&
      unidadeIds.length === 0
    ) {
      alert("Selecione pelo menos uma torre, setor ou unidade.");
      return;
    }

    setCarregando(true);

    let arquivoUrl: string | null = null;
    let caminhoArquivo: string | null = null;

    try {
      if (arquivo) {
        const extensao =
          arquivo.name.split(".").pop()?.toLowerCase() || "arquivo";

        caminhoArquivo = `${condominioId}/avisos/${Date.now()}-${crypto.randomUUID()}.${extensao}`;

        const { error: uploadError } = await supabase.storage
          .from("documentos")
          .upload(caminhoArquivo, arquivo);

        if (uploadError) throw uploadError;

        arquivoUrl = caminhoArquivo;
      }

      const response = await fetch("/api/avisos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          titulo: titulo.trim(),
          corpo: corpo.trim(),
          arquivo_url: arquivoUrl,
          prioridade: prioridadeEscolhida,
          distribuicao: {
            tipo: distribuicao,
            torre_ids: torreIds,
            setor_ids: setorIds,
            unidade_ids: unidadeIds,
          },
        }),
      });

      const resultado = await response.json();

      if (!response.ok) {
        throw new Error(resultado.error || "Erro ao publicar o aviso.");
      }

      const quantidade = resultado.notificacoes_criadas ?? 0;

      alert(
        quantidade > 0
          ? `Aviso publicado como ${prioridadeEscolhida === "urgente" ? "URGENTE" : "NORMAL"}! ${quantidade} notificação(ões) criada(s).`
          : `Aviso publicado como ${prioridadeEscolhida === "urgente" ? "URGENTE" : "NORMAL"}!`
      );

      router.push("/avisos");
      router.refresh();
    } catch (error) {
      console.error("Erro ao publicar aviso:", error);

      if (caminhoArquivo) {
        const { error: removeError } = await supabase.storage
          .from("documentos")
          .remove([caminhoArquivo]);

        if (removeError) {
          console.error("Erro ao remover anexo após falha:", removeError);
        }
      }

      alert(
        error instanceof Error
          ? error.message
          : "Não foi possível publicar o aviso."
      );
    } finally {
      setCarregando(false);
    }
  }

  const totalSelecionados =
    torreIds.length + setorIds.length + unidadeIds.length;

  return (
    <div className="flex-1 w-full min-h-screen bg-slate-900 pb-28">
      <div className="w-full max-w-4xl mx-auto flex flex-col gap-3 px-3 pt-2 pb-4 md:px-6 md:pt-3">
        <Header />

        {/* Cabeçalho compacto */}
        <div className="flex items-center justify-between gap-3 bg-slate-800 px-4 py-3 rounded-xl border border-slate-700 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <Megaphone className="w-6 h-6 text-blue-500 shrink-0" />
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-white">
                Novo Aviso
              </h1>
              <p className="text-xs text-slate-400">
                Publicação no mural do condomínio
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/avisos")}
            disabled={carregando}
            className="shrink-0 bg-transparent border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white h-9 px-3"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Voltar
          </Button>
        </div>

        <form
          id="form-novo-aviso"
          onSubmit={(event) => event.preventDefault()}
          className="flex flex-col gap-4"
        >
          {/* Título, mensagem e anexo */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Megaphone className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-bold text-white">
                Aviso/Comunicado
              </h2>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-2">
                  Título do Aviso/Comunicado *
                </label>

                <Input
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Digite o título do aviso ou comunicado"
                  required
                  maxLength={200}
                  className="h-11 bg-slate-900 border-slate-600 text-white placeholder:text-slate-500 focus-visible:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-2">
                  Mensagem do Aviso *
                </label>

                <textarea
                  value={corpo}
                  onChange={(e) => setCorpo(e.target.value)}
                  placeholder="Escreva aqui os detalhes do aviso ou comunicado..."
                  required
                  maxLength={20000}
                  rows={5}
                  className="w-full min-h-[130px] resize-y rounded-md border border-slate-600 bg-slate-900 px-3 py-3 text-sm text-white placeholder:text-slate-500 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-800"
                />

                <p className="text-xs text-slate-500 text-right mt-1">
                  {corpo.length.toLocaleString("pt-BR")} / 20.000 caracteres
                </p>
              </div>

              {/* Anexo */}
              <div className="border-t border-slate-700 pt-3">
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  Anexo (opcional)
                </label>

                <div className="flex flex-col gap-2">
                  <label className="flex items-center justify-center gap-2 border border-dashed border-slate-600 rounded-lg px-4 py-3 cursor-pointer hover:bg-slate-700/50 transition-colors text-slate-300">
                    <Paperclip className="w-5 h-5 text-blue-400" />
                    <span className="text-sm">
                      Selecionar arquivo
                    </span>
                    <input
                      type="file"
                      className="hidden"
                      onChange={(e) =>
                        setArquivo(e.target.files?.[0] || null)
                      }
                    />
                  </label>

                  {arquivo && (
                    <div className="flex items-center justify-between bg-slate-900 border border-slate-700 rounded-lg p-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <Paperclip className="w-4 h-4 text-blue-400 shrink-0" />
                        <span className="text-sm text-slate-300 truncate">
                          {arquivo.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setArquivo(null)}
                        className="text-slate-400 hover:text-red-400 p-1"
                        aria-label="Remover anexo"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Distribuição */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <Bell className="w-5 h-5 text-blue-400" />
              <h2 className="text-lg font-bold text-white">
                Envio de notificações
              </h2>
            </div>

            <p className="text-sm text-slate-400 mb-4">
              Escolha quem receberá uma notificação sobre este aviso.
            </p>

            <div className="flex flex-col gap-2">
              <label
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                  distribuicao === "todos"
                    ? "border-blue-500 bg-blue-900/20"
                    : "border-slate-700 bg-slate-900/50 hover:bg-slate-700/50"
                }`}
              >
                <input
                  type="radio"
                  name="distribuicao"
                  checked={distribuicao === "todos"}
                  onChange={() => setDistribuicao("todos")}
                  className="mt-1 accent-blue-500"
                />
                <Users className="w-5 h-5 text-blue-400 shrink-0" />
                <div>
                  <span className="font-semibold text-white block">
                    Todos os moradores
                  </span>
                  <span className="text-sm text-slate-400">
                    Envia para todos, inclusive moradores sem unidade cadastrada.
                  </span>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                  distribuicao === "selecionados"
                    ? "border-blue-500 bg-blue-900/20"
                    : "border-slate-700 bg-slate-900/50 hover:bg-slate-700/50"
                }`}
              >
                <input
                  type="radio"
                  name="distribuicao"
                  checked={distribuicao === "selecionados"}
                  onChange={() => setDistribuicao("selecionados")}
                  className="mt-1 accent-blue-500"
                />
                <Building2 className="w-5 h-5 text-blue-400 shrink-0" />
                <div>
                  <span className="font-semibold text-white block">
                    Selecionar destinatários
                  </span>
                  <span className="text-sm text-slate-400">
                    Escolha torres, setores e/ou unidades. As seleções podem ser combinadas.
                  </span>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                  distribuicao === "nenhum"
                    ? "border-blue-500 bg-blue-900/20"
                    : "border-slate-700 bg-slate-900/50 hover:bg-slate-700/50"
                }`}
              >
                <input
                  type="radio"
                  name="distribuicao"
                  checked={distribuicao === "nenhum"}
                  onChange={() => setDistribuicao("nenhum")}
                  className="mt-1 accent-blue-500"
                />
                <BellOff className="w-5 h-5 text-slate-400 shrink-0" />
                <div>
                  <span className="font-semibold text-white block">
                    Não enviar notificações
                  </span>
                  <span className="text-sm text-slate-400">
                    Publica somente no mural, sem criar notificações individuais.
                  </span>
                </div>
              </label>
            </div>

            {distribuicao === "selecionados" && (
              <div className="mt-5 flex flex-col gap-5 border-t border-slate-700 pt-4">
                {carregandoCatalogos ? (
                  <p className="text-slate-400 text-sm">
                    Carregando torres, setores, unidades e moradores...
                  </p>
                ) : (
                  <>
                    <div className="bg-slate-900 border border-slate-700 rounded-xl p-4">
                      <label className="block text-sm font-semibold text-slate-200 mb-2">
                        Pesquisar destinatário
                      </label>

                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                        <Input
                          value={pesquisa}
                          onChange={(e) => setPesquisa(e.target.value)}
                          placeholder="Nome do morador, unidade, torre ou setor..."
                          className="pl-10 pr-10 bg-slate-800 border-slate-600 text-white placeholder:text-slate-500 focus-visible:ring-blue-500"
                        />

                        {pesquisa && (
                          <button
                            type="button"
                            onClick={() => setPesquisa("")}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                            aria-label="Limpar pesquisa"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 mt-2">
                        Pesquise pelo nome do morador ou pela identificação da unidade.
                        As seleções anteriores são mantidas.
                      </p>
                    </div>

                    {(torresFiltradas.length > 0 ||
                      setoresFiltrados.length > 0 ||
                      unidadesFiltradas.length > 0) && (
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <span className="text-sm text-slate-300">
                          {pesquisa
                            ? "Resultados da pesquisa"
                            : "Destinatários disponíveis"}
                        </span>

                        <span className="text-xs text-blue-300 bg-blue-900/30 border border-blue-800 rounded-full px-3 py-1">
                          {totalSelecionados} seleção(ões) realizada(s)
                        </span>
                      </div>
                    )}

                    {torresFiltradas.length > 0 && (
                      <div>
                        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                          <Building2 className="w-4 h-4 text-blue-400" />
                          Torres
                          <span className="text-xs text-slate-500 font-normal">
                            ({torresFiltradas.length})
                          </span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {torresFiltradas.map((torre) => (
                            <label
                              key={torre.id}
                              className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                torreIds.includes(torre.id)
                                  ? "bg-blue-900/20 border-blue-500"
                                  : "bg-slate-900 border-slate-700 hover:border-blue-500"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={torreIds.includes(torre.id)}
                                onChange={() =>
                                  alternarSelecao(
                                    torre.id,
                                    torreIds,
                                    setTorreIds
                                  )
                                }
                                className="accent-blue-500"
                              />
                              <span className="text-sm text-slate-200">
                                {torre.nome}
                              </span>
                              {torreIds.includes(torre.id) && (
                                <CheckCircle2 className="w-4 h-4 text-blue-400 ml-auto" />
                              )}
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    {setoresFiltrados.length > 0 && (
                      <div>
                        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                          <Layers className="w-4 h-4 text-blue-400" />
                          Setores
                          <span className="text-xs text-slate-500 font-normal">
                            ({setoresFiltrados.length})
                          </span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {setoresFiltrados.map((setor) => (
                            <label
                              key={setor.id}
                              className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                setorIds.includes(setor.id)
                                  ? "bg-blue-900/20 border-blue-500"
                                  : "bg-slate-900 border-slate-700 hover:border-blue-500"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={setorIds.includes(setor.id)}
                                onChange={() =>
                                  alternarSelecao(
                                    setor.id,
                                    setorIds,
                                    setSetorIds
                                  )
                                }
                                className="accent-blue-500"
                              />
                              <span className="text-sm text-slate-200">
                                {setor.nome}
                              </span>
                              {setorIds.includes(setor.id) && (
                                <CheckCircle2 className="w-4 h-4 text-blue-400 ml-auto" />
                              )}
                            </label>
                          ))}
                        </div>
                      </div>
                    )}

                    {unidadesFiltradas.length > 0 && (
                      <div>
                        <h3 className="text-sm font-bold text-white flex items-center gap-2 mb-3">
                          <Home className="w-4 h-4 text-blue-400" />
                          Unidades
                          <span className="text-xs text-slate-500 font-normal">
                            ({unidadesFiltradas.length})
                          </span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {unidadesFiltradas.map((unidade) => {
                            const nomes = obterMoradoresDaUnidade(unidade.id);
                            const identificacao =
                              unidade.nome ||
                              unidade.numero ||
                              String(unidade.id);

                            return (
                              <label
                                key={unidade.id}
                                className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                  unidadeIds.includes(unidade.id)
                                    ? "bg-blue-900/20 border-blue-500"
                                    : "bg-slate-900 border-slate-700 hover:border-blue-500"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={unidadeIds.includes(unidade.id)}
                                  onChange={() =>
                                    alternarSelecao(
                                      unidade.id,
                                      unidadeIds,
                                      setUnidadeIds
                                    )
                                  }
                                  className="accent-blue-500 mt-1"
                                />

                                <div className="min-w-0 flex-1">
                                  <span className="block text-sm font-semibold text-slate-200">
                                    Unidade {identificacao}
                                  </span>

                                  {nomes.length > 0 ? (
                                    <span className="block text-xs text-slate-400 mt-1 leading-relaxed">
                                      {nomes.join(", ")}
                                    </span>
                                  ) : (
                                    <span className="block text-xs text-slate-500 mt-1 italic">
                                      Nenhum morador vinculado
                                    </span>
                                  )}
                                </div>

                                {unidadeIds.includes(unidade.id) && (
                                  <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0 mt-1" />
                                )}
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {torresFiltradas.length === 0 &&
                      setoresFiltrados.length === 0 &&
                      unidadesFiltradas.length === 0 && (
                        <div className="text-center bg-slate-900 border border-slate-700 rounded-lg p-8">
                          <Search className="w-8 h-8 text-slate-500 mx-auto mb-3" />
                          <p className="text-slate-300 font-medium">
                            Nenhum destinatário encontrado.
                          </p>
                          <p className="text-sm text-slate-500 mt-1">
                            Tente outro nome ou identificação.
                          </p>
                        </div>
                      )}

                    {totalSelecionados > 0 && (
                      <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-4">
                        <div className="flex items-center gap-2 mb-3">
                          <CheckCircle2 className="w-5 h-5 text-blue-400" />
                          <span className="font-semibold text-white text-sm">
                            Seleções realizadas
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-2 text-xs">
                          {torreIds.length > 0 && (
                            <span className="bg-slate-800 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-full">
                              {torreIds.length} torre(s)
                            </span>
                          )}
                          {setorIds.length > 0 && (
                            <span className="bg-slate-800 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-full">
                              {setorIds.length} setor(es)
                            </span>
                          )}
                          {unidadeIds.length > 0 && (
                            <span className="bg-slate-800 border border-slate-700 text-slate-200 px-3 py-1.5 rounded-full">
                              {unidadeIds.length} unidade(s)
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </form>
      </div>

      {/* Rodapé fixo com publicação direta por prioridade */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-700 bg-slate-950/95 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-3 py-3 md:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="min-w-0 hidden sm:block">
              <p className="text-sm font-semibold text-white truncate">
                {distribuicao === "todos"
                  ? "Todos os moradores"
                  : distribuicao === "nenhum"
                    ? "Sem notificações"
                    : `${totalSelecionados} seleção(ões) de destinatários`}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {distribuicao === "selecionados"
                  ? `${torreIds.length} torre(s) · ${setorIds.length} setor(es) · ${unidadeIds.length} unidade(s)`
                  : distribuicao === "todos"
                    ? "O aviso será enviado a todos os moradores."
                    : "O aviso será publicado somente no mural."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 w-full sm:w-auto sm:min-w-[360px]">
              <Button
                type="button"
                onClick={() => handleSubmit("normal")}
                disabled={carregando || carregandoCatalogos || !condominioId}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white"
              >
                <Send className="w-4 h-4 mr-2" />
                {carregando ? "Aguarde..." : "Publicar Normal"}
              </Button>

              <Button
                type="button"
                onClick={() => handleSubmit("urgente")}
                disabled={carregando || carregandoCatalogos || !condominioId}
                className="w-full bg-red-700 hover:bg-red-600 text-white"
              >
                <AlertTriangle className="w-4 h-4 mr-2" />
                {carregando ? "Aguarde..." : "Publicar Urgente"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}