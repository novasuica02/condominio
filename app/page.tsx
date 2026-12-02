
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
} from "lucide-react";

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

export default function Home() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-[#081426] text-white">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-2">
        <Header showBackButton={false} />
      </div>

      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-1 pb-6 flex flex-col gap-7">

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
              Confira os comunicados mais recentes da administração.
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
