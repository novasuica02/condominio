
import { NextResponse } from "next/server";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const supabaseAdmin = createSupabaseAdmin(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function POST(request: Request) {
  let usuarioCriadoId: string | null = null;
  let autorizacaoToken: string | null = null;

  try {
    const supabase = await createClient();

    // 1. Verificar usuário autenticado
    const {
      data: { user },
      error: erroAuth,
    } = await supabase.auth.getUser();

    if (erroAuth || !user) {
      return NextResponse.json(
        { error: "Usuário não autenticado." },
        { status: 401 }
      );
    }

    // 2. Verificar perfil e permissão
    const { data: perfil, error: erroPerfil } = await supabase
      .from("profiles")
      .select("id, nome, role")
      .eq("id", user.id)
      .single();

    if (
      erroPerfil ||
      !perfil ||
      !["sindico", "subsindico"].includes(perfil.role)
    ) {
      return NextResponse.json(
        {
          error:
            "Você não tem permissão para cadastrar funcionários da portaria.",
        },
        { status: 403 }
      );
    }

    // 3. Identificar condomínio
    const { data: condominioId, error: erroCondominio } =
      await supabase.rpc("current_condominio_id");

    if (erroCondominio || !condominioId) {
      return NextResponse.json(
        { error: "Não foi possível identificar o condomínio." },
        { status: 400 }
      );
    }

    // 4. Confirmar permissão administrativa no condomínio
    const { data: ehAdmin, error: erroAdmin } = await supabase.rpc(
      "is_admin_in_condominio",
      { p_condominio_id: condominioId }
    );

    if (erroAdmin || !ehAdmin) {
      return NextResponse.json(
        {
          error:
            "Você não tem permissão para gerenciar a portaria deste condomínio.",
        },
        { status: 403 }
      );
    }

    // 5. Receber e validar os dados
    const body = await request.json();

    const nome = String(body.nome || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const senha = String(body.senha || "");
    const telefone = String(body.telefone || "").trim();
    const funcao = String(body.funcao || "").trim();

    if (!nome || !email || !senha || !funcao) {
      return NextResponse.json(
        {
          error: "Preencha nome, e-mail, senha e função.",
        },
        { status: 400 }
      );
    }

    if (senha.length < 6) {
      return NextResponse.json(
        {
          error: "A senha deve ter pelo menos 6 caracteres.",
        },
        { status: 400 }
      );
    }

    if (!["porteiro", "supervisor"].includes(funcao)) {
      return NextResponse.json(
        { error: "Função inválida." },
        { status: 400 }
      );
    }

    // 6. Criar autorização temporária
    const expiraEm = new Date(
      Date.now() + 10 * 60 * 1000
    ).toISOString();

    const { data: autorizacao, error: erroAutorizacao } =
      await supabaseAdmin
        .from("cadastro_autorizacoes_porteiros")
        .insert({
          condominio_id: condominioId,
          email,
          funcao,
          criado_por: user.id,
          expira_em: expiraEm,
        })
        .select("token")
        .single();

    if (erroAutorizacao || !autorizacao) {
      throw new Error(
        erroAutorizacao?.message ||
          "Não foi possível criar a autorização temporária."
      );
    }

    autorizacaoToken = autorizacao.token;

    // 7. Criar usuário no Supabase Auth
    // O trigger handle_new_user() criará o perfil com role porteiro.
    const { data: novoUsuario, error: erroCriacaoUsuario } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password: senha,
        email_confirm: true,
        user_metadata: {
          nome,
          telefone,
          cadastro_porteiro_token: autorizacaoToken,
        },
      });

    if (erroCriacaoUsuario || !novoUsuario.user) {
      throw new Error(
        erroCriacaoUsuario?.message ||
          "Não foi possível criar o usuário da portaria."
      );
    }

    usuarioCriadoId = novoUsuario.user.id;

    // 8. Incluir funcionário na equipe da portaria
    const { error: erroEquipe } = await supabaseAdmin
      .from("portaria_equipe")
      .insert({
        condominio_id: condominioId,
        profile_id: usuarioCriadoId,
        funcao,
        ativo: true,
        criado_por: user.id,
      });

    if (erroEquipe) {
      throw new Error(
        erroEquipe.message ||
          "Não foi possível incluir o funcionário na equipe da portaria."
      );
    }

    // 9. Retornar sucesso
    return NextResponse.json({
      success: true,
      message: "Funcionário da portaria cadastrado com sucesso.",
      funcionario: {
        id: usuarioCriadoId,
        nome,
        email,
        telefone,
        funcao,
      },
    });
  } catch (error: unknown) {
    console.error(
      "Erro ao cadastrar funcionário da portaria:",
      error
    );

    // 10. Remover usuário se alguma etapa posterior falhar
    if (usuarioCriadoId) {
      const { error: erroExclusao } =
        await supabaseAdmin.auth.admin.deleteUser(usuarioCriadoId);

      if (erroExclusao) {
        console.error(
          "Erro ao remover usuário após falha:",
          erroExclusao
        );
      }
    }

    // 11. Remover autorização temporária, se ainda existir
    if (autorizacaoToken) {
      const { error: erroLimpeza } = await supabaseAdmin
        .from("cadastro_autorizacoes_porteiros")
        .delete()
        .eq("token", autorizacaoToken);

      if (erroLimpeza) {
        console.error(
          "Erro ao remover autorização temporária:",
          erroLimpeza
        );
      }
    }

    const mensagem =
      error instanceof Error
        ? error.message
        : "Erro interno ao cadastrar funcionário.";

    return NextResponse.json(
      { error: mensagem },
      { status: 500 }
    );
  }
}
