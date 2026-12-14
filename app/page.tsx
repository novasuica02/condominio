
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import { UltimoAviso } from "./ultimo-aviso";
import AcessosPrincipais from "./acessos-principais";
import {
  Phone,
  Building2,
  ArrowRight,
  ShieldCheck,
  FileText,
} from "lucide-react";

const VERSAO_POLITICA = "1.0";

async function UserStatus() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  return (
    <Link href={data?.user ? "/protected" : "/auth/login"}>
      <Button className="bg-blue-600 hover:bg-blue-500 text-white px-6 h-10">
        {data?.user ? "Acessar Painel" : "Fazer Login"}
        <ArrowRight className="ml-2 h-4 w-4" />
      </Button>
    </Link>
  );
}

async function AvisoPrivacidade() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Visitantes podem consultar a política, mas não precisam registrar ciência.
  if (!user) {
    return (
      <Link
        href="/privacidade"
        className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-blue-400/30 bg-gradient-to-r from-[#192e4b] to-[#10213a] p-4 sm:px-6 transition-all hover:border-blue-400/60"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 shrink-0 rounded-lg bg-blue-400/10 flex items-center justify-center">
            <FileText className="h-5 w-5 text-blue-300" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-white">
              Política de Privacidade
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Saiba como o INDOOR trata e protege seus dados pessoais.
            </p>
          </div>
        </div>

        <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-blue-300 group-hover:gap-3 transition-all">
          Consultar política <ArrowRight className="h-4 w-4" />
        </span>
      </Link>
    );
  }

  // Identifica o condomínio do usuário.
  const { data: perfil, error: perfilError } = await supabase
    .from("profiles")
    .select("condominio_id")
    .eq("id", user.id)
    .maybeSingle();

  if (perfilError) {
    console.error("Erro ao consultar condomínio do usuário:", perfilError);
    return null;
  }

  if (!perfil?.condominio_id) {
    return (
      <Link
        href="/privacidade"
        className="flex items-center justify-between gap-3 rounded-xl border border-blue-400/30 bg-[#12233c]/80 p-4"
      >
        <span className="text-sm text-slate-300">
          Consulte nossa Política de Privacidade.
        </span>
        <ArrowRight className="h-4 w-4 text-blue-300 shrink-0" />
      </Link>
    );
  }

  // Verifica se o usuário já registrou ciência da versão atual.
  const { data: aceite, error: aceiteError } = await supabase
    .from("aceites_politica_privacidade")
    .select("id")
    .eq("usuario_id", user.id)
    .eq("versao_politica", VERSAO_POLITICA)
    .maybeSingle();

  if (aceiteError) {
    console.error("Erro ao consultar ciência da política:", aceiteError);
    return null;
  }

  // Se já registrou ciência desta versão, não exibe o aviso.
  if (aceite) return null;

  return (
    <section className="rounded-xl border border-amber-400/50 bg-gradient-to-r from-[#192e4b] to-[#10213a] p-4 sm:px-6 sm:py-5 shadow-lg shadow-black/10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 shrink-0 rounded-lg bg-amber-400/10 flex items-center justify-center">
            <ShieldCheck className="h-6 w-6 text-amber-400" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold text-white">
                Política de Privacidade
              </h2>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 px-2 py-1 rounded-full">
                Ciência pendente
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
              Disponibilizamos nossa Política de Privacidade com informações
              sobre o tratamento e a proteção dos seus dados pessoais.
              Consulte o documento e registre sua ciência.
            </p>

            <Link
              href="/privacidade"
              className="inline-flex items-center gap-1.5 mt-2 text-sm font-semibold text-amber-400 hover:text-amber-300 transition-colors"
            >
              <FileText className="h-4 w-4" />
              Ler Política de Privacidade
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-[#081426] text-white">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-2">
        <Header showBackButton={false} />
      </div>

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-1 pb-6 flex flex-col gap-7">

        {/* AVISO DE PRIVACIDADE - PRIMEIRO CONTEÚDO DA PÁGINA */}
        <Suspense fallback={null}>
          <AvisoPrivacidade />
        </Suspense>

        {/* APRESENTAÇÃO E ACESSOS PRINCIPAIS */}
        <section className="relative overflow-hidden rounded-2xl border border-blue-400/20 bg-gradient-to-br from-[#142a4b] via-[#0d1e37] to-[#081426] shadow-xl">
          <div className="absolute -top-32 -right-20 w-80 h-80 rounded-full bg-blue-500/10 blur-3xl" />
          <div className="absolute bottom-0 left-1/3 w-64 h-32 rounded-full bg-amber-400/5 blur-3xl" />

          <div className="relative grid grid-cols-1 lg:grid-cols-[0.78fr_1.22fr] gap-3 lg:gap-2 p-5 sm:p-7 lg:p-7">

            {/* COLUNA ESQUERDA */}
            <div className="flex flex-col justify-center min-w-0">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight leading-tight">
                  Seu condomínio.
                </h1>

                <Image
                  src="/logo-indoor.png"
                  alt="INDOOR - Gestão Condominial"
                  width={700}
                  height={470}
                  priority
                  className="w-[90px] sm:w-[105px] h-auto object-contain"
                />
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold tracking-tight text-blue-400 mt-1 leading-tight">
                Mais conectado.
              </h2>

              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-[590px]">
                Tecnologia para simplificar a rotina,
                <br className="hidden sm:block" />
                aproximar moradores e administração e deixar
                <br className="hidden sm:block" />
                tudo o que acontece no condomínio ao alcance de todos.
              </p>

              <div className="mt-5 flex flex-col sm:flex-row gap-2">
                <Suspense fallback={<Button disabled>Carregando...</Button>}>
                  <UserStatus />
                </Suspense>

                <Link href="/auth/sign-up">
                  <Button
                    variant="outline"
                    className="w-full h-10 px-6 border-slate-500 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                  >
                    Criar minha conta
                  </Button>
                </Link>
              </div>

              <div className="mt-4 flex items-center gap-2 text-xs sm:text-sm text-slate-400">
                <ShieldCheck className="h-4 w-4 shrink-0 text-amber-400" />
                Praticidade, comunicação e informação em um só lugar.
              </div>
            </div>

            {/* COLUNA DIREITA: ACESSOS PRINCIPAIS */}
            <div className="flex flex-col justify-center min-w-0 lg:border-l lg:border-slate-600/40 lg:pl-0">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-7 h-1 rounded-full bg-amber-400" />
                <span className="text-xs font-bold tracking-[0.18em] uppercase text-amber-400">
                  Acessos principais
                </span>
              </div>

              <AcessosPrincipais />

              <p className="text-[11px] text-slate-500 mt-3 text-center">
                Clique em uma opção para conhecer a funcionalidade.
              </p>
            </div>
          </div>
        </section>

        {/* TELEFONES ÚTEIS */}
        <Link
          href="/telefones-uteis"
          className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-400/20 bg-gradient-to-r from-[#192e4b] to-[#10213a] p-4 sm:px-6 transition-all hover:border-amber-400/50"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 shrink-0 rounded-lg bg-amber-400/10 flex items-center justify-center">
              <Phone className="h-5 w-5 text-amber-400" />
            </div>

            <div>
              <h3 className="text-base font-semibold text-white">
                Telefones úteis
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Emergências, serviços e contatos importantes.
              </p>
            </div>
          </div>

          <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-amber-400 group-hover:gap-3 transition-all">
            Consultar contatos <ArrowRight className="h-4 w-4" />
          </span>
        </Link>

        {/* ÚLTIMAS NOVIDADES */}
        <section>
          <div className="mb-4">
            <div className="flex items-center gap-2 mb-1.5">
              <span className="w-7 h-1 rounded-full bg-amber-400" />
              <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-amber-400">
                Fique por dentro
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-bold text-white">
              Últimas novidades
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Confira os avisos mais recentes da administração.
            </p>
          </div>

          <div className="rounded-xl border border-slate-700/80 bg-[#12233c]/80 p-4 sm:p-5">
            <Suspense
              fallback={
                <div className="text-slate-500 py-8 text-center animate-pulse">
                  Buscando último aviso...
                </div>
              }
            >
              <UltimoAviso />
            </Suspense>
          </div>
        </section>

        {/* RODAPÉ */}
        <footer className="border-t border-slate-700/70 pt-5 pb-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-center sm:text-left">
              <p className="text-sm font-semibold text-white">
                INDOOR
                <span className="text-slate-500 font-normal">
                  {" "}· Gestão Condominial
                </span>
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Tecnologia para uma convivência melhor.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Building2 className="h-4 w-4 text-amber-400" />
              Desenvolvido por EASIER
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
