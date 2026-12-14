
"use client";

import { useState, type FormEvent } from "react";

const CORES_PADRAO = {
  cor_fundo: "#020617",
  cor_cards: "#0f172a",
  cor_botoes: "#2563eb",
  cor_destaque: "#3b82f6",
  cor_texto: "#ffffff",
  cor_texto_secundario: "#94a3b8",
};

type Cores = typeof CORES_PADRAO;

const CAMPOS_CORES: { chave: keyof Cores; nome: string; descricao: string }[] = [
  {
    chave: "cor_fundo",
    nome: "Fundo da aplicação",
    descricao: "Cor de fundo das páginas.",
  },
  {
    chave: "cor_cards",
    nome: "Fundo dos cartões",
    descricao: "Cor dos painéis, caixas e cartões.",
  },
  {
    chave: "cor_botoes",
    nome: "Botões",
    descricao: "Cor principal dos botões e ações.",
  },
  {
    chave: "cor_destaque",
    nome: "Cor de destaque",
    descricao: "Links, ícones e elementos destacados.",
  },
  {
    chave: "cor_texto",
    nome: "Texto principal",
    descricao: "Títulos e textos principais.",
  },
  {
    chave: "cor_texto_secundario",
    nome: "Texto secundário",
    descricao: "Descrições e informações auxiliares.",
  },
];

export default function NovoCondominioForm() {
  const [nome, setNome] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [endereco, setEndereco] = useState("");

  const [sindicoNome, setSindicoNome] = useState("");
  const [sindicoEmail, setSindicoEmail] = useState("");
  const [sindicoTelefone, setSindicoTelefone] = useState("");

  const [moradorPodeAlterarUnidade, setMoradorPodeAlterarUnidade] =
    useState(false);

  const [cores, setCores] = useState<Cores>({ ...CORES_PADRAO });

  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  function alterarCor(chave: keyof Cores, valor: string) {
    setCores((atual) => ({ ...atual, [chave]: valor }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setErro("");
    setSucesso("");
    setCarregando(true);

    try {
      const resposta = await fetch("/api/superadmin/condominios", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nome,
          cnpj,
          endereco,
          sindico_nome: sindicoNome,
          sindico_email: sindicoEmail,
          sindico_telefone: sindicoTelefone,
          morador_pode_alterar_unidade: moradorPodeAlterarUnidade,
          ...cores,
        }),
      });

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.erro || "Não foi possível cadastrar.");
      }

      setSucesso(
        `${resultado.mensagem} Código do condomínio: ${resultado.condominio_id}.`
      );

      setNome("");
      setCnpj("");
      setEndereco("");
      setSindicoNome("");
      setSindicoEmail("");
      setSindicoTelefone("");
      setMoradorPodeAlterarUnidade(false);
      setCores({ ...CORES_PADRAO });
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro inesperado ao cadastrar condomínio."
      );
    } finally {
      setCarregando(false);
    }
  }

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-blue-500";

  const labelClass = "mb-2 block text-sm font-medium text-slate-300";

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-8">
      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-lg font-semibold text-white">
          Dados do condomínio
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          Informações básicas para identificação do condomínio.
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <label className={labelClass}>Nome do condomínio *</label>
            <input
              className={inputClass}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex.: Residencial Jardim das Flores"
              required
              maxLength={150}
            />
          </div>

          <div>
            <label className={labelClass}>CNPJ</label>
            <input
              className={inputClass}
              value={cnpj}
              onChange={(e) => setCnpj(e.target.value)}
              placeholder="00.000.000/0000-00"
            />
          </div>

          <div>
            <label className={labelClass}>Endereço</label>
            <input
              className={inputClass}
              value={endereco}
              onChange={(e) => setEndereco(e.target.value)}
              placeholder="Endereço completo do condomínio"
              maxLength={300}
            />
          </div>

          <label className="flex items-start gap-3 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={moradorPodeAlterarUnidade}
              onChange={(e) =>
                setMoradorPodeAlterarUnidade(e.target.checked)
              }
              className="mt-1 h-4 w-4 accent-blue-500"
            />
            <span>
              Permitir que moradores alterem os dados de sua unidade.
            </span>
          </label>
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Personalização visual
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Escolha as cores que serão utilizadas neste condomínio.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setCores({ ...CORES_PADRAO })}
            className="rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-300 transition hover:bg-slate-800"
          >
            Restaurar padrão
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {CAMPOS_CORES.map((campo) => (
            <div
              key={campo.chave}
              className="rounded-lg border border-slate-800 bg-slate-950/50 p-4"
            >
              <label className="block text-sm font-medium text-white">
                {campo.nome}
              </label>
              <p className="mt-1 text-xs text-slate-400">
                {campo.descricao}
              </p>

              <div className="mt-3 flex items-center gap-3">
                <input
                  type="color"
                  value={cores[campo.chave]}
                  onChange={(e) =>
                    alterarCor(campo.chave, e.target.value)
                  }
                  aria-label={`Escolher ${campo.nome}`}
                  className="h-11 w-14 cursor-pointer rounded border border-slate-700 bg-transparent p-1"
                />
                <input
                  type="text"
                  value={cores[campo.chave]}
                  onChange={(e) =>
                    alterarCor(campo.chave, e.target.value)
                  }
                  pattern="^#[0-9A-Fa-f]{6}$"
                  title="Informe uma cor hexadecimal, por exemplo #2563eb"
                  aria-label={`Código hexadecimal de ${campo.nome}`}
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white outline-none focus:border-blue-500"
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8">
          <h3 className="mb-3 text-sm font-semibold text-white">
            Prévia do tema
          </h3>

          <div
            className="rounded-xl border p-5 transition-colors"
            style={{
              backgroundColor: cores.cor_fundo,
              borderColor: cores.cor_destaque,
              color: cores.cor_texto,
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-lg font-bold">
                  {nome.trim() || "Nome do condomínio"}
                </p>
                <p
                  className="mt-1 text-xs"
                  style={{ color: cores.cor_texto_secundario }}
                >
                  Painel principal
                </p>
              </div>

              <div
                className="rounded-lg px-3 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: cores.cor_destaque,
                  color: "#ffffff",
                }}
              >
                Destaque
              </div>
            </div>

            <div
              className="mt-5 rounded-lg border p-4"
              style={{
                backgroundColor: cores.cor_cards,
                borderColor: cores.cor_destaque,
              }}
            >
              <p className="font-semibold">Exemplo de cartão</p>
              <p
                className="mt-2 text-sm"
                style={{ color: cores.cor_texto_secundario }}
              >
                Aqui aparecerão informações e funcionalidades do condomínio.
              </p>

              <button
                type="button"
                className="mt-4 rounded-lg px-4 py-2 text-sm font-semibold"
                style={{
                  backgroundColor: cores.cor_botoes,
                  color: "#ffffff",
                }}
              >
                Exemplo de botão
              </button>
            </div>
          </div>

          <p className="mt-2 text-xs text-slate-500">
            A prévia demonstra como as cores serão aplicadas. A aplicação
            efetiva no sistema será feita na etapa de configuração do tema.
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-lg font-semibold text-white">
          Primeiro síndico
        </h2>

        <p className="mt-1 text-sm text-slate-400">
          O primeiro administrador do condomínio receberá um convite por
          e-mail para acessar a plataforma.
        </p>

        <div className="mt-6 space-y-5">
          <div>
            <label className={labelClass}>Nome completo *</label>
            <input
              className={inputClass}
              value={sindicoNome}
              onChange={(e) => setSindicoNome(e.target.value)}
              placeholder="Nome do síndico"
              required
              maxLength={150}
            />
          </div>

          <div>
            <label className={labelClass}>E-mail *</label>
            <input
              type="email"
              className={inputClass}
              value={sindicoEmail}
              onChange={(e) => setSindicoEmail(e.target.value)}
              placeholder="sindico@email.com"
              required
            />
          </div>

          <div>
            <label className={labelClass}>Telefone</label>
            <input
              type="tel"
              className={inputClass}
              value={sindicoTelefone}
              onChange={(e) => setSindicoTelefone(e.target.value)}
              placeholder="(00) 00000-0000"
            />
          </div>
        </div>
      </section>

      {erro && (
        <div className="rounded-lg border border-red-800 bg-red-950/40 p-4 text-sm text-red-300">
          {erro}
        </div>
      )}

      {sucesso && (
        <div className="rounded-lg border border-emerald-800 bg-emerald-950/40 p-4 text-sm text-emerald-300">
          {sucesso}
        </div>
      )}

      <button
        type="submit"
        disabled={carregando}
        className="w-full rounded-lg bg-blue-600 px-6 py-4 font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {carregando
          ? "Cadastrando condomínio..."
          : "Cadastrar condomínio e enviar convite"}
      </button>
    </form>
  );
}
