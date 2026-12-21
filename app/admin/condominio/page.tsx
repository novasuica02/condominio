"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Save, Building2, Layers, Map, Plus, Pencil, Power,
  Loader2, RefreshCw, X, Home, Users, Search, UserRound,
  ShieldCheck, Crown, Phone, Mail, MapPin, CheckCircle2,
} from "lucide-react";

type Aba = "dados" | "torres" | "setores" | "andares" | "unidades" | "moradores";

type Torre = {
  id: number; nome: string; descricao: string | null;
  ativo: boolean; condominio_id: number;
};

type Setor = {
  id: number; nome: string; descricao: string | null;
  ativo: boolean; condominio_id: number;
};

type Andar = {
  id: number; torre_id: number; numero: number; nome: string;
  ativo: boolean; condominio_id: number;
};

type Unidade = {
  id: number;
  nome: string;
  numero: string | null;
  tipo_unidade: string | null;
  torre_id: number | null;
  setor_id: number | null;
  andar_id: number | null;
  situacao_construcao: string | null;
  rua: string | null;
  alugada: boolean;
  associada: boolean;
  ativo: boolean;
  condominio_id: number;
};

type Morador = {
  id: string;
  nome: string | null;
  unidade: string | null;
  unidade_id: number | null;
  role: string;
  telefone: string | null;
  whatsapp: string | null;
  email: string | null;
  telefone_recados: string | null;
  nome_para_recados: string | null;
  link_google_maps: string | null;
  ponto_referencia: string | null;
  responsavel_unidade: boolean;
};

const inputClass =
  "bg-slate-700 border-slate-600 text-white placeholder:text-slate-400";

const abas: { id: Aba; titulo: string; icone: React.ReactNode }[] = [
  { id: "dados", titulo: "Dados", icone: <Building2 size={17} /> },
  { id: "torres", titulo: "Torres", icone: <Building2 size={17} /> },
  { id: "setores", titulo: "Setores", icone: <Map size={17} /> },
  { id: "andares", titulo: "Andares", icone: <Layers size={17} /> },
  { id: "unidades", titulo: "Unidades", icone: <Home size={17} /> },
  { id: "moradores", titulo: "Moradores", icone: <Users size={17} /> },
];

const campoClass =
  "w-full rounded-md border border-slate-600 bg-slate-700 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-blue-500";

const vazioMorador = {
  nome: "",
  unidade_id: "",
  telefone: "",
  whatsapp: "",
  email: "",
  telefone_recados: "",
  nome_para_recados: "",
  link_google_maps: "",
  ponto_referencia: "",
  responsavel_unidade: false,
};

const vazioUnidade = {
  nome: "",
  tipo_unidade: "casa",
  setor_id: "",
  torre_id: "",
  andar_id: "",
  situacao_construcao: "com_construcao",
  rua: "",
  alugada: false,
  associada: false,
};

export default function CadastroCondominioPage() {
  const router = useRouter();
  const [supabase] = useState(() => createClient());

  const [loading, setLoading] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [aba, setAba] = useState<Aba>("dados");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  const [condominioId, setCondominioId] = useState<number | null>(null);
  const [configId, setConfigId] = useState<number | null>(null);

  const [nome, setNome] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [endereco, setEndereco] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [sindicoNome, setSindicoNome] = useState("");
  const [sindicoTelefone, setSindicoTelefone] = useState("");

  const [torres, setTorres] = useState<Torre[]>([]);
  const [setores, setSetores] = useState<Setor[]>([]);
  const [andares, setAndares] = useState<Andar[]>([]);
  const [unidades, setUnidades] = useState<Unidade[]>([]);
  const [moradores, setMoradores] = useState<Morador[]>([]);

  const [editandoTorre, setEditandoTorre] = useState<number | null>(null);
  const [nomeTorre, setNomeTorre] = useState("");
  const [descricaoTorre, setDescricaoTorre] = useState("");

  const [editandoSetor, setEditandoSetor] = useState<number | null>(null);
  const [nomeSetor, setNomeSetor] = useState("");
  const [descricaoSetor, setDescricaoSetor] = useState("");

  const [editandoAndar, setEditandoAndar] = useState<number | null>(null);
  const [torreAndar, setTorreAndar] = useState("");
  const [numeroAndar, setNumeroAndar] = useState("");
  const [nomeAndar, setNomeAndar] = useState("");

  const [editandoUnidade, setEditandoUnidade] = useState<number | null>(null);
  const [unidadeModalAberto, setUnidadeModalAberto] = useState(false);
  const [formUnidade, setFormUnidade] = useState(vazioUnidade);
  const [buscaUnidade, setBuscaUnidade] = useState("");
  const [filtroTipoUnidade, setFiltroTipoUnidade] = useState("todas");
  const [filtroAssociacaoUnidade, setFiltroAssociacaoUnidade] = useState("todas");

  const [moradorEditando, setMoradorEditando] = useState<Morador | null>(null);
  const formularioMoradorRef = useRef<HTMLFormElement>(null);
  const [formMorador, setFormMorador] = useState(vazioMorador);
  const [buscaMorador, setBuscaMorador] = useState("");

  const [salvandoEstrutura, setSalvandoEstrutura] = useState(false);

  const limparMensagens = () => {
    setMensagem("");
    setErro("");
  };

  const carregarEstrutura = useCallback(async (id: number) => {
    const [torresResult, setoresResult, andaresResult, unidadesResult, moradoresResult] =
      await Promise.all([
        supabase.from("torres")
          .select("id, nome, descricao, ativo, condominio_id")
          .eq("condominio_id", id).order("nome"),

        supabase.from("setores")
          .select("id, nome, descricao, ativo, condominio_id")
          .eq("condominio_id", id).order("nome"),

        supabase.from("andares")
          .select("id, torre_id, numero, nome, ativo, condominio_id")
          .eq("condominio_id", id).order("torre_id").order("numero"),

        supabase.from("unidades")
          .select("id, nome, numero, tipo_unidade, torre_id, setor_id, andar_id, situacao_construcao, rua, alugada, associada, ativo, condominio_id")
          .eq("condominio_id", id).order("nome"),

        supabase.from("profiles")
          .select("id, nome, unidade, unidade_id, role, telefone, whatsapp, email, telefone_recados, nome_para_recados, link_google_maps, ponto_referencia, responsavel_unidade")
          .eq("condominio_id", id)
          .in("role", ["morador", "sindico", "subsindico"])
          .order("nome"),
      ]);

    const falha =
      torresResult.error || setoresResult.error || andaresResult.error ||
      unidadesResult.error || moradoresResult.error;

    if (falha) {
      throw new Error(
        torresResult.error?.message ||
        setoresResult.error?.message ||
        andaresResult.error?.message ||
        unidadesResult.error?.message ||
        moradoresResult.error?.message ||
        "Erro ao carregar os cadastros."
      );
    }

    setTorres(torresResult.data ?? []);
    setSetores(setoresResult.data ?? []);
    setAndares(andaresResult.data ?? []);
    setUnidades(unidadesResult.data ?? []);
    setMoradores((moradoresResult.data ?? []) as Morador[]);
  }, [supabase]);

  const carregar = useCallback(async () => {
    setLoading(true);
    limparMensagens();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      router.replace("/auth/login");
      return;
    }

    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role, condominio_id")
      .eq("id", user.id)
      .single();

    if (profileError || !profile || profile.role !== "sindico") {
      router.replace("/protected");
      return;
    }

    setCondominioId(profile.condominio_id);

    const { data, error } = await supabase
      .from("condominio_config")
      .select("*")
      .eq("condominio_id", profile.condominio_id)
      .maybeSingle();

    if (error) {
      setErro("Erro ao carregar configurações: " + error.message);
    }

    if (data) {
      setConfigId(data.id);
      setNome(data.nome || "");
      setLogoUrl(data.logo_url || "");
      setEndereco(data.endereco || "");
      setCnpj(data.cnpj || "");
      setSindicoNome(data.sindico_nome || "");
      setSindicoTelefone(data.sindico_telefone || "");
    }

    try {
      await carregarEstrutura(profile.condominio_id);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar os cadastros.");
    }

    setLoading(false);
  }, [carregarEstrutura, router, supabase]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  useEffect(() => {
    if (moradorEditando) {
      formularioMoradorRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [moradorEditando]);

  const handleSalvarDados = async (e: FormEvent) => {
    e.preventDefault();
    if (!condominioId) return;

    setSalvando(true);
    limparMensagens();

    const dados = {
      nome: nome.trim(),
      logo_url: logoUrl.trim(),
      endereco: endereco.trim(),
      cnpj: cnpj.trim(),
      sindico_nome: sindicoNome.trim(),
      sindico_telefone: sindicoTelefone.trim(),
      condominio_id: condominioId,
    };

    let error;

    if (configId) {
      const result = await supabase.from("condominio_config")
        .update(dados).eq("id", configId).eq("condominio_id", condominioId);
      error = result.error;
    } else {
      const result = await supabase.from("condominio_config")
        .insert(dados).select("id").single();
      error = result.error;
      if (result.data) setConfigId(result.data.id);
    }

    setSalvando(false);

    if (error) setErro("Erro ao salvar: " + error.message);
    else setMensagem("Dados do condomínio salvos com sucesso!");
  };

  const salvarTorre = async (e: FormEvent) => {
    e.preventDefault();
    if (!condominioId || !nomeTorre.trim()) return;

    setSalvandoEstrutura(true);
    limparMensagens();

    const dados = {
      nome: nomeTorre.trim(),
      descricao: descricaoTorre.trim() || null,
      condominio_id: condominioId,
    };

    const result = editandoTorre
      ? await supabase.from("torres").update(dados)
          .eq("id", editandoTorre).eq("condominio_id", condominioId)
      : await supabase.from("torres").insert(dados);

    setSalvandoEstrutura(false);

    if (result.error) {
      setErro(result.error.code === "23505"
        ? "Já existe uma torre com esse nome."
        : "Erro ao salvar torre: " + result.error.message);
      return;
    }

    setMensagem("Torre salva com sucesso!");
    setEditandoTorre(null);
    setNomeTorre("");
    setDescricaoTorre("");
    await carregarEstrutura(condominioId);
  };

  const salvarSetor = async (e: FormEvent) => {
    e.preventDefault();
    if (!condominioId || !nomeSetor.trim()) return;

    setSalvandoEstrutura(true);
    limparMensagens();

    const dados = {
      nome: nomeSetor.trim(),
      descricao: descricaoSetor.trim() || null,
      condominio_id: condominioId,
    };

    const result = editandoSetor
      ? await supabase.from("setores").update(dados)
          .eq("id", editandoSetor).eq("condominio_id", condominioId)
      : await supabase.from("setores").insert(dados);

    setSalvandoEstrutura(false);

    if (result.error) {
      setErro(result.error.code === "23505"
        ? "Já existe um setor com esse nome."
        : "Erro ao salvar setor: " + result.error.message);
      return;
    }

    setMensagem("Setor salvo com sucesso!");
    setEditandoSetor(null);
    setNomeSetor("");
    setDescricaoSetor("");
    await carregarEstrutura(condominioId);
  };

  const salvarAndar = async (e: FormEvent) => {
    e.preventDefault();

    if (!condominioId || !torreAndar || !numeroAndar.trim() || !nomeAndar.trim()) return;

    const numero = Number(numeroAndar);
    if (!Number.isInteger(numero)) {
      setErro("O número do andar deve ser um número inteiro.");
      return;
    }

    setSalvandoEstrutura(true);
    limparMensagens();

    const dados = {
      torre_id: Number(torreAndar),
      numero,
      nome: nomeAndar.trim(),
      condominio_id: condominioId,
    };

    const result = editandoAndar
      ? await supabase.from("andares").update(dados)
          .eq("id", editandoAndar).eq("condominio_id", condominioId)
      : await supabase.from("andares").insert(dados);

    setSalvandoEstrutura(false);

    if (result.error) {
      setErro(result.error.code === "23505"
        ? "Esse número já está cadastrado para a torre selecionada."
        : "Erro ao salvar andar: " + result.error.message);
      return;
    }

    setMensagem("Andar salvo com sucesso!");
    setEditandoAndar(null);
    setTorreAndar("");
    setNumeroAndar("");
    setNomeAndar("");
    await carregarEstrutura(condominioId);
  };

  const alterarAtivo = async (
    tabela: "torres" | "setores" | "andares" | "unidades",
    id: number,
    ativo: boolean
  ) => {
    if (!condominioId) return;

    const acao = ativo ? "inativar" : "reativar";
    if (!confirm(`Deseja realmente ${acao} este cadastro?`)) return;

    limparMensagens();

    const { error } = await supabase.from(tabela)
      .update({ ativo: !ativo, updated_at: new Date().toISOString() })
      .eq("id", id).eq("condominio_id", condominioId);

    if (error) {
      setErro("Erro ao atualizar cadastro: " + error.message);
      return;
    }

    setMensagem("Cadastro atualizado com sucesso!");
    await carregarEstrutura(condominioId);
  };

  const salvarUnidade = async (e: FormEvent) => {
    e.preventDefault();
    if (!condominioId || !formUnidade.nome.trim()) return;

    if (formUnidade.andar_id && !formUnidade.torre_id) {
      setErro("Para selecionar um andar, primeiro selecione a torre.");
      return;
    }

    setSalvandoEstrutura(true);
    limparMensagens();

    const dados = {
      nome: formUnidade.nome.trim(),
      numero: formUnidade.nome.trim(),
      tipo_unidade: formUnidade.tipo_unidade,
      setor_id: formUnidade.setor_id ? Number(formUnidade.setor_id) : null,
      torre_id: formUnidade.torre_id ? Number(formUnidade.torre_id) : null,
      andar_id: formUnidade.andar_id ? Number(formUnidade.andar_id) : null,
      situacao_construcao: formUnidade.situacao_construcao,
      rua: formUnidade.rua.trim() || null,
      alugada: formUnidade.alugada,
      associada: formUnidade.associada,
      condominio_id: condominioId,
    };

    const result = editandoUnidade
      ? await supabase.from("unidades").update(dados)
          .eq("id", editandoUnidade).eq("condominio_id", condominioId)
      : await supabase.from("unidades").insert(dados);

    setSalvandoEstrutura(false);

    if (result.error) {
      setErro(result.error.code === "23505"
        ? "Já existe uma unidade com esse nome neste condomínio."
        : "Erro ao salvar unidade: " + result.error.message);
      return;
    }

    setMensagem("Unidade salva com sucesso!");
    setEditandoUnidade(null);
    setUnidadeModalAberto(false);
    setFormUnidade(vazioUnidade);
    await carregarEstrutura(condominioId);
  };

  const editarUnidade = (u: Unidade) => {
    setEditandoUnidade(u.id);
    setUnidadeModalAberto(true);
    setFormUnidade({
      nome: u.nome,
      tipo_unidade: u.tipo_unidade || "casa",
      setor_id: u.setor_id ? String(u.setor_id) : "",
      torre_id: u.torre_id ? String(u.torre_id) : "",
      andar_id: u.andar_id ? String(u.andar_id) : "",
      situacao_construcao: u.situacao_construcao || "com_construcao",
      rua: u.rua || "",
      alugada: u.alugada,
      associada: u.associada ?? false,
    });
    limparMensagens();
  };

  const abrirEdicaoMorador = (m: Morador) => {
    setMoradorEditando(m);
    setFormMorador({
      nome: m.nome || "",
      unidade_id: m.unidade_id ? String(m.unidade_id) : "",
      telefone: m.telefone || "",
      whatsapp: m.whatsapp || "",
      email: m.email || "",
      telefone_recados: m.telefone_recados || "",
      nome_para_recados: m.nome_para_recados || "",
      link_google_maps: m.link_google_maps || "",
      ponto_referencia: m.ponto_referencia || "",
      responsavel_unidade: m.responsavel_unidade || false,
    });
    limparMensagens();
  };

  const salvarMorador = async (e: FormEvent) => {
    e.preventDefault();
    if (!moradorEditando) return;

    setSalvandoEstrutura(true);
    limparMensagens();

    const { error } = await supabase.rpc("atualizar_dados_morador", {
      p_morador_id: moradorEditando.id,
      p_nome: formMorador.nome,
      p_unidade_id: formMorador.unidade_id ? Number(formMorador.unidade_id) : null,
      p_telefone: formMorador.telefone,
      p_whatsapp: formMorador.whatsapp,
      p_email: formMorador.email,
      p_telefone_recados: formMorador.telefone_recados,
      p_nome_para_recados: formMorador.nome_para_recados,
      p_link_google_maps: formMorador.link_google_maps,
      p_ponto_referencia: formMorador.ponto_referencia,
      p_responsavel_unidade: formMorador.responsavel_unidade,
    });

    setSalvandoEstrutura(false);

    if (error) {
      setErro("Erro ao salvar morador: " + error.message);
      return;
    }

    setMoradorEditando(null);
    setMensagem("Dados do morador atualizados com sucesso!");
    if (condominioId) await carregarEstrutura(condominioId);
  };

  const alterarCargo = async (morador: Morador, novoCargo: "morador" | "subsindico") => {
    const descricao = novoCargo === "subsindico" ? "promover a subsíndico" : "retirar o cargo de subsíndico";
    if (!confirm(`Deseja ${descricao} ${morador.nome || "este usuário"}?`)) return;

    limparMensagens();

    const { error } = await supabase.rpc("alterar_cargo_morador", {
      p_morador_id: morador.id,
      p_novo_cargo: novoCargo,
    });

    if (error) {
      setErro("Erro ao alterar cargo: " + error.message);
      return;
    }

    setMensagem("Cargo atualizado com sucesso!");
    if (condominioId) await carregarEstrutura(condominioId);
  };

  const transferirSindico = async (morador: Morador) => {
    if (!confirm(
      `Confirma transferir a sindicância para ${morador.nome || "este usuário"}? Você passará a ser morador.`
    )) return;

    limparMensagens();

    const { error } = await supabase.rpc("transferir_sindico", {
      p_novo_sindico_id: morador.id,
    });

    if (error) {
      setErro("Erro ao transferir sindicância: " + error.message);
      return;
    }

    setMensagem("Transferência realizada. A página será atualizada.");
    await supabase.auth.signOut();
    router.replace("/auth/login");
  };

  const cancelarEdicao = () => {
    setEditandoTorre(null);
    setNomeTorre("");
    setDescricaoTorre("");
    setEditandoSetor(null);
    setNomeSetor("");
    setDescricaoSetor("");
    setEditandoAndar(null);
    setTorreAndar("");
    setNumeroAndar("");
    setNomeAndar("");
    setEditandoUnidade(null);
    setUnidadeModalAberto(false);
    setFormUnidade(vazioUnidade);
    limparMensagens();
  };

  const nomeDaTorre = (id: number) =>
    torres.find((t) => t.id === id)?.nome || "Torre não encontrada";

  const nomeDoSetor = (id: number | null) =>
    setores.find((s) => s.id === id)?.nome || "Sem setor";

  const nomeDoAndar = (id: number | null) =>
    andares.find((a) => a.id === id)?.nome || "";

  const unidadesFiltradas = useMemo(() => {
    const termo = buscaUnidade.toLowerCase().trim();
    return unidades.filter((u) => {
      const correspondeBusca =
        !termo ||
        u.nome.toLowerCase().includes(termo) ||
        (u.rua || "").toLowerCase().includes(termo);
      const correspondeTipo =
        filtroTipoUnidade === "todas" || u.tipo_unidade === filtroTipoUnidade;
      const correspondeAssociacao =
        filtroAssociacaoUnidade === "todas" ||
        String(u.associada) === filtroAssociacaoUnidade;
      return correspondeBusca && correspondeTipo && correspondeAssociacao;
    });
  }, [unidades, buscaUnidade, filtroTipoUnidade, filtroAssociacaoUnidade]);

  const moradoresFiltrados = useMemo(() => {
    const termo = buscaMorador.toLowerCase().trim();
    return moradores.filter((m) =>
      !termo ||
      (m.nome || "").toLowerCase().includes(termo) ||
      (m.unidade || "").toLowerCase().includes(termo) ||
      (m.email || "").toLowerCase().includes(termo)
    );
  }, [moradores, buscaMorador]);

  const unidadeSelecionada = (id: number | null) =>
    unidades.find((u) => u.id === id)?.nome || "Sem unidade vinculada";

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-400">
        <Loader2 className="animate-spin mr-2" />
        Carregando condomínio...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="w-full flex justify-center px-4 pt-3 md:px-12">
        <div className="w-full max-w-4xl">
          <Header showBackButton backUrl="/admin" backText="Voltar" />
        </div>
      </div>

      <main className="w-full flex justify-center px-4 py-4 md:px-12 md:py-8">
        <div className="w-full max-w-4xl flex flex-col gap-4">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400">
                <Building2 size={23} />
              </div>
              <div>
                <h1 className="text-xl font-bold">Gestão do Condomínio</h1>
                <p className="text-xs text-slate-400">
                  Dados, estrutura física, unidades e moradores
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {abas.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setAba(item.id);
                    cancelarEdicao();
                    setMoradorEditando(null);
                  }}
                  className={`flex items-center justify-center gap-2 rounded-lg px-2 py-3 text-sm font-medium border transition ${
                    aba === item.id
                      ? "bg-blue-600 border-blue-500 text-white"
                      : "bg-slate-700 border-slate-600 text-slate-300 hover:bg-slate-600"
                  }`}
                >
                  {item.icone}
                  {item.titulo}
                </button>
              ))}
            </div>
          </div>

          {mensagem && (
            <div className="rounded-lg border border-green-700 bg-green-900/30 p-3 text-sm text-green-300">
              {mensagem}
            </div>
          )}

          {erro && (
            <div className="rounded-lg border border-red-700 bg-red-900/30 p-3 text-sm text-red-300">
              {erro}
            </div>
          )}

          {aba === "dados" && (
            <section className="bg-slate-800 p-5 md:p-7 rounded-xl border border-slate-700">
              <div className="flex items-center gap-2 mb-5 border-b border-slate-700 pb-4">
                <Building2 className="w-5 h-5 text-blue-400" />
                <h2 className="text-lg font-bold">Dados do Condomínio</h2>
              </div>

              <form onSubmit={handleSalvarDados} className="flex flex-col gap-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-slate-300 block mb-1">Nome do Condomínio</label>
                    <Input required value={nome} onChange={(e) => setNome(e.target.value)} className={inputClass} />
                  </div>
                  <div>
                    <label className="text-sm text-slate-300 block mb-1">CNPJ</label>
                    <Input value={cnpj} onChange={(e) => setCnpj(e.target.value)} className={inputClass} />
                  </div>
                </div>

                <div>
                  <label className="text-sm text-slate-300 block mb-1">Endereço Completo</label>
                  <Input value={endereco} onChange={(e) => setEndereco(e.target.value)} className={inputClass} />
                </div>

                <div>
                  <label className="text-sm text-slate-300 block mb-1">URL do Logo</label>
                  <div className="flex gap-2">
                    <Input placeholder="https://exemplo.com/logo.png" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} className={inputClass} />
                    {logoUrl && (
                      <div className="w-12 h-10 shrink-0 bg-slate-700 rounded-md border border-slate-600 flex items-center justify-center p-1">
                        <img src={logoUrl} alt="Prévia do logo" className="max-w-full max-h-full object-contain" />
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">Cole o link direto da imagem.</p>
                </div>

                <div className="border-t border-slate-700 pt-4">
                  <h3 className="text-sm font-semibold mb-3">Dados do Síndico</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm text-slate-300 block mb-1">Nome do Síndico</label>
                      <Input value={sindicoNome} onChange={(e) => setSindicoNome(e.target.value)} className={inputClass} />
                    </div>
                    <div>
                      <label className="text-sm text-slate-300 block mb-1">Telefone do Síndico</label>
                      <Input value={sindicoTelefone} onChange={(e) => setSindicoTelefone(e.target.value)} className={inputClass} />
                    </div>
                  </div>
                </div>

                <Button type="submit" disabled={salvando || !condominioId} className="bg-blue-600 hover:bg-blue-500 h-11">
                  {salvando ? <Loader2 className="animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                  {salvando ? "Salvando..." : "Salvar Dados"}
                </Button>
              </form>
            </section>
          )}

          {aba === "torres" && (
            <section className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="font-bold text-lg mb-4">Cadastro de Torres</h2>
              <form onSubmit={salvarTorre} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                <Input required placeholder="Nome da torre ou bloco" value={nomeTorre} onChange={(e) => setNomeTorre(e.target.value)} className={inputClass} />
                <Input placeholder="Descrição (opcional)" value={descricaoTorre} onChange={(e) => setDescricaoTorre(e.target.value)} className={inputClass} />
                <div className="sm:col-span-2 flex gap-2">
                  <Button disabled={salvandoEstrutura} className="bg-blue-600 hover:bg-blue-500">
                    {salvandoEstrutura ? <Loader2 className="animate-spin mr-2" /> : <Plus size={16} className="mr-2" />}
                    {editandoTorre ? "Salvar alterações" : "Adicionar torre"}
                  </Button>
                  {editandoTorre && <Button type="button" variant="outline" onClick={cancelarEdicao}><X size={15} className="mr-1" /> Cancelar</Button>}
                </div>
              </form>

              <div className="space-y-2">
                {torres.map((torre) => (
                  <div key={torre.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-700/60 border border-slate-600 p-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{torre.nome}</p>
                      {torre.descricao && <p className="text-xs text-slate-400">{torre.descricao}</p>}
                      <span className={`text-xs ${torre.ativo ? "text-green-400" : "text-slate-400"}`}>{torre.ativo ? "Ativa" : "Inativa"}</span>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button type="button" size="sm" variant="outline" onClick={() => { setEditandoTorre(torre.id); setNomeTorre(torre.nome); setDescricaoTorre(torre.descricao || ""); }}>
                        <Pencil size={14} />
                      </Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => alterarAtivo("torres", torre.id, torre.ativo)}>
                        <Power size={14} />
                      </Button>
                    </div>
                  </div>
                ))}
                {torres.length === 0 && <p className="text-sm text-slate-400 text-center py-5">Nenhuma torre cadastrada.</p>}
              </div>
            </section>
          )}

          {aba === "setores" && (
            <section className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="font-bold text-lg mb-4">Cadastro de Setores</h2>
              <form onSubmit={salvarSetor} className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                <Input required placeholder="Nome do setor" value={nomeSetor} onChange={(e) => setNomeSetor(e.target.value)} className={inputClass} />
                <Input placeholder="Descrição (opcional)" value={descricaoSetor} onChange={(e) => setDescricaoSetor(e.target.value)} className={inputClass} />
                <div className="sm:col-span-2 flex gap-2">
                  <Button disabled={salvandoEstrutura} className="bg-blue-600 hover:bg-blue-500">
                    {salvandoEstrutura ? <Loader2 className="animate-spin mr-2" /> : <Plus size={16} className="mr-2" />}
                    {editandoSetor ? "Salvar alterações" : "Adicionar setor"}
                  </Button>
                  {editandoSetor && <Button type="button" variant="outline" onClick={cancelarEdicao}><X size={15} className="mr-1" /> Cancelar</Button>}
                </div>
              </form>

              <div className="space-y-2">
                {setores.map((setor) => (
                  <div key={setor.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-700/60 border border-slate-600 p-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{setor.nome}</p>
                      {setor.descricao && <p className="text-xs text-slate-400">{setor.descricao}</p>}
                      <span className={`text-xs ${setor.ativo ? "text-green-400" : "text-slate-400"}`}>{setor.ativo ? "Ativo" : "Inativo"}</span>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button type="button" size="sm" variant="outline" onClick={() => { setEditandoSetor(setor.id); setNomeSetor(setor.nome); setDescricaoSetor(setor.descricao || ""); }}>
                        <Pencil size={14} />
                      </Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => alterarAtivo("setores", setor.id, setor.ativo)}>
                        <Power size={14} />
                      </Button>
                    </div>
                  </div>
                ))}
                {setores.length === 0 && <p className="text-sm text-slate-400 text-center py-5">Nenhum setor cadastrado.</p>}
              </div>
            </section>
          )}

          {aba === "andares" && (
            <section className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <h2 className="font-bold text-lg mb-4">Cadastro de Andares</h2>
              {torres.filter((t) => t.ativo).length === 0 ? (
                <p className="text-sm text-amber-300 bg-amber-900/20 border border-amber-800 rounded-lg p-3 mb-4">
                  Cadastre uma torre ativa antes de adicionar andares.
                </p>
              ) : (
                <form onSubmit={salvarAndar} className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                  <select required value={torreAndar} onChange={(e) => setTorreAndar(e.target.value)} className={campoClass}>
                    <option value="">Selecione a torre</option>
                    {torres.filter((t) => t.ativo).map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
                  </select>
                  <Input required type="number" step="1" placeholder="Número (ex.: 0, 1, 2)" value={numeroAndar} onChange={(e) => setNumeroAndar(e.target.value)} className={inputClass} />
                  <Input required placeholder="Nome (ex.: Térreo)" value={nomeAndar} onChange={(e) => setNomeAndar(e.target.value)} className={inputClass} />
                  <div className="sm:col-span-3 flex gap-2">
                    <Button disabled={salvandoEstrutura} className="bg-blue-600 hover:bg-blue-500">
                      {salvandoEstrutura ? <Loader2 className="animate-spin mr-2" /> : <Plus size={16} className="mr-2" />}
                      {editandoAndar ? "Salvar alterações" : "Adicionar andar"}
                    </Button>
                    {editandoAndar && <Button type="button" variant="outline" onClick={cancelarEdicao}><X size={15} className="mr-1" /> Cancelar</Button>}
                  </div>
                </form>
              )}

              <div className="space-y-2">
                {andares.map((andar) => (
                  <div key={andar.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-700/60 border border-slate-600 p-3">
                    <div className="min-w-0">
                      <p className="font-semibold">{andar.nome}</p>
                      <p className="text-xs text-slate-400">{nomeDaTorre(andar.torre_id)} · Número {andar.numero}</p>
                      <span className={`text-xs ${andar.ativo ? "text-green-400" : "text-slate-400"}`}>{andar.ativo ? "Ativo" : "Inativo"}</span>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button type="button" size="sm" variant="outline" onClick={() => { setEditandoAndar(andar.id); setTorreAndar(String(andar.torre_id)); setNumeroAndar(String(andar.numero)); setNomeAndar(andar.nome); }}>
                        <Pencil size={14} />
                      </Button>
                      <Button type="button" size="sm" variant="outline" onClick={() => alterarAtivo("andares", andar.id, andar.ativo)}>
                        <Power size={14} />
                      </Button>
                    </div>
                  </div>
                ))}
                {andares.length === 0 && <p className="text-sm text-slate-400 text-center py-5">Nenhum andar cadastrado.</p>}
              </div>
            </section>
          )}

          {aba === "unidades" && (
            <section className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-bold text-lg">Unidades do Condomínio</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {unidades.length} unidades cadastradas · {unidades.filter((u) => u.ativo).length} ativas
                  </p>
                </div>
                <Button type="button" onClick={() => {
                  setEditandoUnidade(null);
                  setFormUnidade(vazioUnidade);
                  limparMensagens();
                  setUnidadeModalAberto(true);
                }} className="bg-blue-600 hover:bg-blue-500">
                  <Plus size={16} className="mr-2" /> Nova unidade
                </Button>
              </div>

              {unidadeModalAberto && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-5"
                  onMouseDown={(e) => {
                    if (e.target === e.currentTarget && !salvandoEstrutura) {
                      setUnidadeModalAberto(false);
                      setEditandoUnidade(null);
                      setFormUnidade(vazioUnidade);
                    }
                  }}>
                  <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-600 bg-slate-800 p-4 sm:p-6 shadow-2xl">
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div>
                        <h3 className="font-semibold text-lg">{editandoUnidade ? "Editar unidade" : "Cadastrar nova unidade"}</h3>
                        <p className="text-xs text-slate-400 mt-1">Preencha os dados da unidade.</p>
                      </div>
                      <Button type="button" size="sm" variant="outline" disabled={salvandoEstrutura}
                        onClick={() => {
                          setUnidadeModalAberto(false);
                          setEditandoUnidade(null);
                          setFormUnidade(vazioUnidade);
                        }}><X size={16} /></Button>
                    </div>

                    <form onSubmit={salvarUnidade}>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Tipo de unidade</label>
                          <select className={campoClass} value={formUnidade.tipo_unidade}
                            onChange={(e) => setFormUnidade((f) => ({
                              ...f, tipo_unidade: e.target.value,
                              situacao_construcao: e.target.value === "lote" ? "sem_construcao" : "com_construcao",
                            }))}>
                            <option value="casa">Casa</option><option value="lote">Lote</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Identificação / número</label>
                          <Input required placeholder="Ex.: 001, 002A, 003B" value={formUnidade.nome}
                            onChange={(e) => setFormUnidade((f) => ({ ...f, nome: e.target.value }))} className={inputClass} />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Rua (opcional)</label>
                          <Input placeholder="Nome da rua" value={formUnidade.rua}
                            onChange={(e) => setFormUnidade((f) => ({ ...f, rua: e.target.value }))} className={inputClass} />
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Setor</label>
                          <select className={campoClass} value={formUnidade.setor_id}
                            onChange={(e) => setFormUnidade((f) => ({ ...f, setor_id: e.target.value }))}>
                            <option value="">Sem setor</option>
                            {setores.filter((s) => s.ativo).map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Torre / bloco (opcional)</label>
                          <select className={campoClass} value={formUnidade.torre_id}
                            onChange={(e) => setFormUnidade((f) => ({ ...f, torre_id: e.target.value, andar_id: "" }))}>
                            <option value="">Sem torre</option>
                            {torres.filter((t) => t.ativo).map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Andar (opcional)</label>
                          <select className={campoClass} value={formUnidade.andar_id}
                            onChange={(e) => setFormUnidade((f) => ({ ...f, andar_id: e.target.value }))}
                            disabled={!formUnidade.torre_id}>
                            <option value="">Sem andar</option>
                            {andares.filter((a) => a.ativo && String(a.torre_id) === formUnidade.torre_id).map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Situação da construção</label>
                          <select className={campoClass} value={formUnidade.situacao_construcao}
                            onChange={(e) => setFormUnidade((f) => ({ ...f, situacao_construcao: e.target.value }))}>
                            <option value="com_construcao">Com construção</option><option value="sem_construcao">Sem construção</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs text-slate-300 mb-1">Associação</label>
                          <select className={campoClass} value={String(formUnidade.associada)}
                            onChange={(e) => setFormUnidade((f) => ({ ...f, associada: e.target.value === "true" }))}>
                            <option value="true">Associada</option><option value="false">Não associada</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                          <input id="unidade-alugada" type="checkbox" checked={formUnidade.alugada}
                            onChange={(e) => setFormUnidade((f) => ({ ...f, alugada: e.target.checked }))}
                            className="h-4 w-4 accent-blue-500" />
                          <label htmlFor="unidade-alugada" className="text-sm text-slate-300">Esta unidade está alugada</label>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 mt-4">A identificação será usada como nome e número da unidade.</p>
                      <div className="flex flex-wrap gap-2 mt-4">
                        <Button type="submit" disabled={salvandoEstrutura} className="bg-blue-600 hover:bg-blue-500">
                          {salvandoEstrutura ? <Loader2 className="animate-spin mr-2" /> : <Save size={16} className="mr-2" />}
                          {editandoUnidade ? "Salvar alterações" : "Cadastrar unidade"}
                        </Button>
                        <Button type="button" variant="outline" disabled={salvandoEstrutura}
                          onClick={() => {
                            setUnidadeModalAberto(false);
                            setEditandoUnidade(null);
                            setFormUnidade(vazioUnidade);
                          }}>Cancelar</Button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-2 mb-3">
                <div className="relative flex-1">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input className={`${campoClass} pl-9`} placeholder="Buscar por identificação ou rua..." value={buscaUnidade} onChange={(e) => setBuscaUnidade(e.target.value)} />
                </div>
                <select className={`${campoClass} sm:w-44`} value={filtroTipoUnidade} onChange={(e) => setFiltroTipoUnidade(e.target.value)}>
                  <option value="todas">Todos os tipos</option>
                  <option value="casa">Casas</option>
                  <option value="lote">Lotes</option>
                </select>
                <select className={`${campoClass} sm:w-44`} value={filtroAssociacaoUnidade} onChange={(e) => setFiltroAssociacaoUnidade(e.target.value)}>
                  <option value="todas">Todas as associações</option>
                  <option value="true">Associadas</option>
                  <option value="false">Não associadas</option>
                </select>
              </div>

              <div className="space-y-1.5">
                {unidadesFiltradas.map((u) => (
                  <div key={u.id} className="rounded-lg bg-slate-700/60 border border-slate-600 px-3 py-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 min-w-0 flex-1">
                      <span className="font-semibold">{u.nome}</span>
                      <span className="text-xs text-slate-300">{u.tipo_unidade === "lote" ? "Lote" : "Casa"}</span>
                      {u.rua && <span className="text-xs text-slate-300">{u.rua}</span>}
                      {u.setor_id && <span className="text-xs text-slate-400">{nomeDoSetor(u.setor_id)}</span>}
                      {u.torre_id && <span className="text-xs text-slate-400">{nomeDaTorre(u.torre_id)}</span>}
                      {u.andar_id && <span className="text-xs text-slate-400">{nomeDoAndar(u.andar_id)}</span>}
                      <span className="text-xs text-slate-400">{u.situacao_construcao === "sem_construcao" ? "Sem construção" : "Com construção"}</span>
                      {u.alugada && <span className="text-xs text-amber-300">Alugada</span>}
                      <span className={`text-[11px] ${u.ativo ? "text-green-400" : "text-slate-400"}`}>{u.ativo ? "Ativa" : "Inativa"}</span>
                      <span className={`text-[11px] rounded-full px-2 py-0.5 ${u.associada ? "bg-emerald-900/50 text-emerald-300" : "bg-slate-600 text-slate-300"}`}>
                        {u.associada ? "Associada" : "Não associada"}
                      </span>
                    </div>
                    <div className="flex gap-1.5 shrink-0 ml-auto">
                      <Button type="button" size="sm" variant="outline" className="h-8 w-8 p-0" onClick={() => editarUnidade(u)} aria-label={`Editar unidade ${u.nome}`}><Pencil size={14} /></Button>
                      <Button type="button" size="sm" variant="outline" className="h-8 w-8 p-0" onClick={() => alterarAtivo("unidades", u.id, u.ativo)} aria-label={`${u.ativo ? "Inativar" : "Reativar"} unidade ${u.nome}`}><Power size={14} /></Button>
                    </div>
                  </div>
                ))}
                {unidadesFiltradas.length === 0 && <p className="text-sm text-slate-400 text-center py-6">Nenhuma unidade encontrada.</p>}
              </div>
            </section>
          )}

          {aba === "moradores" && (
            <section className="bg-slate-800 border border-slate-700 rounded-xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-bold text-lg">Moradores e responsáveis</h2>
                  <p className="text-xs text-slate-400 mt-1">
                    {moradores.length} cadastros · {moradores.filter((m) => m.role === "sindico").length} síndico(s) · {moradores.filter((m) => m.role === "subsindico").length} subsíndico(s)
                  </p>
                </div>
                <div className="text-xs text-slate-400 flex items-center gap-1">
                  <ShieldCheck size={15} /> Acesso do síndico titular
                </div>
              </div>

              {moradorEditando ? (
                <form
                  ref={formularioMoradorRef}
                  onSubmit={salvarMorador}
                  className="scroll-mt-6 rounded-xl border-2 border-blue-500/70 bg-slate-700/60 p-4 mb-5 shadow-lg shadow-blue-950/20"
                >
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div>
                      <h3 className="font-semibold text-blue-300 flex items-center gap-2">
                        <Pencil size={16} />
                        Editando: {moradorEditando.nome || "Morador"}
                      </h3>
                      <p className="text-xs text-slate-300 mt-1">
                        Altere os dados abaixo e clique em Salvar cadastro.
                        Cargo e condomínio não são alterados neste formulário.
                      </p>
                    </div>
                    <Button type="button" size="sm" variant="outline" onClick={() => setMoradorEditando(null)}>
                      <X size={15} />
                    </Button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Nome completo</label>
                      <Input required value={formMorador.nome} onChange={(e) => setFormMorador((f) => ({ ...f, nome: e.target.value }))} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Unidade</label>
                      <select className={campoClass} value={formMorador.unidade_id} onChange={(e) => setFormMorador((f) => ({ ...f, unidade_id: e.target.value }))}>
                        <option value="">Sem unidade vinculada</option>
                        {unidades.filter((u) => u.ativo).map((u) => <option key={u.id} value={u.id}>{u.nome} · {u.tipo_unidade === "lote" ? "Lote" : "Casa"}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">E-mail cadastral</label>
                      <Input type="email" value={formMorador.email} onChange={(e) => setFormMorador((f) => ({ ...f, email: e.target.value }))} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Telefone</label>
                      <Input value={formMorador.telefone} onChange={(e) => setFormMorador((f) => ({ ...f, telefone: e.target.value }))} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">WhatsApp</label>
                      <Input value={formMorador.whatsapp} onChange={(e) => setFormMorador((f) => ({ ...f, whatsapp: e.target.value }))} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Nome para recados</label>
                      <Input value={formMorador.nome_para_recados} onChange={(e) => setFormMorador((f) => ({ ...f, nome_para_recados: e.target.value }))} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Telefone para recados</label>
                      <Input value={formMorador.telefone_recados} onChange={(e) => setFormMorador((f) => ({ ...f, telefone_recados: e.target.value }))} className={inputClass} />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Link do Google Maps</label>
                      <Input value={formMorador.link_google_maps} onChange={(e) => setFormMorador((f) => ({ ...f, link_google_maps: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-slate-300 mb-1">Ponto de referência</label>
                      <Input value={formMorador.ponto_referencia} onChange={(e) => setFormMorador((f) => ({ ...f, ponto_referencia: e.target.value }))} className={inputClass} />
                    </div>
                    <div className="sm:col-span-2 flex items-center gap-2 pt-1">
                      <input id="responsavel-unidade" type="checkbox" checked={formMorador.responsavel_unidade} onChange={(e) => setFormMorador((f) => ({ ...f, responsavel_unidade: e.target.checked }))} className="h-4 w-4 accent-blue-500" />
                      <label htmlFor="responsavel-unidade" className="text-sm text-slate-300">É responsável por esta unidade</label>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button disabled={salvandoEstrutura} className="bg-blue-600 hover:bg-blue-500">
                      {salvandoEstrutura ? <Loader2 className="animate-spin mr-2" /> : <Save size={16} className="mr-2" />}
                      Salvar cadastro
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setMoradorEditando(null)}>
                      Cancelar
                    </Button>
                  </div>
                </form>
              ) : null}

              <div className="relative mb-3">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input className={`${campoClass} pl-9`} placeholder="Buscar por nome, unidade ou e-mail..." value={buscaMorador} onChange={(e) => setBuscaMorador(e.target.value)} />
              </div>

              <div className="space-y-2">
                {moradoresFiltrados.map((m) => (
                  <div key={m.id} className="rounded-lg bg-slate-700/60 border border-slate-600 p-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold">{m.nome || "Nome não informado"}</p>
                          {m.role === "sindico" && <span className="text-[11px] rounded-full bg-amber-900/50 text-amber-300 px-2 py-0.5 flex items-center gap-1"><Crown size={11} /> Síndico</span>}
                          {m.role === "subsindico" && <span className="text-[11px] rounded-full bg-blue-900/50 text-blue-300 px-2 py-0.5">Subsíndico</span>}
                          {m.responsavel_unidade && <span className="text-[11px] rounded-full bg-emerald-900/40 text-emerald-300 px-2 py-0.5">Responsável</span>}
                        </div>
                        <p className="text-xs text-slate-400 mt-1">{unidadeSelecionada(m.unidade_id)}</p>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-xs text-slate-400">
                          {m.email && <span className="flex items-center gap-1"><Mail size={12} />{m.email}</span>}
                          {m.telefone && <span className="flex items-center gap-1"><Phone size={12} />{m.telefone}</span>}
                          {m.whatsapp && <span>WhatsApp: {m.whatsapp}</span>}
                          {m.ponto_referencia && <span className="flex items-center gap-1"><MapPin size={12} />{m.ponto_referencia}</span>}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-2 shrink-0">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="!border-slate-500 !bg-slate-700 !text-slate-200 hover:!bg-slate-600"
                          onClick={() => abrirEdicaoMorador(m)}
                        >
                          <Pencil size={14} className="mr-1" /> Editar
                        </Button>

                        {m.role === "morador" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="!border-slate-500 !bg-slate-700 !text-slate-200 hover:!bg-slate-600"
                            onClick={() => alterarCargo(m, "subsindico")}
                          >
                            Promover
                          </Button>
                        )}

                        {m.role === "subsindico" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="!border-slate-500 !bg-slate-700 !text-slate-200 hover:!bg-slate-600"
                            onClick={() => alterarCargo(m, "morador")}
                          >
                            Retirar cargo
                          </Button>
                        )}

                        {m.role !== "sindico" && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="!border-slate-500 !bg-slate-700 !text-slate-200 hover:!bg-slate-600"
                            onClick={() => transferirSindico(m)}
                          >
                            <Crown size={13} className="mr-1" /> Tornar síndico
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {moradoresFiltrados.length === 0 && <p className="text-sm text-slate-400 text-center py-6">Nenhum morador encontrado.</p>}
              </div>
            </section>
          )}

          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => condominioId && carregarEstrutura(condominioId)} className="border-slate-600 text-slate-300">
              <RefreshCw size={15} className="mr-2" /> Atualizar cadastros
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
