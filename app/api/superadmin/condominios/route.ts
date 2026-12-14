
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const CORES_PADRAO = {
  cor_fundo: "#020617",
  cor_cards: "#0f172a",
  cor_botoes: "#2563eb",
  cor_destaque: "#3b82f6",
  cor_texto: "#ffffff",
  cor_texto_secundario: "#94a3b8",
};

function validarCor(valor: unknown, padrao: string): string {
  if (
    typeof valor === "string" &&
    /^#[0-9A-Fa-f]{6}$/.test(valor.trim())
  ) {
    return valor.trim().toLowerCase();
  }

  return padrao;
}

export async function POST(request: Request) {
  // 1. Verifica autenticação
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { erro: "Usuário não autenticado." },
      { status: 401 }
    );
  }

  // 2. Verifica autorização de superadmin
  const { data: autorizado, error: permissaoError } =
    await supabase.rpc("is_superadmin");

  if (permissaoError || autorizado !== true) {
    return NextResponse.json(
      { erro: "Acesso exclusivo ao superadmin." },
      { status: 403 }
    );
  }

  const admin = createAdminClient();

  let condominioId: number | null = null;
  let autorizacaoToken: string | null = null;
  let configCriada = false;
  let conviteTentado = false;

  try {
    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { erro: "Dados inválidos." },
        { status: 400 }
      );
    }

    const nome = String(body.nome || "").trim();
    const cnpj = String(body.cnpj || "").trim() || null;
    const endereco = String(body.endereco || "").trim() || null;

    const sindicoNome = String(body.sindico_nome || "").trim();
    const sindicoTelefone =
      String(body.sindico_telefone || "").trim() || null;

    const sindicoEmail = String(body.sindico_email || "")
      .trim()
      .toLowerCase();

    const moradorPodeAlterarUnidade =
      body.morador_pode_alterar_unidade === true;

    // 3. Valida e prepara as cores
    const cores = {
      cor_fundo: validarCor(
        body.cor_fundo,
        CORES_PADRAO.cor_fundo
      ),
      cor_cards: validarCor(
        body.cor_cards,
        CORES_PADRAO.cor_cards
      ),
      cor_botoes: validarCor(
        body.cor_botoes,
        CORES_PADRAO.cor_botoes
      ),
      cor_destaque: validarCor(
        body.cor_destaque,
        CORES_PADRAO.cor_destaque
      ),
      cor_texto: validarCor(
        body.cor_texto,
        CORES_PADRAO.cor_texto
      ),
      cor_texto_secundario: validarCor(
        body.cor_texto_secundario,
        CORES_PADRAO.cor_texto_secundario
      ),
    };

    if (!nome || !sindicoNome || !sindicoEmail) {
      return NextResponse.json(
        {
          erro: "Informe o condomínio, o nome do síndico e o e-mail.",
        },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(sindicoEmail)) {
      return NextResponse.json(
        { erro: "E-mail do síndico inválido." },
        { status: 400 }
      );
    }

    // 4. Verifica se o e-mail já possui usuário no Auth
    let pagina = 1;
    const usuariosPorPagina = 1000;
    let emailExistente = false;

    while (true) {
      const { data, error } = await admin.auth.admin.listUsers({
        page: pagina,
        perPage: usuariosPorPagina,
      });

      if (error) {
        throw new Error(
          `Não foi possível verificar os usuários: ${error.message}`
        );
      }

      emailExistente = data.users.some(
        (usuario) =>
          usuario.email?.toLowerCase() === sindicoEmail
      );

      if (emailExistente || data.users.length < usuariosPorPagina) {
        break;
      }

      pagina++;
    }

    if (emailExistente) {
      return NextResponse.json(
        {
          erro:
            "Este e-mail já possui cadastro na plataforma. " +
            "Utilize outro e-mail para o primeiro síndico.",
        },
        { status: 409 }
      );
    }

    // 5. Cria o condomínio
    const { data: condominio, error: condominioError } = await admin
      .from("condominios")
      .insert({
        nome,
        cnpj,
        morador_pode_alterar_unidade: moradorPodeAlterarUnidade,
        ativo: true,
      })
      .select("id")
      .single();

    if (condominioError || !condominio) {
      throw new Error(
        condominioError?.message ||
          "Não foi possível criar o condomínio."
      );
    }

    condominioId = condominio.id;

    // 6. Cria configuração inicial, incluindo as cores
    const { error: configError } = await admin
      .from("condominio_config")
      .insert({
        condominio_id: condominioId,
        nome,
        cnpj,
        endereco,
        sindico_nome: sindicoNome,
        sindico_telefone: sindicoTelefone,
        ...cores,
      });

    if (configError) {
      throw new Error(
        `Erro ao criar configuração: ${configError.message}`
      );
    }

    configCriada = true;

    // 7. Cria autorização temporária do primeiro síndico
    const { data: autorizacao, error: autorizacaoError } =
      await admin
        .from("cadastro_autorizacoes_sindicos")
        .insert({
          condominio_id: condominioId,
          email: sindicoEmail,
          nome: sindicoNome,
          telefone: sindicoTelefone,
          criado_por: user.id,
          expira_em: new Date(
            Date.now() + 7 * 24 * 60 * 60 * 1000
          ).toISOString(),
        })
        .select("token")
        .single();

    if (autorizacaoError || !autorizacao) {
      throw new Error(
        autorizacaoError?.message ||
          "Não foi possível preparar o convite do síndico."
      );
    }

    autorizacaoToken = autorizacao.token;

    // 8. Envia convite.
    // A partir daqui o trigger pode criar o perfil do síndico.
    conviteTentado = true;

    const { error: conviteError } =
      await admin.auth.admin.inviteUserByEmail(sindicoEmail, {
        data: {
          cadastro_sindico_token: autorizacaoToken,
        },
      });

    if (conviteError) {
      console.error(
        "Falha no convite do síndico:",
        conviteError.message
      );

      // Não apagar o condomínio: o usuário pode já ter sido criado.
      return NextResponse.json(
        {
          sucesso: false,
          cadastro_criado: true,
          condominio_id: condominioId,
          erro:
            "O condomínio foi criado, mas houve um problema no envio " +
            "do convite. Será necessário verificar e reenviar o convite.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      sucesso: true,
      mensagem:
        "Condomínio criado e convite do primeiro síndico enviado.",
      condominio_id: condominioId,
    });
  } catch (erro) {
    console.error("Erro no cadastro de condomínio:", erro);

    // 9. Só desfaz os registros se o convite ainda não foi tentado.
    if (!conviteTentado && condominioId !== null) {
      if (autorizacaoToken) {
        const { error } = await admin
          .from("cadastro_autorizacoes_sindicos")
          .delete()
          .eq("token", autorizacaoToken);

        if (error) {
          console.error("Erro ao remover autorização:", error);
        }
      }

      if (configCriada) {
        const { error } = await admin
          .from("condominio_config")
          .delete()
          .eq("condominio_id", condominioId);

        if (error) {
          console.error("Erro ao remover configuração:", error);
        }
      }

      const { error } = await admin
        .from("condominios")
        .delete()
        .eq("id", condominioId);

      if (error) {
        console.error("Erro ao remover condomínio:", error);
      }
    }

    return NextResponse.json(
      {
        erro:
          erro instanceof Error
            ? erro.message
            : "Erro inesperado ao cadastrar condomínio.",
      },
      { status: 500 }
    );
  }
}
