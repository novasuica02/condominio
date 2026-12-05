
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Megaphone,
  Wrench,
  ClipboardList,
  CalendarDays,
  FileText,
  Phone,
  Building2,
  Users,
  History,
  ArrowRight,
  X,
  ShieldCheck,
  ShoppingBag,
  DoorOpen,
  Video,
} from "lucide-react";

const acessos = [
  {
    titulo: "Mural de Avisos",
    descricao:
      "Um espaço para acompanhar os avisos e informações importantes publicados pela administração. Fique por dentro das novidades e de tudo o que acontece no condomínio.",
    icon: Megaphone,
    cor: "text-amber-400",
    fundo: "bg-amber-400/10",
    emDesenvolvimento: false,
  },
  {
    titulo: "Profissionais Indicados",
    descricao:
      "Consulte contatos de profissionais e prestadores de serviços indicados para atender às necessidades dos moradores. Entre em contato diretamente com o profissional de sua preferência.",
    icon: Wrench,
    cor: "text-blue-400",
    fundo: "bg-blue-500/15",
    emDesenvolvimento: false,
  },
  {
    titulo: "Meus chamados",
    descricao:
      "Acompanhe suas solicitações já realizadas, consulte o andamento dos serviços, veja as atualizações dos responsáveis e confira os registros e anexos relacionados a cada chamado.",
    icon: ClipboardList,
    cor: "text-cyan-400",
    fundo: "bg-cyan-500/10",
    emDesenvolvimento: false,
  },
  {
    titulo: "Áreas Comuns",
    subtitulo: "Agenda e Reservas",
    descricao:
      "Consulte a agenda de utilização dos espaços compartilhados do condomínio e solicite reservas de ambientes e áreas comuns, respeitando as regras e os horários definidos pela administração.",
    icon: CalendarDays,
    cor: "text-emerald-400",
    fundo: "bg-emerald-500/10",
    emDesenvolvimento: false,
  },
  {
    titulo: "Classificados",
    descricao:
      "Um espaço para os moradores anunciarem produtos, divulgarem oportunidades e compartilharem ofertas de compra, venda ou outros interesses com a comunidade do condomínio.",
    icon: ShoppingBag,
    cor: "text-pink-400",
    fundo: "bg-pink-500/10",
    emDesenvolvimento: false,
  },
  {
    titulo: "Documentos",
    descricao:
      "Tenha acesso facilitado aos documentos disponibilizados pelo condomínio, como regulamentos, comunicados oficiais, orientações e outros arquivos importantes.",
    icon: FileText,
    cor: "text-violet-400",
    fundo: "bg-violet-500/10",
    emDesenvolvimento: false,
  },
  {
    titulo: "Telefones úteis",
    descricao:
      "Consulte rapidamente contatos importantes, serviços de emergência, prestadores e outros telefones úteis para o dia a dia do condomínio.",
    icon: Phone,
    cor: "text-amber-300",
    fundo: "bg-amber-400/10",
    emDesenvolvimento: false,
  },
  {
    titulo: "Informações do condomínio",
    descricao:
      "Consulte informações gerais do condomínio, orientações para moradores e dados importantes para facilitar a convivência e a comunicação com a administração.",
    icon: Building2,
    cor: "text-sky-400",
    fundo: "bg-sky-500/10",
    emDesenvolvimento: false,
  },
  {
    titulo: "Prestadores",
    descricao:
      "Consulte informações sobre os prestadores de serviços vinculados ao condomínio e facilite a identificação dos responsáveis pelos atendimentos e manutenções.",
    icon: Users,
    cor: "text-orange-400",
    fundo: "bg-orange-500/10",
    emDesenvolvimento: false,
  },
  {
    titulo: "Histórico",
    descricao:
      "Consulte registros e movimentações para acompanhar o histórico das atividades e solicitações realizadas no condomínio, mantendo as informações organizadas e acessíveis.",
    icon: History,
    cor: "text-indigo-400",
    fundo: "bg-indigo-500/10",
    emDesenvolvimento: false,
  },
  {
    titulo: "Portaria",
    descricao:
      "Um módulo para modernizar a rotina da portaria, reunindo cadastro e autorização de visitantes, registro de entradas e saídas, controle de entregas e encomendas e histórico das movimentações. Os moradores poderão receber avisos sobre encomendas destinadas às suas unidades.",
    icon: DoorOpen,
    cor: "text-teal-400",
    fundo: "bg-teal-500/10",
    emDesenvolvimento: false,
    rota: "/portaria",
  },
  {
    titulo: "Câmeras Online",
    descricao:
      "Acesse as câmeras autorizadas do condomínio diretamente pela plataforma INDOOR. Uma funcionalidade planejada para facilitar o monitoramento das áreas comuns, respeitando as permissões de acesso e as regras de segurança e privacidade.",
    icon: Video,
    cor: "text-rose-400",
    fundo: "bg-rose-500/10",
    emDesenvolvimento: true,
  },
];

export default function AcessosPrincipais() {
  const [selecionado, setSelecionado] = useState<
    (typeof acessos)[number] | null
  >(null);

  const IconeSelecionado = selecionado?.icon;

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {acessos.map((acesso) => {
          const Icon = acesso.icon;

          return (
            <button
              key={acesso.titulo}
              type="button"
              onClick={() => setSelecionado(acesso)}
              className="group flex flex-col justify-between text-left min-h-[76px] sm:min-h-[82px] rounded-xl border border-slate-600/60 bg-[#12233c]/90 p-2.5 sm:p-3 transition-all duration-200 hover:border-amber-400/50 hover:bg-[#192e4b] hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <div className="flex items-start justify-between gap-1">
                <div
                  className={`w-8 h-8 rounded-lg ${acesso.fundo} flex items-center justify-center`}
                >
                  <Icon className={`h-4 w-4 ${acesso.cor}`} />
                </div>

                {acesso.emDesenvolvimento && (
                  <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-1.5 py-0.5 text-[8px] font-semibold text-amber-300">
                    Em breve
                  </span>
                )}
              </div>

              <div className="flex items-end justify-between gap-1 mt-2">
                <div className="min-w-0">
                  <h3 className="text-[11px] sm:text-xs font-semibold text-white leading-tight">
                    {acesso.titulo}
                  </h3>

                  {acesso.subtitulo && (
                    <p className="text-[9px] sm:text-[10px] text-slate-400 mt-0.5">
                      {acesso.subtitulo}
                    </p>
                  )}
                </div>

                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-500 group-hover:text-amber-400 transition-all group-hover:translate-x-0.5" />
              </div>
            </button>
          );
        })}
      </div>

      {selecionado && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setSelecionado(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="acesso-titulo"
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-blue-400/25 bg-gradient-to-br from-[#172d4c] via-[#10213a] to-[#081426] shadow-2xl"
          >
            <div className="absolute -top-16 -right-12 h-40 w-40 rounded-full bg-blue-500/10 blur-3xl" />

            <div className="relative p-6 sm:p-7">
              <button
                type="button"
                onClick={() => setSelecionado(null)}
                aria-label="Fechar explicação"
                className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>

              {IconeSelecionado && (
                <div
                  className={`mb-4 flex h-14 w-14 items-center justify-center rounded-xl ${selecionado.fundo}`}
                >
                  <IconeSelecionado
                    className={`h-7 w-7 ${selecionado.cor}`}
                  />
                </div>
              )}

              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-amber-400">
                Conheça a INDOOR
              </span>

              <h2
                id="acesso-titulo"
                className="mt-2 pr-7 text-2xl font-bold text-white"
              >
                {selecionado.titulo}
              </h2>

              {selecionado.subtitulo && (
                <p className="mt-1 text-sm font-medium text-blue-300">
                  {selecionado.subtitulo}
                </p>
              )}

              {selecionado.emDesenvolvimento && (
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-xs font-semibold text-amber-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  Em desenvolvimento
                </span>
              )}

              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {selecionado.descricao}
              </p>

              {selecionado.emDesenvolvimento ? (
                <div className="mt-5 rounded-xl border border-amber-400/20 bg-amber-400/5 p-3 text-center">
                  <p className="text-sm font-semibold text-amber-300">
                    Esta funcionalidade está em desenvolvimento.
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Em breve, mais novidades na plataforma INDOOR!
                  </p>
                </div>
              ) : (
                <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-amber-400" />
                  Acesso conforme o perfil e as permissões do usuário.
                </div>
              )}

              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setSelecionado(null)}
                  className="h-11 rounded-lg border border-slate-500/60 bg-white/5 px-5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
                >
                  {selecionado.emDesenvolvimento ? "Fechar" : "Voltar"}
                </button>

                {!selecionado.emDesenvolvimento && (
                  <Link
                    href={selecionado.rota ?? "/auth/login"}
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-500"
                  >
                    Acessar plataforma
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
