
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import {
  ShieldCheck,
  ClipboardList,
  Settings,
  ArrowRight,
  Building2,
  LockKeyhole,
} from "lucide-react";

export const instant = false;

export default async function PortariaPage() {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("nome, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    redirect("/");
  }

  const { data: condominioId, error: condominioError } =
    await supabase.rpc("current_condominio_id");

  if (condominioError || !condominioId) {
    return (
      <main className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-slate-800 border border-red-900/50 rounded-xl p-6 text-center">
          <LockKeyhole className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-white mb-2">
            Condomínio não identificado
          </h1>
          <p className="text-slate-400 text-sm">
            Não foi possível identificar o condomínio vinculado à sua sessão.
            Verifique seu cadastro ou entre em contato com a administração.
          </p>
        </div>
      </main>
    );
  }

  const { data: isAdmin, error: adminError } = await supabase.rpc(
    "is_admin_in_condominio",
    {
      p_condominio_id: condominioId,
    }
  );

  const { data: isFuncionario, error: funcionarioError } =
    await supabase.rpc("is_portaria_funcionario", {
      p_condominio_id: condominioId,
    });

  const administrador = !adminError && isAdmin === true;
  const funcionario = !funcionarioError && isFuncionario === true;

  if (!administrador && !funcionario) {
    redirect("/");
  }

  const primeiroNome = profile.nome?.split(" ")[0] || "Usuário";

  return (
    <div className="flex-1 w-full flex flex-col items-center p-4 md:p-12 bg-slate-900 min-h-screen text-white">
      <div className="w-full max-w-4xl flex flex-col gap-4">

        <Header showBackButton backText="Menu" />

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-700 pb-3">
          <div>
            <div className="flex items-center gap-2 text-blue-400 mb-1">
              <ShieldCheck className="w-4 h-4" />
              <span className="text-xs font-semibold tracking-wide">
                INDOOR · GESTÃO CONDOMINIAL
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-bold">
              Portaria
            </h1>

            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Controle de acessos e movimentações do condomínio.
            </p>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-2">
            <p className="text-[11px] text-slate-400">Usuário conectado</p>
            <p className="text-sm font-semibold">{primeiroNome}</p>
            <p className="text-[11px] text-blue-400 mt-0.5">
              {administrador ? "Administrador" : "Equipe da Portaria"}
            </p>
          </div>
        </div>

        <section className="bg-slate-800/70 border border-slate-700 rounded-xl p-4 flex items-center gap-3">
          <div className="bg-blue-500/10 rounded-lg p-2.5">
            <Building2 className="w-6 h-6 text-blue-400" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">
              Ambiente da Portaria
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Acesso protegido pelas permissões do condomínio.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-base font-bold mb-3">
            Áreas disponíveis
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

            {funcionario && (
              <Link
                href="/portaria/painel"
                className="group bg-slate-800 border border-slate-700 hover:border-blue-500 rounded-xl p-4 transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="bg-blue-500/10 rounded-lg p-2.5">
                    <ClipboardList className="w-6 h-6 text-blue-400" />
                  </div>

                  <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
                </div>

                <h3 className="text-base font-bold mb-1.5">
                  Painel operacional
                </h3>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Validar QR Codes, registrar visitantes, controlar entradas
                  e saídas e acompanhar solicitações de autorização.
                </p>

                <p className="text-blue-400 text-xs font-semibold mt-4">
                  Acessar painel →
                </p>
              </Link>
            )}

            {administrador && (
              <Link
                href="/portaria/gestao"
                className="group bg-slate-800 border border-slate-700 hover:border-amber-500 rounded-xl p-4 transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="bg-amber-500/10 rounded-lg p-2.5">
                    <Settings className="w-6 h-6 text-amber-400" />
                  </div>

                  <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
                </div>

                <h3 className="text-base font-bold mb-1.5">
                  Administração da portaria
                </h3>

                <p className="text-xs text-slate-400 leading-relaxed">
                  Gerenciar funcionários, acompanhar movimentações e
                  supervisionar as operações da portaria.
                </p>

                <p className="text-amber-400 text-xs font-semibold mt-4">
                  Acessar administração →
                </p>
              </Link>
            )}

          </div>
        </section>

        <footer className="text-center text-[11px] text-slate-500 pt-4 border-t border-slate-800">
          INDOOR · Sistema de Gestão Condominial
        </footer>
      </div>
    </div>
  );
}
