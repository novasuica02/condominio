const EMAIL_PRIVACIDADE_INDOOR { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, Mail, Building2, CheckCircle2, UserRound, LockKeyhole } from "lucide-react";
import RegistrarCiencia from "./registrar-ciencia";

export const metadata = {
  title: "LGPD e Política de Privacidade | INDOOR",
  description: "Política de Privacidade e Proteção de Dados Pessoais da plataforma INDOOR - Gestão Condominial.",
};
export const instant = false;

// Preencha quando definir um e-mail próprio para privacidade. Não use endereço fictício.
const EMAIL_PRIVACIDADE_INDOOR = "xiko57@gmail.com";
const VERSAO_POLITICA = "1.1";
const DATA_ATUALIZACAO = "15 de dezembro de 2026";

export default async function PrivacidadePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  let condominioId: number | null = null;
  let cienciaRegistrada = false;

  if (user) {
    const { data: perfil } = await supabase.from("profiles").select("condominio_id").eq("id", user.id).maybeSingle();
    if (perfil?.condominio_id) {
      condominioId = perfil.condominio_id;
      const { data: aceite } = await supabase.from("aceites_politica_privacidade")
        .select("id").eq("usuario_id", user.id).eq("versao_politica", VERSAO_POLITICA).maybeSingle();
      cienciaRegistrada = !!aceite;
    }
  }

  const { data: contatoRaw } = user
    ? await supabase.rpc("contato_privacidade_condominio").maybeSingle()
    : { data: null };

  const contato = contatoRaw as {
    email_responsavel: string | null;
    nome_responsavel: string | null;
    nome_condominio: string | null;
  } | null;

  const emailCondominio = contato?.email_responsavel;
  const nomeResponsavel = contato?.nome_responsavel;
  const nomeCondominio = contato?.nome_condominio;
  const tituloSecao = "text-lg sm:text-xl font-bold text-[#FACC15] mb-2";
  const texto = "text-slate-300 leading-relaxed";

  return (
    <main className="min-h-screen bg-[#081426] text-white">
      <div className="max-w-4xl mx-auto px-4 py-5 sm:py-8">
        <Link href={user ? "/protected" : "/"} className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white mb-5 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Link>

        <header className="rounded-2xl border border-blue-400/20 bg-gradient-to-br from-[#142a4b] to-[#081426] p-5 sm:p-7 mb-6">
          <div className="flex items-center gap-3 mb-3">
            <ShieldCheck className="w-8 h-8 text-blue-400" />
            <span className="text-xs font-bold tracking-widest uppercase text-amber-400">INDOOR · Gestão Condominial</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold">Política de Privacidade e LGPD</h1>
          <p className="text-slate-300 mt-2 leading-relaxed">
            Esta política explica como os dados pessoais são tratados durante o uso do INDOOR, inclusive na fase beta, e apresenta os direitos dos titulares e os canais para solicitações.
          </p>
          <div className="mt-4 text-xs text-slate-400">Versão {VERSAO_POLITICA} · Atualizada em {DATA_ATUALIZACAO}</div>
        </header>

        <div className="space-y-6">
          <section>
            <h2 className={tituloSecao}>1. Sobre esta política e a fase beta</h2>
            <p className={texto}>
              O INDOOR é uma plataforma digital destinada a apoiar a gestão condominial. Durante a fase beta, poderá ser utilizado por condomínio piloto com dados reais para testar, validar e aperfeiçoar suas funcionalidades. A condição de teste ou a gratuidade da implantação não afasta a aplicação da Lei nº 13.709/2018 (Lei Geral de Proteção de Dados Pessoais — LGPD).
            </p>
            <p className={`${texto} mt-2`}>
              Esta política se aplica aos dados tratados por meio do aplicativo, site, funcionalidades, comunicações e suporte do INDOOR. O tratamento também deverá observar as orientações e os documentos próprios do condomínio, quando aplicáveis.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>2. Responsável pela operação do INDOOR</h2>
            <div className="rounded-xl border border-slate-700 bg-[#12233c] p-4 sm:p-5 space-y-3">
              <div className="flex items-start gap-3">
                <UserRound className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                <p className={texto}>
                  <strong className="text-white">Responsável pela operação da plataforma:</strong> a pessoa física responsável pelo desenvolvimento, administração, manutenção e suporte do INDOOR nesta fase, até que uma pessoa jurídica seja formalmente constituída e passe a assumir essas atividades.
                </p>
              </div>
              <p className={texto}>
                A empresa Easier não é identificada nesta versão como controladora ou operadora do INDOOR. A identificação jurídica poderá ser atualizada quando a estrutura empresarial definitiva estiver constituída e formalizada.
              </p>
            </div>
            <p className={`${texto} mt-3`}>
              Ser responsável pela operação do aplicativo não significa ser automaticamente controlador de todos os dados inseridos no sistema. Os papéis de controlador e operador dependem das decisões e atividades efetivamente realizadas em cada operação de tratamento.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>3. Papéis do condomínio e da plataforma</h2>
            <p className={texto}>
              Em regra, o condomínio, por meio de sua administração, atua como controlador dos dados utilizados para suas atividades administrativas, pois define as finalidades e as decisões essenciais relacionadas à gestão condominial.
            </p>
            <p className={`${texto} mt-2`}>
              Nesses tratamentos, o INDOOR e a pessoa responsável por sua operação atuam como operadores, na medida em que tratam dados em nome do condomínio e conforme suas instruções legítimas. Cabe ao condomínio orientar quais dados serão utilizados, para quais finalidades, quem poderá acessá-los e por quanto tempo deverão ser mantidos.
            </p>
            <p className={`${texto} mt-2`}>
              Em operações próprias da plataforma — como administração técnica do serviço, segurança, prevenção de uso indevido e atendimento de solicitações dirigidas ao INDOOR — o responsável pela plataforma poderá atuar como controlador quando efetivamente determinar as finalidades e os meios essenciais desse tratamento.
            </p>
            <p className={`${texto} mt-2`}>
              Esta descrição é geral. A qualificação de cada parte depende da atividade concreta, das instruções do condomínio e dos instrumentos celebrados para a implantação e o uso do sistema.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>4. Dados pessoais que podem ser tratados</h2>
            <p className={`${texto} mb-2`}>Conforme as funcionalidades habilitadas e as informações fornecidas, poderão ser tratados:</p>
            <ul className="list-disc pl-6 space-y-1.5 text-slate-300">
              <li>Nome, e-mail, telefone, unidade e dados de perfil.</li>
              <li>Identificadores de conta, autenticação e registros de acesso.</li>
              <li>Chamados, solicitações, atualizações, avisos e comunicações.</li>
              <li>Reservas de áreas comuns e informações relacionadas.</li>
              <li>Registros de portaria e informações de visitantes, quando utilizados.</li>
              <li>Documentos, fotografias e outros arquivos enviados ao aplicativo.</li>
              <li>Dados de prestadores, funcionários e representantes do condomínio.</li>
              <li>Registros técnicos, data, horário, endereço IP e informações do dispositivo, quando coletados pelos serviços utilizados.</li>
            </ul>
            <p className={`${texto} mt-2`}>
              O condomínio deve evitar inserir dados pessoais excessivos ou informações sensíveis que não sejam necessárias à finalidade condominial. Se uma funcionalidade exigir tratamento de dados sensíveis, isso deverá ser avaliado e informado especificamente antes de sua utilização.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>5. Finalidades do tratamento</h2>
            <ul className="list-disc pl-6 space-y-1.5 text-slate-300">
              <li>Identificar e autenticar usuários e administrar perfis e permissões.</li>
              <li>Viabilizar a comunicação entre moradores, administração, síndicos, funcionários e prestadores.</li>
              <li>Registrar, acompanhar e solucionar chamados e solicitações.</li>
              <li>Gerenciar avisos, documentos, reservas, agendas e rotinas de portaria.</li>
              <li>Manter histórico das atividades realizadas no sistema.</li>
              <li>Prestar suporte, corrigir falhas e aperfeiçoar o funcionamento e a segurança da plataforma.</li>
              <li>Prevenir fraudes, acessos indevidos e utilização incompatível com as regras do serviço.</li>
              <li>Cumprir obrigações legais ou regulatórias e permitir o exercício regular de direitos.</li>
            </ul>const EMAIL_PRIVACIDADE_INDOOR
          </section>

          <section>
            <h2 className={tituloSecao}>6. Bases legais</h2>
            <p className={texto}>
              O tratamento deverá estar fundamentado em uma ou mais hipóteses legais previstas na LGPD, escolhidas pelo controlador conforme a finalidade e as circunstâncias de cada atividade. Conforme o caso, poderão ser aplicáveis o cumprimento de obrigação legal ou regulatória, a execução de contrato ou de procedimentos preliminares, o exercício regular de direitos, o legítimo interesse, a proteção da vida ou da incolumidade física e o consentimento, quando esta for a hipótese adequada.
            </p>
            <p className={`${texto} mt-2`}>
              O aceite desta política não é utilizado como autorização genérica para todos os tratamentos. Quando uma atividade depender de consentimento, ele deverá ser solicitado de forma específica, destacada e revogável, conforme a LGPD.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>7. Compartilhamento e serviços de tecnologia</h2>
            <p className={texto}>
              Para disponibilizar o INDOOR, os dados poderão ser processados por fornecedores de infraestrutura tecnológica, hospedagem, banco de dados, autenticação, armazenamento, envio de e-mails e serviços de comunicação, na medida necessária ao funcionamento do aplicativo. Esses fornecedores deverão receber apenas os dados necessários à prestação de seus serviços, observadas as obrigações contratuais e medidas de proteção aplicáveis.
            </p>
            <p className={`${texto} mt-2`}>
              A utilização de links para aplicativos externos, como WhatsApp, depende da ação do próprio usuário e também está sujeita às políticas do respectivo fornecedor.
            </p>
            <p className={`${texto} mt-2`}>
              Os dados não são comercializados nem compartilhados para publicidade de terceiros. Poderão ocorrer compartilhamentos quando necessários ao atendimento de obrigação legal, ordem de autoridade competente, exercício regular de direitos ou instrução legítima do condomínio.
            </p>
            <p className={`${texto} mt-2`}>
              Alguns fornecedores de tecnologia podem armazenar ou processar dados fora do Brasil. Quando houver transferência internacional, ela deverá observar os requisitos e mecanismos previstos na LGPD e na regulamentação da Autoridade Nacional de Proteção de Dados (ANPD).
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>8. Segurança e incidentes</h2>
            <div className="flex items-start gap-3">
              <LockKeyhole className="w-5 h-5 text-amber-400 shrink-0 mt-1" />
              <p className={texto}>
                São adotadas medidas técnicas e administrativas destinadas a proteger os dados contra acessos não autorizados, perda, alteração, destruição ou divulgação indevida. Entre as medidas aplicáveis estão autenticação, controle de permissões por perfil, restrição de acesso às funcionalidades e uso de serviços de infraestrutura tecnológica.
              </p>
            </div>
            <p className={`${texto} mt-2`}>
              Nenhum sistema é absolutamente imune a riscos. O responsável pela plataforma e o condomínio deverão cooperar na prevenção, investigação e resposta a incidentes, cada qual dentro de suas atribuições. Quando um incidente puder acarretar risco ou dano relevante aos titulares, o controlador deverá avaliar e realizar as comunicações exigidas pela LGPD e pela regulamentação da ANPD, com apoio do operador quando necessário.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>9. Conservação, devolução e eliminação</h2>
            <p className={texto}>
              Os dados serão mantidos pelo período necessário às finalidades para as quais foram coletados, conforme as instruções do condomínio e os prazos legais ou regulatórios aplicáveis. Também poderão ser conservados pelo tempo necessário ao exercício regular de direitos, à prevenção de fraudes e à proteção da segurança do sistema, quando houver fundamento legal.
            </p>
            <p className={`${texto} mt-2`}>
              Ao término da relação de uso ou da implantação beta, o condomínio e o responsável pela plataforma deverão definir a exportação, devolução, retenção ou eliminação dos dados, considerando obrigações legais, backups e a necessidade de preservar informações para exercício regular de direitos. A eliminação poderá ocorrer de forma segura e dentro dos ciclos técnicos de backup, quando aplicável.
            </p>
            <p className={`${texto} mt-2`}>
              Não há um prazo único de retenção para todas as categorias de dados, pois os períodos dependem da finalidade, das instruções do condomínio e das obrigações aplicáveis.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>10. Direitos dos titulares</h2>
            <p className={`${texto} mb-2`}>O titular poderá exercer, nos termos e limites da LGPD, direitos como:</p>
            <ul className="list-disc pl-6 space-y-1.5 text-slate-300">
              <li>Confirmação da existência de tratamento e acesso aos dados pessoais.</li>
              <li>Correção de dados incompletos, inexatos ou desatualizados.</li>
              <li>Anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a lei.</li>
              <li>Portabilidade, observada a regulamentação e os segredos comercial e industrial.</li>
              <li>Eliminação dos dados tratados com consentimento, ressalvadas as hipóteses legais de conservação.</li>
              <li>Informação sobre entidades públicas e privadas com as quais houve uso compartilhado de dados.</li>
              <li>Informação sobre a possibilidade de não fornecer consentimento e suas consequências, quando aplicável.</li>
              <li>Revogação do consentimento, quando essa for a base legal utilizada.</li>
              <li>Oposição a tratamento realizado em desconformidade com a LGPD.</li>
              <li>Revisão de decisões tomadas unicamente com base em tratamento automatizado, quando aplicável.</li>
            </ul>
            <p className={`${texto} mt-2`}>
              Alguns direitos podem estar sujeitos a limitações legais, por exemplo quando a conservação for necessária ao cumprimento de obrigação legal ou ao exercício regular de direitos. O pedido poderá exigir confirmação razoável da identidade do solicitante para evitar acesso indevido a dados de terceiros.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>11. Como solicitar informações ou exercer direitos</h2>
            <div className="rounded-xl border border-slate-700 bg-[#12233c] p-4 sm:p-5 space-y-3">
              {nomeCondominio && (
                <div>
                  <div className="flex items-center gap-2 text-white font-semibold">
                    <Building2 className="w-5 h-5 text-amber-400" /> {nomeCondominio}
                  </div>
                  {nomeResponsavel && <p className="text-slate-300 mt-1">{nomeResponsavel}</p>}
                  {emailCondominio && (
                    <a href={`mailto:${emailCondominio}`} className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-200 mt-2 break-all">
                      <Mail className="w-4 h-4 shrink-0" /> {emailCondominio}
                    </a>
                  )}
                </div>
              )}
              <p className={texto}>
                Para dados tratados nas atividades de administração condominial, procure a administração do condomínio, que normalmente decide sobre essas operações. Para questões relativas à operação técnica do INDOOR, solicite à administração que encaminhe a demanda ao responsável pela plataforma, ou utilize o canal próprio de privacidade do INDOOR quando disponibilizado.
              </p>
              {EMAIL_PRIVACIDADE_INDOOR ? (
                <a href={`mailto:${EMAIL_PRIVACIDADE_INDOOR}`} className="inline-flex items-center gap-2 text-blue-300 hover:text-blue-200 break-all">
                  <Mail className="w-4 h-4 shrink-0" /> {EMAIL_PRIVACIDADE_INDOOR}
                </a>
              ) : (
                <p className="text-xs text-slate-400">
                  O canal direto de e-mail do INDOOR será informado nesta página assim que for definido. Enquanto isso, a solicitação poderá ser encaminhada pela administração do condomínio.
                </p>
              )}
            </div>
            <p className={`${texto} mt-2`}>
              As solicitações serão analisadas e respondidas nos prazos e condições previstos na legislação e na regulamentação aplicáveis. Quando o pedido envolver dados cujo tratamento é decidido pelo condomínio, o responsável pela plataforma poderá encaminhá-lo ao controlador competente e prestar o apoio necessário.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>12. Crianças e adolescentes</h2>
            <p className={texto}>
              O INDOOR não é direcionado especificamente a crianças. Caso sejam inseridos dados pessoais de crianças ou adolescentes em alguma funcionalidade, o controlador deverá avaliar a necessidade e a adequação do tratamento, observando a legislação aplicável e o melhor interesse da criança ou do adolescente.
            </p>
          </section>

          <section>
            <h2 className={tituloSecao}>13. Atualizações desta política</h2>
            <p className={texto}>
              Esta política poderá ser atualizada para refletir mudanças legais, operacionais, na estrutura responsável pelo INDOOR ou nas funcionalidades da plataforma. A versão e a data de atualização serão indicadas no início do documento. Quando houver alteração relevante, os usuários serão informados e poderá ser solicitado novo registro de ciência.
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
                  <p className="text-sm text-slate-400 mt-1">Você já registrou sua ciência da versão {VERSAO_POLITICA}.</p>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-lg font-bold text-[#FACC15] mb-2">Registro de ciência da Política de Privacidade e LGPD</h2>
                <p className="text-sm text-slate-300 leading-relaxed mb-3">
                  Declaro que tive acesso à Política de Privacidade e estou ciente das informações nela apresentadas. Este registro documenta a ciência da política e não representa, por si só, consentimento genérico para tratamentos de dados pessoais, nem renúncia aos direitos assegurados pela LGPD.
                </p>
                <RegistrarCiencia condominioId={condominioId} versao={VERSAO_POLITICA} />
              </>
            )}
          </section>
        )}

        <footer className="border-t border-slate-700 mt-7 pt-5 text-center text-xs text-slate-500">INDOOR · Gestão Condominial</footer>
      </div>
    </main>
  );
}
