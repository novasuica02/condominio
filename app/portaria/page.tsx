
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import Header from "@/components/Header";
import {
  UserRoundPlus,
  Settings,
  ArrowRight,
  LockKeyhole,
  BookOpen,
  Package,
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
  const morador = profile.role === "morador";

  // Controle de acesso à página.
  if (!administrador && !funcionario && !morador) {
    redirect("/");
  }

  // Funcionários sem perfil administrativo vão direto ao painel operacional.
  if (funcionario && !administrador && !morador) {
    redirect("/portaria/painel");
  }

  return (
    <div className="flex-1 w-full flex flex-col items-center p-4 md:p-8 bg-slate-900 min-h-screen text-white">
      <div className="w-full max-w-4xl flex flex-col gap-5">

        <Header showBackButton backText="Menu" />

        {/* Título e descrição */}
        <div className="border-b border-slate-700 pb-4">
          <h1 className="text-xl sm:text-2xl font-bold text-white">
            Portaria
          </h1>

          <p className="text-sm text-slate-400 mt-1">
            Controle de acessos e movimentações do condomínio.
          </p>
        </div>

        {/* Opções da Portaria */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Liberação de acesso */}
          {(morador || administrador) && (
            <Link
              href="/portaria/autorizacoes"
              className="group bg-slate-800 border border-slate-700 hover:border-emerald-500 rounded-xl p-5 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="bg-emerald-500/10 rounded-lg p-3">
                  <UserRoundPlus className="w-6 h-6 text-emerald-400" />
                </div>

                <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
              </div>

              <h2 className="text-base font-bold mb-2">
                Liberação de acesso
              </h2>

              <p className="text-sm text-slate-400 leading-relaxed">
                Cadastrar visitantes e prestadores, gerar autorizações,
                consultar QR Codes e acompanhar os acessos autorizados.
              </p>
            </Link>
          )}

          {/* Encomendas */}
          {(administrador || funcionario) && (
            <Link
              href="/portaria/entregas"
              className="group bg-slate-800 border border-slate-700 hover:border-amber-500 rounded-xl p-5 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="bg-amber-500/10 rounded-lg p-3">
                  <Package className="w-6 h-6 text-amber-400" />
                </div>

                <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
              </div>

              <h2 className="text-base font-bold mb-2">
                Encomendas
              </h2>

              <p className="text-sm text-slate-400 leading-relaxed">
                Registrar o recebimento de encomendas, identificar o
                destinatário, anexar fotos e acompanhar as entregas disponíveis
                para retirada.
              </p>
            </Link>
          )}

          {/* Administração */}
          {administrador && (
            <Link
              href="/portaria/gestao"
              className="group bg-slate-800 border border-slate-700 hover:border-amber-500 rounded-xl p-5 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="bg-amber-500/10 rounded-lg p-3">
                  <Settings className="w-6 h-6 text-amber-400" />
                </div>

                <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
              </div>

              <h2 className="text-base font-bold mb-2">
                Administração
              </h2>

              <p className="text-sm text-slate-400 leading-relaxed">
                Gerenciar funcionários, acompanhar movimentações e
                supervisionar as operações da portaria.
              </p>
            </Link>
          )}

          {/* Manual do Porteiro */}
          <Link
            href="/ajuda/porteiro"
            className="group bg-slate-800 border border-slate-700 hover:border-sky-500 rounded-xl p-5 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="bg-sky-500/10 rounded-lg p-3">
                <BookOpen className="w-6 h-6 text-sky-400" />
              </div>

              <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-1 transition-all" />
            </div>

            <h2 className="text-base font-bold mb-2">
              Manual do Porteiro
            </h2>

            <p className="text-sm text-slate-400 leading-relaxed">
              Consulte as orientações para validar QR Codes, registrar
              entradas e saídas e utilizar o painel operacional.
            </p>
          </Link>

        </div>
      </div>
    </div>
  );
}
