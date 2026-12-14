
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import {
  ShieldCheck,
  ArrowLeft,
  Mail,
  Building2,
  CheckCircle2,
} from "lucide-react";
import RegistrarCiencia from "./registrar-ciencia";

export const metadata = {
  title: "LGPD e Política de Privacidade | INDOOR",
  description:
    "Política de Privacidade e Proteção de Dados Pessoais da plataforma INDOOR - Gestão Condominial.",
};

export const instant = false;

const VERSAO_POLITICA = "1.0";

export default async function PrivacidadePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let condominioId: number | null = null;
  let cienciaRegistrada = false;

  if (user) {
    const { data: perfil } = await supabase
      .from("profiles")
      .select("condominio_id")
      .eq("id", user.id)
      .maybeSingle();

    if (perfil?.condominio_id) {
      condominioId = perfil.condominio_id;

      const { data: aceite } = await supabase
        .from("aceites_politica_privacidade")
        .select("id")
        .eq("usuario_id", user.id)
        .eq("versao_politica", VERSAO_POLITICA)
        .maybeSingle();

      cienciaRegistrada = !!aceite;
    }
  }

  const { data: contatoRaw } = user
    ? await supabase
        .rpc("contato_privacidade_condominio")
        .maybeSingle()
    : { data: null };

  const contato = contatoRaw as {
    email_responsavel: string | null;
    nome_responsavel: string | null;
    nome_condominio: string | null;
  } | null;

  const email = contato?.email_responsavel;
  const nome = contato?.nome_responsavel;
  const condominio = contato?.nome_condominio;

  const tituloSecao =
    "text-lg sm:text-xl font-bold text-[#FACC15] mb-2";

  const texto =
    "text-slate-300 leading-relaxed";

  return (
    <main className="min-h-screen bg-[#081426] text-white">
      <div className="max-w-4xl mx-auto px-4 py-5 sm:py-8">

        <Link
          href={user ? "/protected" : "/"}
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar
        </Link>

        <header className="rounded-2xl border border-blue-400/20 bg-gradient-to-br from-[#142a4b] to-[#081426] p-5 sm:p-7 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <ShieldCheck className="w-8 h-8 text-blue-400" />
            <span className="text-xs font-bold tracking-widest uppercase text-amber-400">
              INDOOR · Gestão Condominial
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold">
            Política de Privacidade e LGPD
          </h1>

          <p className="text-slate-300 mt-2 leading-relaxed">
            Transparência, segurança e responsabilidade no tratamento
            dos seus dados pessoais, em conformidade com a LGPD.
          </p>

          <div className="mt-4 text-xs text-slate-400">
            Versão {VERSAO_POLITICA} · Atualizada em 14 de dezembro de 2026
          </div>
        </header>

        <div className="space-y-5">

          <section>
            <h2 className={tituloSecao}>
              1. Sobre esta política
            </h2>
            <p className={texto}>
              Esta Política de Privacidade explica como a plataforma INDOOR
              auxilia na gestão das informações utilizadas nas atividades
              condominiais. O tratamento deve observar a Lei Geral de Proteção
              de Dados Pessoais (Lei nº 13.709/2018 — LGPD).
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>
              2. Quais dados podem ser tratados
            </h2>
            <p className={`${texto} mb-2`}>
              Conforme as funcionalidades utilizadas e as informações
              fornecidas, podem ser tratados:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-slate-300">
              <li>Nome, e-mail, telefone e unidade condominial.</li>
              <li>Dados de acesso e identificação de usuários.</li>
              <li>Solicitações, chamados, avisos e comunicações.</li>
              <li>Reservas de áreas comuns e registros de portaria.</li>
              <li>Documentos e arquivos enviados pelos usuários.</li>
              <li>Registros técnicos necessários à segurança e ao funcionamento.</li>
            </ul>
          </section>

          <section>
            <h2 className={tituloSecao}>
              3. Finalidades do tratamento
            </h2>
            <p className={texto}>
              Os dados podem ser utilizados para identificação dos usuários,
              administração do condomínio, comunicação entre moradores e
              administração, gestão de solicitações, controle de acesso,
              reservas, segurança da plataforma e cumprimento de obrigações
              legais ou regulatórias, conforme aplicável.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>
              4. Responsabilidade pelo tratamento
            </h2>
            <p className={texto}>
              O condomínio, por meio de sua administração, define as finalidades
              e decisões relativas aos tratamentos de dados realizados para
              sua gestão, conforme as circunstâncias de cada operação. A
              plataforma INDOOR poderá atuar como operadora quando tratar dados
              em nome do condomínio, além de poder atuar como controladora em
              tratamentos próprios da plataforma.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>
              5. Compartilhamento e armazenamento
            </h2>
            <p className={texto}>
              Os dados poderão ser armazenados em serviços de infraestrutura
              tecnológica e compartilhados com prestadores necessários à
              operação do sistema, sempre observadas as finalidades legítimas
              e as medidas de proteção aplicáveis. O acesso deve respeitar
              os perfis e permissões definidos para cada condomínio.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>
              6. Segurança e conservação
            </h2>
            <p className={texto}>
              São adotadas medidas técnicas e organizacionais destinadas a
              proteger os dados contra acessos não autorizados, perda,
              alteração ou divulgação indevida. A conservação deverá ocorrer
              pelo período necessário às finalidades do tratamento e ao
              cumprimento de obrigações legais, regulatórias ou de exercício
              de direitos.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>
              7. Direitos dos titulares
            </h2>
            <p className={`${texto} mb-2`}>
              Nos termos da LGPD, o titular poderá solicitar, conforme
              aplicável:
            </p>
            <ul className="list-disc pl-6 space-y-1.5 text-slate-300">
              <li>Confirmação da existência de tratamento e acesso aos dados.</li>
              <li>Correção de dados incompletos, inexatos ou desatualizados.</li>
              <li>Anonimização, bloqueio ou eliminação, quando cabível.</li>
              <li>Informações sobre compartilhamento de dados.</li>
              <li>Revisão de decisões automatizadas, quando aplicável.</li>
            </ul>
          </section>

          <section>
            <h2 className={tituloSecao}>
              8. Contato sobre privacidade e LGPD
            </h2>
            <div className="rounded-xl border border-slate-700 bg-[#12233c] p-4 sm:p-5">
              {email ? (
                <>
                  <p className={`${texto} mb-2`}>
                    Para solicitações relacionadas aos dados pessoais, entre
                    em contato com a administração do seu condomínio:
                  </p>
                  <div className="flex items-center gap-2 text-white font-semibold">
                    <Building2 className="w-5 h-5 text-amber-400" />
                    {condominio}
                  </div>
                  <p className="text-slate-300 mt-1">{nome}</p>
                  <a
                    href={`mailto:${email}`}
                    className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-200 mt-2 break-all"
                  >
                    <Mail className="w-4 h-4 shrink-0" />
                    {email}
                  </a>
                </>
              ) : (
                <p className={texto}>
                  Para solicitações relacionadas aos seus dados pessoais,
                  entre em contato com a administração do seu condomínio.
                  Se necessário, solicite à plataforma INDOOR os dados de
                  contato da administração responsável.
                </p>
              )}
            </div>
          </section>

          <section>
            <h2 className={tituloSecao}>
              9. Atualizações desta política
            </h2>
            <p className={texto}>
              Esta política poderá ser atualizada para refletir mudanças
              legais, operacionais ou nas funcionalidades da plataforma.
              Quando houver uma nova versão que exija nova ciência dos
              usuários, essa informação será apresentada no aplicativo.
            </p>
          </section>

        </div>

        {user && condominioId !== null && (
          <section className="mt-7 rounded-2xl border border-blue-400/20 bg-[#12233c] p-4 sm:p-5">
            {cienciaRegistrada ? (
              <div className="flex items-center gap-3 text-emerald-400">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <div>
                  <p className="font-semibold">Ciência já registrada</p>
                  <p className="text-sm text-slate-400 mt-1">
                    Você já registrou sua ciência da versão {VERSAO_POLITICA}.
                  </p>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold text-[#FACC15] mb-2">
                  Registro de ciência da Política de Privacidade e LGPD
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed mb-3">
                  Declaro que tive acesso à Política de Privacidade e estou
                  ciente das informações nela apresentadas, inclusive sobre
                  o tratamento de dados pessoais conforme a LGPD. Este registro
                  documenta a ciência da política e não representa, por si só,
                  consentimento genérico para tratamentos de dados pessoais.
                </p>
                <RegistrarCiencia
                  condominioId={condominioId}
                  versao={VERSAO_POLITICA}
                />
              </>
            )}
          </section>
        )}

        <footer className="border-t border-slate-700 mt-7 pt-5 text-center text-xs text-slate-500">
          INDOOR · Gestão Condominial
        </footer>

      </div>
    </main>
  );
}
