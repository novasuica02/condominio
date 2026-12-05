
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  UserPlus, Users, Power, Loader2, Mail, Phone,
  Clock, CalendarDays, History, Plus, Pencil, Save, X,
  RefreshCw, CalendarClock, ClipboardList, Trash2,
  CalendarCheck2, UserRound, Coffee,
} from "lucide-react";

type Funcionario = {
  id: number;
  profile_id: string;
  funcao: string;
  ativo: boolean;
  created_at: string;
  nome: string;
  email: string;
  telefone: string;
};

type Turno = {
  id: number;
  nome: string;
  hora_inicio: string;
  hora_fim: string;
  intervalo_minutos: number;
  ativo: boolean;
};

type Escala = {
  id: number;
  nome: string;
  tipo: "semanal" | "datas";
  vigencia_inicio: string;
  vigencia_fim: string | null;
  ativo: boolean;
  observacoes: string | null;
  created_at: string;
};

type EscalaDia = {
  id: number;
  escala_id: number;
  funcionario_id: string;
  turno_id: number | null;
  tipo_lancamento: "trabalho" | "folga" | "substituicao";
  dia_semana: number | null;
  data_especifica: string | null;
  hora_inicio_override: string | null;
  hora_fim_override: string | null;
  status: string;
  observacoes: string | null;
};

type Historico = {
  id: number;
  entidade: string;
  acao: string;
  dados: Record<string, unknown>;
  created_at: string;
  autor_id: string | null;
  autor_nome?: string;
};

type Aba = "equipe" | "turnos" | "escalas" | "historico";

const inputClass =
  "block w-full min-w-0 h-10 bg-slate-950 border border-slate-700 rounded-xl px-3 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20";

const labelClass = "block text-sm font-medium text-slate-300 mb-2";

const buttonClass =
  "inline-flex w-full sm:w-auto min-h-9 items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg px-4 py-2 transition";

const secondaryButtonClass =
  "inline-flex w-full sm:w-auto min-h-9 items-center justify-center gap-2 border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg px-3.5 py-2 transition";

const diasSemana = [
  { valor: 0, nome: "Domingo" },
  { valor: 1, nome: "Segunda-feira" },
  { valor: 2, nome: "Terça-feira" },
  { valor: 3, nome: "Quarta-feira" },
  { valor: 4, nome: "Quinta-feira" },
  { valor: 5, nome: "Sexta-feira" },
  { valor: 6, nome: "Sábado" },
];

function formatarData(data: string) {
  if (!data) return "—";
  return new Date(`${data.slice(0, 10)}T12:00:00`).toLocaleDateString("pt-BR");
}

function formatarDataHora(data: string) {
  return new Date(data).toLocaleString("pt-BR");
}

function nomeFuncao(funcao: string) {
  return funcao === "supervisor" ? "Supervisor" : "Porteiro";
}

export default function EquipePortaria({
  funcionariosIniciais,
  condominioId,
}: {
  funcionariosIniciais: Funcionario[];
  condominioId: number;
}) {
  const supabase = createClient();

  const [aba, setAba] = useState<Aba>("equipe");
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>(funcionariosIniciais);

  const [turnos, setTurnos] = useState<Turno[]>([]);
  const [escalas, setEscalas] = useState<Escala[]>([]);
  const [diasEscala, setDiasEscala] = useState<EscalaDia[]>([]);
  const [historico, setHistorico] = useState<Historico[]>([]);

  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [alterandoId, setAlterandoId] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  // Cadastro de funcionário
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [telefone, setTelefone] = useState("");
  const [funcao, setFuncao] = useState("porteiro");

  // Cadastro/edição de turno
  const [turnoEditando, setTurnoEditando] = useState<number | null>(null);
  const [turnoNome, setTurnoNome] = useState("");
  const [horaInicio, setHoraInicio] = useState("07:00");
  const [horaFim, setHoraFim] = useState("19:00");
  const [intervalo, setIntervalo] = useState("60");

  // Cadastro de escala
  const [escalaNome, setEscalaNome] = useState("");
  const [escalaTipo, setEscalaTipo] = useState<"semanal" | "datas">("semanal");
  const [vigenciaInicio, setVigenciaInicio] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [vigenciaFim, setVigenciaFim] = useState("");
  const [escalaObservacoes, setEscalaObservacoes] = useState("");

  // Montagem da escala semanal
  const [escalaSelecionadaId, setEscalaSelecionadaId] = useState("");
  const [diaEditandoId, setDiaEditandoId] = useState<number | null>(null);
  const [diaFuncionario, setDiaFuncionario] = useState("");
  const [diaSemana, setDiaSemana] = useState("1");
  const [diaTipo, setDiaTipo] = useState<"trabalho" | "folga">("trabalho");
  const [diaTurno, setDiaTurno] = useState("");
  const [diaObservacoes, setDiaObservacoes] = useState("");

  useEffect(() => {
    carregarDados();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!escalaSelecionadaId && escalas.length > 0) {
      const primeira =
        escalas.find((item) => item.tipo === "semanal" && item.ativo) ??
        escalas.find((item) => item.tipo === "semanal");

      if (primeira) setEscalaSelecionadaId(String(primeira.id));
    }
  }, [escalas, escalaSelecionadaId]);

  async function carregarDados() {
    setCarregando(true);
    setErro("");

    try {
      const [turnosRes, escalasRes, diasRes, historicoRes] = await Promise.all([
        supabase
          .from("portaria_turnos")
          .select("id,nome,hora_inicio,hora_fim,intervalo_minutos,ativo")
          .eq("condominio_id", condominioId)
          .order("hora_inicio"),

        supabase
          .from("portaria_escalas")
          .select("id,nome,tipo,vigencia_inicio,vigencia_fim,ativo,observacoes,created_at")
          .eq("condominio_id", condominioId)
          .order("created_at", { ascending: false }),

        supabase
          .from("portaria_escalas_dias")
          .select("id,escala_id,funcionario_id,turno_id,tipo_lancamento,dia_semana,data_especifica,hora_inicio_override,hora_fim_override,status,observacoes")
          .eq("condominio_id", condominioId)
          .order("dia_semana"),

        supabase
          .from("portaria_escalas_historico")
          .select("id,entidade,acao,dados,created_at,autor_id")
          .eq("condominio_id", condominioId)
          .order("created_at", { ascending: false })
          .limit(100),
      ]);

      if (turnosRes.error || escalasRes.error || diasRes.error || historicoRes.error) {
        console.error("Erro ao carregar gestão da portaria:", {
          turnos: turnosRes.error,
          escalas: escalasRes.error,
          dias: diasRes.error,
          historico: historicoRes.error,
        });

        setErro("Não foi possível carregar todos os dados. Verifique as permissões do banco.");
      }

      setTurnos((turnosRes.data ?? []) as Turno[]);
      setEscalas((escalasRes.data ?? []) as Escala[]);
      setDiasEscala((diasRes.data ?? []) as EscalaDia[]);

      // Busca os nomes dos responsáveis pelo histórico.
      const historicoBase = (historicoRes.data ?? []) as Historico[];
      const autoresIds = Array.from(
        new Set(
          historicoBase
            .map((item) => item.autor_id)
            .filter((id): id is string => Boolean(id))
        )
      );

      let nomesAutores: Record<string, string> = {};

      if (autoresIds.length > 0) {
        const { data: perfisAutores, error: erroAutores } = await supabase
          .from("profiles")
          .select("id,nome")
          .in("id", autoresIds);

        if (erroAutores) {
          console.error("Erro ao buscar nomes dos responsáveis:", erroAutores);
        } else {
          nomesAutores = Object.fromEntries(
            (perfisAutores ?? []).map((perfil) => [
              perfil.id,
              perfil.nome || "Usuário",
            ])
          );
        }
      }

      setHistorico(
        historicoBase.map((item) => ({
          ...item,
          autor_nome: item.autor_id
            ? nomesAutores[item.autor_id] ?? "Usuário não localizado"
            : "Responsável não identificado",
        }))
      );
    } catch (error) {
      console.error("Erro inesperado ao carregar portaria:", error);
      setErro("Ocorreu um erro ao atualizar as informações da portaria.");
    } finally {
      setCarregando(false);
    }
  }

  async function cadastrarFuncionario(e: React.FormEvent) {
    e.preventDefault();
    setMensagem("");
    setErro("");

    if (!nome.trim() || !email.trim() || senha.length < 6) {
      setErro("Preencha nome, e-mail e senha com pelo menos 6 caracteres.");
      return;
    }

    setSalvando(true);

    try {
      const resposta = await fetch("/api/cadastrar-porteiro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, senha, telefone, funcao }),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.error || "Não foi possível cadastrar o funcionário.");
      }

      setNome("");
      setEmail("");
      setSenha("");
      setTelefone("");
      setFuncao("porteiro");
      setMensagem("Funcionário cadastrado com sucesso! Atualize a página para visualizar o novo cadastro.");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Erro ao cadastrar funcionário.");
    } finally {
      setSalvando(false);
    }
  }

  async function alterarStatus(funcionario: Funcionario) {
    setMensagem("");
    setErro("");
    setAlterandoId(funcionario.id);

    try {
      const novoStatus = !funcionario.ativo;

      const { error } = await supabase
        .from("portaria_equipe")
        .update({ ativo: novoStatus, updated_at: new Date().toISOString() })
        .eq("id", funcionario.id)
        .eq("condominio_id", condominioId)
        .select("id")
        .single();

      if (error) throw error;

      setFuncionarios((atuais) =>
        atuais.map((item) =>
          item.id === funcionario.id ? { ...item, ativo: novoStatus } : item
        )
      );

      setMensagem(novoStatus ? "Funcionário ativado com sucesso." : "Acesso do funcionário desativado.");
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível alterar o acesso.");
    } finally {
      setAlterandoId(null);
    }
  }

  function limparFormularioTurno() {
    setTurnoEditando(null);
    setTurnoNome("");
    setHoraInicio("07:00");
    setHoraFim("19:00");
    setIntervalo("60");
  }

  function editarTurno(turno: Turno) {
    setTurnoEditando(turno.id);
    setTurnoNome(turno.nome);
    setHoraInicio(turno.hora_inicio.slice(0, 5));
    setHoraFim(turno.hora_fim.slice(0, 5));
    setIntervalo(String(turno.intervalo_minutos));
    setMensagem("");
    setErro("");

    setTimeout(() => {
      document.getElementById("form-turno")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  }

  async function salvarTurno(e: React.FormEvent) {
    e.preventDefault();
    setMensagem("");
    setErro("");

    if (!turnoNome.trim()) {
      setErro("Informe o nome do turno.");
      return;
    }

    if (horaInicio === horaFim) {
      setErro("O horário de início e término não podem ser iguais.");
      return;
    }

    if (Number(intervalo) < 0) {
      setErro("O intervalo não pode ser negativo.");
      return;
    }

    setSalvando(true);

    try {
      const dados = {
        nome: turnoNome.trim(),
        hora_inicio: horaInicio,
        hora_fim: horaFim,
        intervalo_minutos: Number(intervalo),
      };

      const resultado = turnoEditando
        ? await supabase
            .from("portaria_turnos")
            .update({ ...dados, updated_at: new Date().toISOString() })
            .eq("id", turnoEditando)
            .eq("condominio_id", condominioId)
            .select("id")
            .single()
        : await supabase
            .from("portaria_turnos")
            .insert({ ...dados, condominio_id: condominioId })
            .select("id")
            .single();

      if (resultado.error) throw resultado.error;

      setMensagem(turnoEditando ? "Turno atualizado com sucesso." : "Turno cadastrado com sucesso.");
      limparFormularioTurno();
      await carregarDados();
    } catch (error) {
      console.error("Erro ao salvar turno:", error);
      setErro(error instanceof Error ? error.message : "Não foi possível salvar o turno.");
    } finally {
      setSalvando(false);
    }
  }

  async function alterarStatusTurno(turno: Turno) {
    setErro("");
    setMensagem("");
    setAlterandoId(turno.id);

    try {
      const { error } = await supabase
        .from("portaria_turnos")
        .update({ ativo: !turno.ativo, updated_at: new Date().toISOString() })
        .eq("id", turno.id)
        .eq("condominio_id", condominioId)
        .select("id")
        .single();

      if (error) throw error;

      setMensagem(turno.ativo ? "Turno desativado." : "Turno ativado.");
      await carregarDados();
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível alterar o turno.");
    } finally {
      setAlterandoId(null);
    }
  }

  async function cadastrarEscala(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setMensagem("");

    if (!escalaNome.trim() || !vigenciaInicio) {
      setErro("Informe o nome e a data inicial da escala.");
      return;
    }

    if (vigenciaFim && vigenciaFim < vigenciaInicio) {
      setErro("A data final não pode ser anterior à data inicial.");
      return;
    }

    setSalvando(true);

    try {
      const { data, error } = await supabase
        .from("portaria_escalas")
        .insert({
          condominio_id: condominioId,
          nome: escalaNome.trim(),
          tipo: escalaTipo,
          vigencia_inicio: vigenciaInicio,
          vigencia_fim: vigenciaFim || null,
          observacoes: escalaObservacoes.trim() || null,
        })
        .select("id")
        .single();

      if (error) throw error;

      setEscalaNome("");
      setEscalaTipo("semanal");
      setVigenciaFim("");
      setEscalaObservacoes("");

      if (data?.id && escalaTipo === "semanal") {
        setEscalaSelecionadaId(String(data.id));
      }

      setMensagem("Escala criada com sucesso.");
      await carregarDados();
    } catch (error) {
      console.error("Erro ao criar escala:", error);
      setErro(error instanceof Error ? error.message : "Não foi possível criar a escala.");
    } finally {
      setSalvando(false);
    }
  }

  async function alterarStatusEscala(escala: Escala) {
    setErro("");
    setMensagem("");
    setAlterandoId(escala.id);

    try {
      const { error } = await supabase
        .from("portaria_escalas")
        .update({ ativo: !escala.ativo, updated_at: new Date().toISOString() })
        .eq("id", escala.id)
        .eq("condominio_id", condominioId)
        .select("id")
        .single();

      if (error) throw error;

      setMensagem(escala.ativo ? "Escala desativada." : "Escala ativada.");
      await carregarDados();
    } catch (error) {
      setErro(error instanceof Error ? error.message : "Não foi possível alterar a escala.");
    } finally {
      setAlterandoId(null);
    }
  }

  function limparFormularioDia() {
    setDiaEditandoId(null);
    setDiaFuncionario("");
    setDiaSemana("1");
    setDiaTipo("trabalho");
    setDiaTurno("");
    setDiaObservacoes("");
  }

  function editarDia(item: EscalaDia) {
    setEscalaSelecionadaId(String(item.escala_id));
    setDiaEditandoId(item.id);
    setDiaFuncionario(item.funcionario_id);
    setDiaSemana(String(item.dia_semana ?? 1));
    setDiaTipo(item.tipo_lancamento === "folga" ? "folga" : "trabalho");
    setDiaTurno(item.turno_id ? String(item.turno_id) : "");
    setDiaObservacoes(item.observacoes ?? "");
    setMensagem("");
    setErro("");

    setTimeout(() => {
      document.getElementById("form-dia-escala")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 50);
  }

  async function salvarDiaEscala(e: React.FormEvent) {
    e.preventDefault();
    setMensagem("");
    setErro("");

    const escala = escalas.find((item) => item.id === Number(escalaSelecionadaId));

    if (!escala) {
      setErro("Selecione uma escala semanal.");
      return;
    }

    if (escala.tipo !== "semanal") {
      setErro("A montagem automática disponível nesta etapa é para escalas semanais.");
      return;
    }

    if (!escala.ativo) {
      setErro("Esta escala está desativada. Ative-a antes de fazer alterações.");
      return;
    }

    if (!diaFuncionario) {
      setErro("Selecione o funcionário.");
      return;
    }

    if (diaTipo === "trabalho" && !diaTurno) {
      setErro("Selecione o turno de trabalho.");
      return;
    }

    if (
      diaTipo === "trabalho" &&
      !turnos.some((item) => item.id === Number(diaTurno) && item.ativo)
    ) {
      setErro("O turno selecionado está inativo. Escolha um turno ativo.");
      return;
    }

    setSalvando(true);

    try {
      const dados = {
        condominio_id: condominioId,
        escala_id: escala.id,
        funcionario_id: diaFuncionario,
        tipo_lancamento: diaTipo,
        dia_semana: Number(diaSemana),
        data_especifica: null,
        turno_id: diaTipo === "trabalho" ? Number(diaTurno) : null,
        hora_inicio_override: null,
        hora_fim_override: null,
        observacoes: diaObservacoes.trim() || null,
        status: "ativa",
      };

      const resultado = diaEditandoId
        ? await supabase
            .from("portaria_escalas_dias")
            .update({ ...dados, updated_at: new Date().toISOString() })
            .eq("id", diaEditandoId)
            .eq("condominio_id", condominioId)
            .select("id")
            .single()
        : await supabase
            .from("portaria_escalas_dias")
            .insert(dados)
            .select("id")
            .single();

      if (resultado.error) throw resultado.error;

      setMensagem(
        diaEditandoId
          ? "Lançamento da escala atualizado com sucesso."
          : diaTipo === "folga"
            ? "Folga registrada com sucesso."
            : "Dia de trabalho adicionado à escala com sucesso."
      );

      limparFormularioDia();
      await carregarDados();
    } catch (error) {
      console.error("Erro ao salvar dia da escala:", error);
      setErro(error instanceof Error ? error.message : "Não foi possível salvar o lançamento.");
    } finally {
      setSalvando(false);
    }
  }

  async function excluirDiaEscala(item: EscalaDia) {
    const funcionario = funcionarios.find((f) => f.profile_id === item.funcionario_id);
    const dia = diasSemana.find((d) => d.valor === item.dia_semana)?.nome ?? "dia";

    if (!window.confirm(`Deseja excluir o lançamento de ${funcionario?.nome ?? "funcionário"} em ${dia}?`)) {
      return;
    }

    setErro("");
    setMensagem("");
    setAlterandoId(item.id);

    try {
      const { error } = await supabase
        .from("portaria_escalas_dias")
        .delete()
        .eq("id", item.id)
        .eq("condominio_id", condominioId);

      if (error) throw error;

      if (diaEditandoId === item.id) limparFormularioDia();

      setMensagem("Lançamento excluído. A exclusão também foi registrada no histórico.");
      await carregarDados();
    } catch (error) {
      console.error("Erro ao excluir lançamento:", error);
      setErro(error instanceof Error ? error.message : "Não foi possível excluir o lançamento.");
    } finally {
      setAlterandoId(null);
    }
  }

  const ativos = funcionarios.filter((f) => f.ativo).length;
  const turnosAtivos = turnos.filter((t) => t.ativo).length;
  const escalasAtivas = escalas.filter((e) => e.ativo).length;

  const escalaSelecionada = escalas.find(
    (item) => item.id === Number(escalaSelecionadaId)
  );

  const diasDaEscala = diasEscala.filter(
    (item) =>
      item.escala_id === Number(escalaSelecionadaId) &&
      item.status === "ativa"
  );

  const funcionariosAtivos = funcionarios.filter((item) => item.ativo);
  const turnosDisponiveis = turnos.filter((item) => item.ativo);

  const abas: { id: Aba; label: string; icon: typeof Users }[] = [
    { id: "equipe", label: "Equipe", icon: Users },
    { id: "turnos", label: "Turnos", icon: Clock },
    { id: "escalas", label: "Escalas", icon: CalendarDays },
    { id: "historico", label: "Histórico", icon: History },
  ];

  return (
    <div className="w-full min-w-0 max-w-4xl mx-auto space-y-4 text-white overflow-x-clip">
      {/* Indicadores gerais */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        <div className="min-w-0 bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500/10 p-2 rounded-lg">
              <Users className="w-4 h-4 text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Funcionários ativos</p>
              <p className="text-xl font-bold">
                {ativos} <span className="text-sm text-slate-500 font-normal">/ {funcionarios.length}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="min-w-0 bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/10 p-2 rounded-lg">
              <Clock className="w-4 h-4 text-emerald-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Turnos ativos</p>
              <p className="text-xl font-bold">
                {turnosAtivos} <span className="text-sm text-slate-500 font-normal">/ {turnos.length}</span>
              </p>
            </div>
          </div>
        </div>

        <div className="min-w-0 bg-slate-900 border border-slate-800 rounded-xl p-3">
          <div className="flex items-center gap-3">
            <div className="bg-violet-500/10 p-2 rounded-lg">
              <CalendarDays className="w-4 h-4 text-violet-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Escalas ativas</p>
              <p className="text-xl font-bold">
                {escalasAtivas} <span className="text-sm text-slate-500 font-normal">/ {escalas.length}</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Navegação */}
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-1.5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1">
          {abas.map((item) => {
            const Icon = item.icon;
            const selecionada = aba === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAba(item.id);
                  setMensagem("");
                  setErro("");
                }}
                className={`flex items-center justify-center gap-2 rounded-lg px-2 py-2.5 text-xs sm:text-sm font-medium transition ${
                  selecionada
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {(mensagem || erro) && (
        <div
          className={`rounded-xl p-4 text-sm ${
            erro
              ? "bg-red-950/40 border border-red-800 text-red-300"
              : "bg-emerald-950/30 border border-emerald-800 text-emerald-300"
          }`}
        >
          {erro || mensagem}
        </div>
      )}

      {carregando && (
        <div className="flex items-center justify-center gap-2 text-slate-400 py-3">
          <Loader2 className="w-4 h-4 animate-spin" />
          Atualizando informações...
        </div>
      )}

      {/* ABA EQUIPE */}
      {aba === "equipe" && (
        <div className="space-y-4">
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-500/10 p-2 rounded-lg">
                <UserPlus className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Novo funcionário</h2>
                <p className="text-sm text-slate-400">
                  Crie o acesso individual ao sistema de portaria.
                </p>
              </div>
            </div>

            <form onSubmit={cadastrarFuncionario} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="min-w-0">
                  <label className={labelClass}>Nome completo *</label>
                  <input
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    required
                    placeholder="Nome do funcionário"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>E-mail de acesso *</label>
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="funcionario@email.com"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Senha inicial *</label>
                  <input
                    type="password"
                    autoComplete="new-password"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    required
                    minLength={6}
                    placeholder="Mínimo de 6 caracteres"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Telefone</label>
                  <input
                    value={telefone}
                    onChange={(e) => setTelefone(e.target.value)}
                    placeholder="(00) 00000-0000"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0 md:col-span-2">
                  <label className={labelClass}>Função *</label>
                  <select
                    value={funcao}
                    onChange={(e) => setFuncao(e.target.value)}
                    className={inputClass}
                  >
                    <option value="porteiro">Porteiro</option>
                    <option value="supervisor">Supervisor</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-start border-t border-slate-800 pt-5">
                <button type="submit" disabled={salvando} className={buttonClass}>
                  {salvando ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <UserPlus className="w-4 h-4" />
                  )}
                  {salvando ? "Cadastrando..." : "Cadastrar funcionário"}
                </button>
              </div>
            </form>
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="mb-5">
              <h2 className="text-lg font-semibold">Equipe cadastrada</h2>
              <p className="text-sm text-slate-400 mt-1">
                Funcionários vinculados a este condomínio.
              </p>
            </div>

            {funcionarios.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Users className="w-10 h-10 mx-auto mb-3 opacity-50" />
                <p>Nenhum funcionário cadastrado.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {funcionarios.map((funcionario) => (
                  <div
                    key={funcionario.id}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <h3 className="font-semibold text-white break-words">{funcionario.nome}</h3>
                        <span className="text-xs px-2 py-1 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                          {nomeFuncao(funcionario.funcao)}
                        </span>
                        <span
                          className={`text-xs px-2 py-1 rounded-full border ${
                            funcionario.ativo
                              ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                              : "bg-slate-800 text-slate-400 border-slate-700"
                          }`}
                        >
                          {funcionario.ativo ? "Ativo" : "Inativo"}
                        </span>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 sm:gap-4 text-sm text-slate-400">
                        {funcionario.email && (
                          <span className="flex items-center gap-2 break-all">
                            <Mail className="w-4 h-4 shrink-0" />
                            {funcionario.email}
                          </span>
                        )}
                        {funcionario.telefone && (
                          <span className="flex items-center gap-2">
                            <Phone className="w-4 h-4 shrink-0" />
                            {funcionario.telefone}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => alterarStatus(funcionario)}
                      disabled={alterandoId === funcionario.id}
                      className={`flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition disabled:opacity-50 ${
                        funcionario.ativo
                          ? "bg-red-500/10 text-red-300 hover:bg-red-500/20 border border-red-500/20"
                          : "bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20 border border-emerald-500/20"
                      }`}
                    >
                      {alterandoId === funcionario.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Power className="w-4 h-4" />
                      )}
                      {funcionario.ativo ? "Desativar acesso" : "Ativar acesso"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ABA TURNOS */}
      {aba === "turnos" && (
        <div className="space-y-4">
          <section
            id="form-turno"
            className="scroll-mt-6 bg-slate-900 border border-slate-800 rounded-xl p-4"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-blue-500/10 p-2 rounded-lg">
                <Clock className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">
                  {turnoEditando ? "Editar turno" : "Cadastrar turno"}
                </h2>
                <p className="text-sm text-slate-400">
                  Defina os horários que poderão ser utilizados nas escalas.
                </p>
              </div>
            </div>

            <form onSubmit={salvarTurno} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="min-w-0 lg:col-span-2">
                  <label className={labelClass}>Nome do turno *</label>
                  <input
                    value={turnoNome}
                    onChange={(e) => setTurnoNome(e.target.value)}
                    required
                    placeholder="Ex.: Diurno, Noturno, 12x36"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Início *</label>
                  <input
                    type="time"
                    value={horaInicio}
                    onChange={(e) => setHoraInicio(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Término *</label>
                  <input
                    type="time"
                    value={horaFim}
                    onChange={(e) => setHoraFim(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0 sm:col-span-2 lg:col-span-2">
                  <label className={labelClass}>Intervalo (minutos)</label>
                  <input
                    type="number"
                    min="0"
                    value={intervalo}
                    onChange={(e) => setIntervalo(e.target.value)}
                    className={inputClass}
                  />
                  <p className="text-xs text-slate-500 mt-2">
                    Informe a duração do intervalo em minutos.
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row flex-wrap gap-3 border-t border-slate-800 pt-5">
                <button type="submit" disabled={salvando} className={buttonClass}>
                  {salvando ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {turnoEditando ? "Salvar alterações" : "Cadastrar turno"}
                </button>

                {turnoEditando && (
                  <button
                    type="button"
                    onClick={limparFormularioTurno}
                    className={secondaryButtonClass}
                  >
                    <X className="w-4 h-4" />
                    Cancelar edição
                  </button>
                )}
              </div>
            </form>
          </section>

          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-semibold">Turnos cadastrados</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Horários disponíveis para montagem das escalas.
                </p>
              </div>
              <button
                type="button"
                onClick={carregarDados}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                title="Atualizar"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {turnos.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <Clock className="w-10 h-10 mx-auto mb-3 opacity-50" />
                <p>Nenhum turno cadastrado.</p>
                <p className="text-sm mt-1">Cadastre os horários acima.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {turnos.map((turno) => (
                  <div
                    key={turno.id}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-white">{turno.nome}</h3>
                        <p className="text-blue-300 text-lg font-semibold mt-2">
                          {turno.hora_inicio.slice(0, 5)} – {turno.hora_fim.slice(0, 5)}
                        </p>
                        <p className="text-sm text-slate-400 mt-1">
                          Intervalo: {turno.intervalo_minutos} minutos
                        </p>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full border ${
                          turno.ativo
                            ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                            : "bg-slate-800 text-slate-400 border-slate-700"
                        }`}
                      >
                        {turno.ativo ? "Ativo" : "Inativo"}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-800">
                      <button
                        type="button"
                        onClick={() => editarTurno(turno)}
                        className="flex items-center gap-2 text-sm text-blue-300 hover:text-blue-200 px-3 py-2 rounded-lg hover:bg-blue-500/10"
                      >
                        <Pencil className="w-4 h-4" />
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => alterarStatusTurno(turno)}
                        disabled={alterandoId === turno.id}
                        className="flex items-center gap-2 text-sm text-slate-300 hover:text-white px-3 py-2 rounded-lg hover:bg-slate-800 disabled:opacity-50"
                      >
                        {alterandoId === turno.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Power className="w-4 h-4" />
                        )}
                        {turno.ativo ? "Desativar" : "Ativar"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ABA ESCALAS */}
      {aba === "escalas" && (
        <div className="space-y-4">
          {/* RESUMO DA ESCALA */}
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="bg-emerald-500/10 p-2 rounded-lg">
                  <CalendarCheck2 className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Escala da Portaria</h2>
                  <p className="text-sm text-slate-400">
                    Consulte rapidamente quem está escalado em cada dia.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={carregarDados}
                disabled={carregando}
                className={secondaryButtonClass}
              >
                <RefreshCw className={`w-4 h-4 ${carregando ? "animate-spin" : ""}`} />
                Atualizar
              </button>
            </div>

            <div className="mb-5">
              <label className={labelClass}>Escala para consulta</label>
              <select
                value={escalaSelecionadaId}
                onChange={(e) => {
                  setEscalaSelecionadaId(e.target.value);
                  limparFormularioDia();
                }}
                className={inputClass}
              >
                <option value="">Selecione uma escala semanal</option>
                {escalas
                  .filter((item) => item.tipo === "semanal")
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nome}{item.ativo ? "" : " (inativa)"}
                    </option>
                  ))}
              </select>
            </div>

            {!escalaSelecionada || escalaSelecionada.tipo !== "semanal" ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 text-center text-slate-400">
                <CalendarDays className="w-9 h-9 mx-auto mb-3 opacity-50" />
                <p>Selecione ou crie uma escala semanal para visualizar os funcionários.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2">
                {diasSemana.map((dia) => {
                  const lancamentos = diasDaEscala
                    .filter((item) => item.dia_semana === dia.valor)
                    .sort((a, b) => {
                      const nomeA =
                        funcionarios.find((f) => f.profile_id === a.funcionario_id)?.nome ?? "";
                      const nomeB =
                        funcionarios.find((f) => f.profile_id === b.funcionario_id)?.nome ?? "";
                      return nomeA.localeCompare(nomeB);
                    });

                  return (
                    <div
                      key={dia.valor}
                      className="min-w-0 rounded-xl border border-slate-800 bg-slate-950 p-3 sm:p-4"
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <h3 className="font-semibold text-white">{dia.nome}</h3>
                        <span className="text-xs text-slate-500 shrink-0">
                          {lancamentos.length} {lancamentos.length === 1 ? "registro" : "registros"}
                        </span>
                      </div>

                      {lancamentos.length === 0 ? (
                        <div className="rounded-lg border border-dashed border-slate-800 px-3 py-4 text-center">
                          <p className="text-sm text-slate-500">Sem funcionário escalado</p>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {lancamentos.map((item) => {
                            const funcionario = funcionarios.find(
                              (f) => f.profile_id === item.funcionario_id
                            );
                            const turno = turnos.find((t) => t.id === item.turno_id);
                            const eFolga = item.tipo_lancamento === "folga";
                            const inicio = item.hora_inicio_override?.slice(0, 5) ?? turno?.hora_inicio.slice(0, 5);
                            const fim = item.hora_fim_override?.slice(0, 5) ?? turno?.hora_fim.slice(0, 5);

                            return (
                              <div
                                key={item.id}
                                className={`min-w-0 rounded-lg border px-2.5 py-2 ${
                                  eFolga
                                    ? "border-amber-500/20 bg-amber-500/5"
                                    : "border-slate-800 bg-slate-900/70"
                                }`}
                              >
                                <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
                                  <div className="flex min-w-0 items-center gap-2">
                                    {eFolga ? (
                                      <Coffee className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                                    ) : (
                                      <UserRound className="h-3.5 w-3.5 shrink-0 text-blue-300" />
                                    )}
                                    <span className="truncate text-sm font-medium text-white">
                                      {funcionario?.nome ?? "Funcionário não localizado"}
                                    </span>
                                    {funcionario && (
                                      <span className="text-xs text-slate-500">
                                        {nomeFuncao(funcionario.funcao)}
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex shrink-0 items-center gap-2">
                                    {eFolga ? (
                                      <span className="text-xs font-medium text-amber-300">Folga</span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-300">
                                        <Clock className="h-3 w-3" />
                                        {inicio && fim ? `${inicio} às ${fim}` : turno?.nome ?? "Horário não definido"}
                                      </span>
                                    )}
                                    {funcionario && !funcionario.ativo && (
                                      <span className="text-[10px] text-red-300">Inativo</span>
                                    )}
                                  </div>
                                </div>
                                {item.observacoes && (
                                  <p className="mt-1 pl-5 text-xs text-slate-500 break-words">
                                    {item.observacoes}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* CADASTRO DE ESCALA */}
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="bg-violet-500/10 p-2 rounded-lg">
                <CalendarDays className="w-4 h-4 text-violet-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Nova escala</h2>
                <p className="text-sm text-slate-400">
                  Crie uma escala recorrente ou para um período específico.
                </p>
              </div>
            </div>

            <form onSubmit={cadastrarEscala} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="min-w-0 md:col-span-2">
                  <label className={labelClass}>Nome da escala *</label>
                  <input
                    value={escalaNome}
                    onChange={(e) => setEscalaNome(e.target.value)}
                    required
                    placeholder="Ex.: Escala principal da portaria"
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Tipo de escala *</label>
                  <select
                    value={escalaTipo}
                    onChange={(e) => setEscalaTipo(e.target.value as "semanal" | "datas")}
                    className={inputClass}
                  >
                    <option value="semanal">Semanal (recorrente)</option>
                    <option value="datas">Por período / datas específicas</option>
                  </select>
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Início da vigência *</label>
                  <input
                    type="date"
                    value={vigenciaInicio}
                    onChange={(e) => setVigenciaInicio(e.target.value)}
                    required
                    className={inputClass}
                  />
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Fim da vigência</label>
                  <input
                    type="date"
                    value={vigenciaFim}
                    min={vigenciaInicio}
                    onChange={(e) => setVigenciaFim(e.target.value)}
                    className={inputClass}
                  />
                  <p className="text-xs text-slate-500 mt-2">
                    Deixe em branco para uma escala sem data final definida.
                  </p>
                </div>

                <div className="min-w-0">
                  <label className={labelClass}>Observações</label>
                  <input
                    value={escalaObservacoes}
                    onChange={(e) => setEscalaObservacoes(e.target.value)}
                    placeholder="Observações opcionais"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-5 flex flex-col sm:flex-row">
                <button type="submit" disabled={salvando} className={buttonClass}>
                  {salvando ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Criar escala
                </button>
              </div>
            </form>
          </section>

          {/* ESCALAS CADASTRADAS */}
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-lg font-semibold">Escalas cadastradas</h2>
                <p className="text-sm text-slate-400 mt-1">
                  Gerencie as escalas do condomínio.
                </p>
              </div>
              <button
                type="button"
                onClick={carregarDados}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                title="Atualizar"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>

            {escalas.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <CalendarClock className="w-10 h-10 mx-auto mb-3 opacity-50" />
                <p>Nenhuma escala cadastrada.</p>
                <p className="text-sm mt-1">Crie a primeira escala usando o formulário acima.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {escalas.map((escala) => (
                  <div
                    key={escala.id}
                    className="bg-slate-950 border border-slate-800 rounded-xl p-4"
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-white">{escala.nome}</h3>
                          <span className="text-xs px-2 py-1 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                            {escala.tipo === "semanal" ? "Semanal" : "Por datas"}
                          </span>
                          <span
                            className={`text-xs px-2 py-1 rounded-full border ${
                              escala.ativo
                                ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                                : "bg-slate-800 text-slate-400 border-slate-700"
                            }`}
                          >
                            {escala.ativo ? "Ativa" : "Inativa"}
                          </span>
                        </div>

                        <p className="text-sm text-slate-400 mt-2">
                          Vigência: {formatarData(escala.vigencia_inicio)} até{" "}
                          {escala.vigencia_fim
                            ? formatarData(escala.vigencia_fim)
                            : "sem data final"}
                        </p>

                        {escala.observacoes && (
                          <p className="text-sm text-slate-500 mt-1">{escala.observacoes}</p>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row flex-wrap gap-2 w-full md:w-auto shrink-0">
                        {escala.tipo === "semanal" && (
                          <button
                            type="button"
                            onClick={() => {
                              setEscalaSelecionadaId(String(escala.id));
                              limparFormularioDia();
                              setMensagem("");
                              setErro("");
                              document.getElementById("montar-escala")?.scrollIntoView({
                                behavior: "smooth",
                                block: "start",
                              });
                            }}
                            className="flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium bg-blue-600 hover:bg-blue-500 text-white"
                          >
                            <CalendarCheck2 className="w-4 h-4" />
                            Montar escala
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => alterarStatusEscala(escala)}
                          disabled={alterandoId === escala.id}
                          className="flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 disabled:opacity-50"
                        >
                          {alterandoId === escala.id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Power className="w-4 h-4" />
                          )}
                          {escala.ativo ? "Desativar escala" : "Ativar escala"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* MONTAGEM DA ESCALA SEMANAL */}
          <section
            id="montar-escala"
            className="scroll-mt-6 bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="bg-blue-500/10 p-2 rounded-lg">
                <ClipboardList className="w-4 h-4 text-blue-400" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Montar escala semanal</h2>
                <p className="text-sm text-slate-400">
                  Associe os funcionários aos dias e turnos de trabalho ou registre folgas.
                </p>
              </div>
            </div>

            <div>
              <label className={labelClass}>Selecione a escala *</label>
              <select
                value={escalaSelecionadaId}
                onChange={(e) => {
                  setEscalaSelecionadaId(e.target.value);
                  limparFormularioDia();
                  setMensagem("");
                  setErro("");
                }}
                className={inputClass}
              >
                <option value="">Selecione uma escala semanal</option>
                {escalas
                  .filter((item) => item.tipo === "semanal")
                  .map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.nome}{item.ativo ? "" : " (inativa)"}
                    </option>
                  ))}
              </select>
            </div>

            {!escalaSelecionada ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 text-center text-slate-400">
                <CalendarDays className="w-9 h-9 mx-auto mb-3 opacity-50" />
                <p>Selecione ou crie uma escala semanal para começar.</p>
              </div>
            ) : escalaSelecionada.tipo !== "semanal" ? (
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">
                A montagem de escalas por datas específicas será disponibilizada em uma próxima etapa.
              </div>
            ) : !escalaSelecionada.ativo ? (
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-sm text-amber-200">
                Esta escala está desativada. Ative-a na lista acima para poder editar os lançamentos.
              </div>
            ) : (
              <>
                <form
                  id="form-dia-escala"
                  onSubmit={salvarDiaEscala}
                  className="scroll-mt-6 rounded-lg border border-slate-800 bg-slate-950 p-3 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-white">
                        {diaEditandoId ? "Editar lançamento" : "Adicionar à escala"}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        Escala: {escalaSelecionada.nome}
                      </p>
                    </div>

                    {diaEditandoId && (
                      <button
                        type="button"
                        onClick={limparFormularioDia}
                        className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-white"
                      >
                        <X className="w-4 h-4" />
                        Cancelar edição
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="min-w-0">
                      <label className={labelClass}>Funcionário *</label>
                      <select
                        value={diaFuncionario}
                        onChange={(e) => setDiaFuncionario(e.target.value)}
                        required
                        className={inputClass}
                      >
                        <option value="">Selecione o funcionário</option>
                        {funcionariosAtivos.map((item) => (
                          <option key={item.profile_id} value={item.profile_id}>
                            {item.nome} — {nomeFuncao(item.funcao)}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="min-w-0">
                      <label className={labelClass}>Dia da semana *</label>
                      <select
                        value={diaSemana}
                        onChange={(e) => setDiaSemana(e.target.value)}
                        className={inputClass}
                      >
                        {diasSemana.map((dia) => (
                          <option key={dia.valor} value={dia.valor}>
                            {dia.nome}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="min-w-0">
                      <label className={labelClass}>Tipo de lançamento *</label>
                      <select
                        value={diaTipo}
                        onChange={(e) => setDiaTipo(e.target.value as "trabalho" | "folga")}
                        className={inputClass}
                      >
                        <option value="trabalho">Dia de trabalho</option>
                        <option value="folga">Folga</option>
                      </select>
                    </div>

                    {diaTipo === "trabalho" && (
                      <div className="min-w-0">
                        <label className={labelClass}>Turno *</label>
                        <select
                          value={diaTurno}
                          onChange={(e) => setDiaTurno(e.target.value)}
                          required
                          className={inputClass}
                        >
                          <option value="">Selecione o turno</option>
                          {turnosDisponiveis.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.nome} ({item.hora_inicio.slice(0, 5)}–{item.hora_fim.slice(0, 5)})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    <div className="min-w-0 md:col-span-2">
                      <label className={labelClass}>Observações</label>
                      <input
                        value={diaObservacoes}
                        onChange={(e) => setDiaObservacoes(e.target.value)}
                        placeholder={
                          diaTipo === "folga"
                            ? "Ex.: Folga semanal"
                            : "Observações opcionais"
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-5 space-y-3">
                    <button
                      type="submit"
                      disabled={salvando || funcionariosAtivos.length === 0}
                      className={buttonClass}
                    >
                      {salvando ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : diaEditandoId ? (
                        <Save className="w-4 h-4" />
                      ) : (
                        <Plus className="w-4 h-4" />
                      )}
                      {salvando
                        ? "Salvando..."
                        : diaEditandoId
                          ? "Salvar alterações"
                          : "Adicionar à escala"}
                    </button>

                    {funcionariosAtivos.length === 0 && (
                      <p className="text-sm text-amber-300">
                        Cadastre ou ative pelo menos um funcionário para montar a escala.
                      </p>
                    )}
                  </div>
                </form>

                {/* QUADRO SEMANAL DETALHADO */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-white">Quadro semanal detalhado</h3>
                      <p className="text-sm text-slate-400">
                        Edite ou remova os lançamentos de cada dia.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={carregarDados}
                      className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                      title="Atualizar"
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>

                  {diasDaEscala.length === 0 ? (
                    <div className="text-center py-10 rounded-xl border border-slate-800 bg-slate-950 text-slate-400">
                      <CalendarCheck2 className="w-9 h-9 mx-auto mb-3 opacity-50" />
                      <p>Nenhum funcionário foi associado a esta escala ainda.</p>
                      <p className="text-sm mt-1">
                        Use o formulário acima para adicionar os primeiros dias.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {diasSemana.map((dia) => {
                        const lancamentos = diasDaEscala
                          .filter((item) => item.dia_semana === dia.valor)
                          .sort((a, b) => {
                            const nomeA =
                              funcionarios.find((f) => f.profile_id === a.funcionario_id)?.nome ?? "";
                            const nomeB =
                              funcionarios.find((f) => f.profile_id === b.funcionario_id)?.nome ?? "";
                            return nomeA.localeCompare(nomeB);
                          });

                        if (lancamentos.length === 0) return null;

                        return (
                          <div
                            key={dia.valor}
                            className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden"
                          >
                            <div className="px-4 py-3 bg-slate-800/60 flex items-center justify-between">
                              <h4 className="font-semibold text-white">{dia.nome}</h4>
                              <span className="text-xs text-slate-400">
                                {lancamentos.length}{" "}
                                {lancamentos.length === 1 ? "lançamento" : "lançamentos"}
                              </span>
                            </div>

                            <div className="divide-y divide-slate-800">
                              {lancamentos.map((item) => {
                                const funcionario = funcionarios.find(
                                  (f) => f.profile_id === item.funcionario_id
                                );
                                const turno = turnos.find((t) => t.id === item.turno_id);
                                const eFolga = item.tipo_lancamento === "folga";
                                const inicio = item.hora_inicio_override?.slice(0, 5) ?? turno?.hora_inicio.slice(0, 5);
                                const fim = item.hora_fim_override?.slice(0, 5) ?? turno?.hora_fim.slice(0, 5);

                                return (
                                  <div
                                    key={item.id}
                                    className="px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                                  >
                                    <div className="flex min-w-0 items-center gap-2">
                                      {eFolga ? (
                                        <Coffee className="h-4 w-4 shrink-0 text-amber-300" />
                                      ) : (
                                        <UserRound className="h-4 w-4 shrink-0 text-blue-300" />
                                      )}
                                      <div className="flex min-w-0 flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                        <span className="font-medium text-sm text-white">
                                          {funcionario?.nome ?? "Funcionário não localizado"}
                                        </span>
                                        {funcionario && (
                                          <span className="text-xs text-slate-500">{nomeFuncao(funcionario.funcao)}</span>
                                        )}
                                        <span className={`text-xs ${eFolga ? "text-amber-300" : "text-slate-300"}`}>
                                          {eFolga ? "Folga" : inicio && fim ? `${inicio} às ${fim}` : turno?.nome ?? "Turno não localizado"}
                                        </span>
                                        {item.observacoes && (
                                          <span className="w-full text-xs text-slate-500">{item.observacoes}</span>
                                        )}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-2 self-end sm:self-auto">
                                      <span
                                        className={`text-xs px-2 py-1 rounded-full border ${
                                          eFolga
                                            ? "bg-amber-500/10 text-amber-300 border-amber-500/20"
                                            : "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                                        }`}
                                      >
                                        {eFolga ? "Folga" : "Trabalho"}
                                      </span>

                                      <button
                                        type="button"
                                        onClick={() => editarDia(item)}
                                        className="p-2 rounded-lg text-blue-300 hover:bg-blue-500/10"
                                        title="Editar lançamento"
                                      >
                                        <Pencil className="w-4 h-4" />
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => excluirDiaEscala(item)}
                                        disabled={alterandoId === item.id}
                                        className="p-2 rounded-lg text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                                        title="Excluir lançamento"
                                      >
                                        {alterandoId === item.id ? (
                                          <Loader2 className="w-4 h-4 animate-spin" />
                                        ) : (
                                          <Trash2 className="w-4 h-4" />
                                        )}
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {/* ABA HISTÓRICO */}
      {aba === "historico" && (
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-lg font-semibold">Histórico de alterações</h2>
              <p className="text-sm text-slate-400 mt-1">
                Registro das alterações realizadas nas escalas.
              </p>
            </div>
            <button
              type="button"
              onClick={carregarDados}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              title="Atualizar"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {historico.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <History className="w-10 h-10 mx-auto mb-3 opacity-50" />
              <p>Nenhuma alteração registrada até o momento.</p>
              <p className="text-sm mt-1">
                As próximas alterações nas escalas aparecerão aqui.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {historico.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-4"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs px-2 py-1 rounded-full border ${
                        item.acao === "INSERT"
                          ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                          : item.acao === "DELETE"
                            ? "bg-red-500/10 text-red-300 border-red-500/20"
                            : "bg-blue-500/10 text-blue-300 border-blue-500/20"
                      }`}
                    >
                      {item.acao === "INSERT"
                        ? "Criação"
                        : item.acao === "UPDATE"
                          ? "Alteração"
                          : "Exclusão"}
                    </span>
                    <span className="text-xs text-slate-400">
                      {item.entidade === "escala" ? "Escala" : "Dia da escala"}
                    </span>
                    <span className="text-xs text-slate-500 ml-auto">
                      {formatarDataHora(item.created_at)}
                    </span>
                  </div>

                  <p className="text-sm text-slate-300 mt-3 break-words">
                    {String(
                      item.dados?.nome ??
                      item.dados?.tipo_lancamento ??
                      "Registro atualizado"
                    )}
                  </p>

                  <p className="text-xs text-slate-500 mt-1">
                    Responsável: {item.autor_nome ?? "Responsável não identificado"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
