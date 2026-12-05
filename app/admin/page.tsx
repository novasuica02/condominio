
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import {
  Building2,
  Users,
  Layers,
  Clock,
  CalendarCheck,
  CalendarDays,
  Wrench,
  Settings,
  Megaphone,
  ChevronRight,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

const opcoesGestao = [
  {
    titulo: "Condomínio",
    descricao: "Dados do condomínio",
    href: "/admin/condominio",
    icone: Building2,
  },
  {
    titulo: "Moradores",
    descricao: "Moradores e cargos",
    href: "/admin/moradores",
    icone: Users,
  },
  {
    titulo: "Áreas Comuns",
    descricao: "Cadastro e gestão",
    href: "/admin/areas-comuns",
    icone: Layers,
  },
  {
    titulo: "Horários",
    descricao: "Horários e períodos",
    href: "/admin/periodos",
    icone: Clock,
  },
  {
    titulo: "Reservas",
    descricao: "Gestão de reservas",
    href: "/admin/reservas",
    icone: CalendarCheck,
  },
  {
    titulo: "Agenda",
    descricao: "Eventos e atividades",
    href: "/admin/agenda",
    icone: CalendarDays,
  },
  {
    titulo: "Prestadores",
    descricao: "Prestadores de serviços",
    href: "/prestadores",
    icone: Wrench,
  },
  {
    titulo: "Portaria",
    descricao: "Equipe, turnos e escalas",
    href: "/portaria/gestao",
    icone: ShieldCheck,
  },
  {
    titulo: "Mural de Avisos",
    descricao: "Publicações e avisos",
    href: "/avisos",
    icone: Megaphone,
  },
  {
    titulo: "Configurações",
    descricao: "Regras do condomínio",
    href: "/admin/configuracoes",
    icone: Settings,
  },
];

export default function AdminPage() {
  return (
    <Suspense fallback={<CarregandoGestao />}>
      <AdminConteudo />
    </Suspense>
  );
}

function CarregandoGestao() {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center text-slate-300">
      Carregando gestão do condomínio...
    </div>
  );
}

async function AdminConteudo() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const { data: perfil } = await supabase
    .from("profiles")
    .select("role, condominio_id")
    .eq("id", user.id)
    .single();

  if (!perfil || !["sindico", "subsindico"].includes(perfil.role)) {
    redirect("/protected");
  }

  return (
    <div className="flex-1 w-full flex flex-col items-center px-3 py-4 sm:p-6 lg:p-8 bg-slate-900 min-h-screen">
      <div className="w-full max-w-6xl flex flex-col gap-4 sm:gap-5">
        <Header />

        <div className="flex items-center gap-3 bg-slate-800 px-4 py-4 sm:px-5 rounded-xl border border-slate-700 shadow-sm">
          <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 shrink-0">
            <ShieldAlert size={21} />
          </div>

          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-white leading-tight">
              Gestão do Condomínio
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Administração e configurações
            </p>
          </div>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2 sm:gap-3">
          {opcoesGestao.map((opcao) => {
            const Icone = opcao.icone;

            return (
              <Link
                key={opcao.href}
                href={opcao.href}
                className="group flex flex-col min-w-0 min-h-[108px] sm:min-h-[124px] bg-slate-800 border border-slate-700 rounded-xl p-2.5 sm:p-3.5 hover:border-blue-500/60 hover:bg-slate-800/80 active:scale-[0.98] transition-all"
              >
                <div className="flex items-center justify-between gap-1">
                  <div className="p-1.5 sm:p-2 rounded-lg bg-blue-500/10 text-blue-400 group-hover:bg-blue-500/20 transition-colors">
                    <Icone size={18} />
                  </div>

                  <ChevronRight
                    size={14}
                    className="text-slate-600 group-hover:text-blue-400 transition-all shrink-0"
                  />
                </div>

                <div className="mt-2">
                  <h2 className="text-xs sm:text-sm font-semibold leading-tight text-white break-words">
                    {opcao.titulo}
                  </h2>

                  <p className="text-[10px] sm:text-xs text-slate-400 leading-snug mt-1">
                    {opcao.descricao}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
