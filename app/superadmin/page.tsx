
import { Suspense } from "react";
import { verificarSuperadmin } from "@/lib/supabase/superadmin";
import NovoCondominioForm from "./novo-condominio-form";

async function ConteudoSuperadmin() {
  const user = await verificarSuperadmin();

  return (
    <div className="mx-auto max-w-4xl">
      <header className="border-b border-slate-800 pb-6">
        <p className="text-sm font-medium uppercase tracking-wider text-blue-400">
          Administração da plataforma
        </p>

        <h1 className="mt-2 text-3xl font-bold">
          Gestão de condomínios
        </h1>

        <p className="mt-2 text-slate-400">
          Cadastre novos condomínios e configure seu acesso inicial.
        </p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-lg border border-emerald-800 bg-emerald-950/30 px-3 py-2 text-sm text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Superadmin autenticado: {user.email}
        </div>
      </header>

      <NovoCondominioForm />
    </div>
  );
}

export default function SuperadminPage() {
  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">
      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl text-slate-400">
            Verificando acesso...
          </div>
        }
      >
        <ConteudoSuperadmin />
      </Suspense>
    </main>
  );
}
