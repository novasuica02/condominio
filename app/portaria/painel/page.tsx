
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import OperacaoPortaria from "./operacao";

export default function PainelPortariaPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-950 text-white p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-slate-400 text-center py-16">
              Carregando painel da Portaria...
            </div>
          </div>
        </main>
      }
    >
      <PainelPortariaConteudo />
    </Suspense>
  );
}

async function PainelPortariaConteudo() {
  const supabase = await createClient();

  // 1. Verificar usuário autenticado
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // 2. Identificar condomínio atual
  const { data: condominioId, error: condominioError } =
    await supabase.rpc("current_condominio_id");

  if (condominioError || !condominioId) {
    redirect("/");
  }

  // 3. Verificar permissões administrativas
  const { data: isAdmin, error: adminError } = await supabase.rpc(
    "is_admin_in_condominio",
    {
      p_condominio_id: condominioId,
    }
  );

  // 4. Verificar se pertence à equipe ativa da portaria
  const { data: isFuncionario, error: funcionarioError } =
    await supabase.rpc("is_portaria_funcionario", {
      p_condominio_id: condominioId,
    });

  const administrador = !adminError && isAdmin === true;
  const funcionario = !funcionarioError && isFuncionario === true;

  // 5. Bloquear usuários sem permissão
  if (!administrador && !funcionario) {
    redirect("/");
  }

  // 6. Buscar solicitações aguardando autorização
  const { data: pendentes, error: pendentesError } = await supabase
    .from("portaria_autorizacoes")
    .select(`
      id,
      nome_visitante,
      unidade_id,
      finalidade,
      created_at,
      observacoes
    `)
    .eq("condominio_id", condominioId)
    .eq("origem", "portaria")
    .eq("status", "aguardando_confirmacao")
    .order("created_at", { ascending: false })
    .limit(30);

  if (pendentesError) {
    console.error("Erro ao carregar solicitações:", pendentesError);
  }

  // 7. Buscar últimas movimentações
  const { data: acessos, error: acessosError } = await supabase
    .from("portaria_acessos")
    .select(`
      id,
      autorizacao_id,
      tipo_movimento,
      registrado_em,
      metodo,
      observacoes,
      portaria_autorizacoes!portaria_acessos_autorizacao_id_fkey (
        nome_visitante,
        unidade_id,
        finalidade
      )
    `)
    .eq("condominio_id", condominioId)
    .order("registrado_em", { ascending: false })
    .limit(100);

  if (acessosError) {
    console.error("Erro ao carregar movimentações:", acessosError);
  }

  // 8. Identificar o último movimento de cada autorização
  const ultimosMovimentos = new Map<number, any>();

  for (const acesso of acessos || []) {
    const id = Number(acesso.autorizacao_id);

    if (!ultimosMovimentos.has(id)) {
      ultimosMovimentos.set(id, acesso);
    }
  }

  // 9. Visitantes que estão dentro do condomínio
  const visitantesDentro = Array.from(ultimosMovimentos.values())
    .filter((acesso) => acesso.tipo_movimento === "entrada")
    .map((acesso) => {
      const relacao = acesso.portaria_autorizacoes;

      const autorizacao = Array.isArray(relacao)
        ? relacao[0]
        : relacao;

      return {
        id: acesso.autorizacao_id,
        nome: autorizacao?.nome_visitante || "Visitante",
        unidade: autorizacao?.unidade_id ?? null,
        finalidade: autorizacao?.finalidade ?? null,
        entrada: acesso.registrado_em,
      };
    });

  // 10. Preparar movimentações recentes
  const movimentacoes = (acessos || [])
    .slice(0, 20)
    .map((acesso) => {
      const relacao = acesso.portaria_autorizacoes;

      const autorizacao = Array.isArray(relacao)
        ? relacao[0]
        : relacao;

      return {
        id: acesso.id,
        nome: autorizacao?.nome_visitante || "Visitante",
        unidade: autorizacao?.unidade_id ?? null,
        tipo: acesso.tipo_movimento,
        data: acesso.registrado_em,
        metodo: acesso.metodo,
      };
    });

  // 11. Renderizar painel operacional
  return (
    <OperacaoPortaria
      visitantesDentro={visitantesDentro}
      pendentes={pendentes || []}
      movimentacoes={movimentacoes}
      administrador={administrador}
    />
  );
}
