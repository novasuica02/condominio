"use client";

import { useState } from "react";
import {
  Megaphone, Wrench, UserCircle, FileText, Users, Shield,
  ChevronDown, ChevronUp, Settings, AlertTriangle, Mail,
  MessageCircle, ClipboardList, CalendarClock, Tags, Building2,
  History, Store, CalendarDays, Home, PawPrint, Phone,
  UserRoundCog, DoorOpen, QrCode, ShieldCheck, Package,
} from "lucide-react";
import Header from "@/components/Header";

export default function ManualSindicoPage() {
  const [aberto, setAberto] = useState<string | null>("chamados");

  const toggleItem = (id: string) =>
    setAberto(aberto === id ? null : id);

  const secoes = [
    {
      id: "visao-geral",
      titulo: "1. Visão geral e responsabilidades administrativas",
      icone: <Building2 className="w-5 h-5 text-blue-400" />,
      cor: "bg-blue-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>O App INDOOR reúne ferramentas para facilitar a administração do condomínio, a comunicação com os moradores e o acompanhamento dos serviços.</p>
          <p>O síndico e o subsíndico possuem as mesmas permissões administrativas nas funcionalidades de gestão do aplicativo, respeitadas as exceções específicas de cada recurso.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Administrar avisos, chamados, documentos, usuários e cadastros de responsáveis.</li>
            <li>Configurar tipos de serviço, subserviços e responsáveis padrão.</li>
            <li>Acompanhar o histórico dos chamados e validar a conclusão dos atendimentos.</li>
            <li>Gerenciar as informações institucionais e as preferências de notificação disponíveis.</li>
            <li>Administrar as autorizações de acesso à Portaria, conforme os recursos disponíveis.</li>
            <li>Acompanhar as áreas comuns, períodos, reservas e demais cadastros do condomínio.</li>
          </ul>
          <p className="text-amber-200">As opções exibidas podem variar conforme a tela e as permissões efetivamente liberadas no aplicativo.</p>
        </div>
      ),
    },
    {
      id: "avisos",
      titulo: "2. Mural de avisos e comunicação com moradores",
      icone: <Megaphone className="w-5 h-5 text-blue-400" />,
      cor: "bg-blue-900/50",
      conteudo: (
        <ul className="list-disc pl-5 space-y-2 text-slate-300 text-sm">
          <li><strong>Criar:</strong> entre em Novo Aviso, informe um título objetivo e redija o comunicado com data, local e orientações relevantes.</li>
          <li><strong>Anexar:</strong> inclua arquivos de apoio, como comunicados, circulares ou documentos. Confira se o arquivo correto foi selecionado.</li>
          <li><strong>Editar:</strong> use a opção de edição do aviso para corrigir informações ou substituir o anexo.</li>
          <li><strong>Atualizar:</strong> quando houver informação complementar, utilize o recurso de atualização/histórico do aviso, se disponível, em vez de deixar os moradores sem contexto.</li>
          <li><strong>WhatsApp:</strong> selecione o aviso e os destinatários. O aplicativo prepara o texto e abre o WhatsApp; o envio só ocorre depois da confirmação no próprio WhatsApp.</li>
          <li>Antes de publicar, revise título, texto, datas, destinatários e anexos. O aviso é um canal oficial de comunicação do condomínio.</li>
        </ul>
      ),
    },
    {
      id: "chamados",
      titulo: "3. Gestão de chamados: abertura, triagem e acompanhamento",
      icone: <Wrench className="w-5 h-5 text-orange-400" />,
      cor: "bg-orange-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>Na área Chamados, a administração pode consultar os registros dos moradores, abrir um chamado quando necessário e acessar os detalhes para acompanhar ou administrar o atendimento.</p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Abra a lista de Chamados e localize o registro. Utilize os filtros disponíveis para facilitar a consulta.</li>
            <li>Entre no chamado para conferir título, descrição, tipo e subserviço, localização, morador solicitante, arquivos da abertura e histórico.</li>
            <li>Verifique se a descrição e a localização permitem identificar corretamente o problema. Se necessário, solicite informações complementares pelo próprio chamado.</li>
            <li>Confira o responsável atual e o vencimento (VCTO). A atribuição deve corresponder à especialidade e à responsabilidade pelo serviço.</li>
            <li>Acompanhe as movimentações até a validação final. Não considere um atendimento encerrado apenas porque o prestador informou que terminou.</li>
          </ol>
          <p><strong>Status do fluxo:</strong></p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Aberto:</strong> chamado registrado, aguardando encaminhamento ou início do atendimento.</li>
            <li><strong>Em Andamento:</strong> atendimento em execução ou aguardando continuidade do prestador.</li>
            <li><strong>Em Análise:</strong> prestador registrou atendimento como resolvido e o chamado aguarda validação do morador ou da administração.</li>
            <li><strong>Resolvido:</strong> resolução confirmada pelo morador ou pela administração.</li>
          </ul>
        </div>
      ),
    },
    {
      id: "responsaveis",
      titulo: "4. Responsáveis, categorias e atribuição de chamados",
      icone: <Users className="w-5 h-5 text-slate-400" />,
      cor: "bg-slate-700",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>O cadastro de responsáveis reúne prestadores, administração, funcionários, gestão condominial e empresas terceirizadas, conforme as categorias cadastradas.</p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Acesse a área de Prestadores/Responsáveis disponível na gestão de chamados.</li>
            <li>Selecione a categoria adequada e cadastre o nome e os dados de contato solicitados.</li>
            <li>Quando a pessoa precisar entrar no aplicativo, faça o vínculo com o usuário/login correspondente. O cadastro de responsável e a conta de acesso precisam estar corretamente associados.</li>
            <li>Ao administrar um chamado, confira o responsável atual e altere-o quando a execução precisar ser transferida.</li>
            <li>Após a troca, confira se o novo responsável recebeu a atribuição e se os dados do chamado continuam corretos.</li>
          </ol>
          <p><strong>Atenção:</strong> o responsável pelo chamado é diferente de um profissional indicado para contratação particular pelo morador. As indicações não substituem a atribuição formal de um chamado do condomínio.</p>
        </div>
      ),
    },
    {
      id: "tipos",
      titulo: "5. Tipos de serviço, subserviços e responsável padrão",
      icone: <Tags className="w-5 h-5 text-teal-400" />,
      cor: "bg-teal-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>Essa configuração organiza os assuntos que o morador pode selecionar ao abrir um chamado e ajuda a encaminhar a solicitação ao responsável adequado.</p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Abra a configuração de Tipos de Serviço.</li>
            <li>Cadastre ou revise o tipo principal, por exemplo, Hidráulica, Elétrica ou Elevadores.</li>
            <li>Dentro do tipo, cadastre subserviços mais específicos, com nomes que ajudem o morador a identificar o problema.</li>
            <li>Quando apropriado, associe ao subserviço um responsável padrão. Esse vínculo facilita o encaminhamento inicial do chamado.</li>
            <li>Revise periodicamente os nomes e responsáveis para evitar opções duplicadas ou desatualizadas.</li>
          </ol>
          <p>O responsável padrão é uma referência de encaminhamento. A administração deve conferir a atribuição efetiva no chamado e ajustá-la quando necessário.</p>
        </div>
      ),
    },
    {
      id: "vcto",
      titulo: "6. VCTO: previsão, prazo e aprovação de alterações",
      icone: <CalendarClock className="w-5 h-5 text-amber-400" />,
      cor: "bg-amber-900/30",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p><strong>VCTO</strong> é a data de vencimento/previsão registrada para o atendimento do chamado. Ela serve para orientar o acompanhamento e a comunicação com o morador.</p>
          <p><strong>Cálculo do prazo inicial</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>O prazo inicial considera dias úteis, e não dias corridos.</li>
            <li>Quando o chamado é aberto após o meio-dia, o prazo inicial considerado é de dois dias úteis.</li>
            <li>Consulte sempre a data de VCTO apresentada no próprio chamado, pois ela representa a previsão registrada no sistema.</li>
          </ul>
          <p><strong>Alteração do VCTO pelo prestador</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>O prestador pode propor e registrar uma nova data futura para a conclusão do atendimento.</li>
            <li>A alteração feita pelo prestador é uma proposta de nova previsão e não deve ser confundida com uma aprovação automática.</li>
            <li>A nova data depende da aprovação do morador solicitante ou do síndico/subsíndico.</li>
            <li>O morador ou a administração deve avaliar se o novo prazo é razoável e compatível com a necessidade do atendimento.</li>
            <li>As alterações e respectivas decisões devem ser acompanhadas pelo histórico do chamado.</li>
          </ul>
          <p><strong>Papel da administração</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>O síndico e o subsíndico podem acompanhar as propostas de alteração e realizar a aprovação administrativa quando necessário.</li>
            <li>Em caso de divergência ou prazo excessivo, a administração deve alinhar uma previsão adequada com o prestador e o morador.</li>
            <li>Não considere uma data proposta como aprovada antes da manifestação do morador ou da administração.</li>
          </ul>
          <p className="text-amber-200">A data de VCTO é uma previsão operacional. Propostas, aprovações e mudanças devem ser comunicadas com transparência e acompanhadas pelo histórico do chamado.</p>
        </div>
      ),
    },
    {
      id: "atendimento",
      titulo: "7. Registrar atendimento, analisar e devolver",
      icone: <ClipboardList className="w-5 h-5 text-orange-400" />,
      cor: "bg-orange-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>O prestador utiliza a ação <strong>Registrar atendimento</strong>. Ele informa o que foi executado e se considera o problema resolvido.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Prestador informa que NÃO resolveu:</strong> registra o que fez, o que falta ou de que depende. O chamado permanece Em Andamento para continuidade.</li>
            <li><strong>Prestador informa que resolveu:</strong> registra o serviço realizado e o chamado passa para Em Análise. Isso não significa encerramento automático.</li>
            <li><strong>Validar:</strong> morador ou síndico/subsíndico confere o resultado. Se estiver resolvido, confirma a resolução e o status passa a Resolvido.</li>
            <li><strong>Devolver:</strong> se o problema persistir, escolha a opção de devolver para atendimento e informe obrigatoriamente o motivo. O chamado retorna para Em Andamento.</li>
          </ul>
          <p><strong>Boa prática:</strong> antes de confirmar ou devolver, leia o registro do prestador e os comentários do morador. Descreva o motivo da devolução de forma objetiva para orientar a próxima visita.</p>
        </div>
      ),
    },
    {
      id: "historico-anexos",
      titulo: "8. Histórico, comentários e anexos",
      icone: <History className="w-5 h-5 text-blue-400" />,
      cor: "bg-blue-900/50",
      conteudo: (
        <ul className="list-disc pl-5 space-y-2 text-slate-300 text-sm">
          <li>O histórico registra as movimentações e permite acompanhar a evolução do chamado.</li>
          <li>Leia os registros anteriores antes de alterar responsável, prazo ou situação.</li>
          <li>Arquivos enviados na abertura aparecem associados ao chamado; arquivos enviados durante uma atualização devem acompanhar a respectiva movimentação.</li>
          <li>Use anexos para documentar fotos do problema, comprovantes, relatórios e evidências úteis ao atendimento.</li>
          <li>Evite anexar documentos sem relação com o chamado e não inclua dados pessoais desnecessários.</li>
          <li>Os anexos de chamados são armazenados em área privada e acessados por usuários autorizados.</li>
        </ul>
      ),
    },
    {
      id: "email",
      titulo: "9. Notificações por e-mail",
      icone: <Mail className="w-5 h-5 text-green-400" />,
      cor: "bg-green-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>O sistema pode enviar e-mails para comunicar a abertura e as movimentações dos chamados. Os eventos e destinatários dependem das preferências configuradas.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Consulte Configurações de Notificações para verificar quais perfis recebem cada evento.</li>
            <li>As preferências podem ser específicas para abertura, atualização, troca de responsável, Em Análise, Resolvido e Devolvido, conforme as opções disponíveis.</li>
            <li>Confira se os e-mails dos usuários estão corretos antes de investigar falhas de entrega.</li>
            <li>O registro da movimentação no aplicativo é independente do envio do e-mail. Se uma mensagem não chegar, consulte primeiro o histórico do chamado.</li>
          </ul>
        </div>
      ),
    },
    {
      id: "whatsapp",
      titulo: "10. WhatsApp",
      icone: <MessageCircle className="w-5 h-5 text-green-400" />,
      cor: "bg-green-900/50",
      conteudo: (
        <ul className="list-disc pl-5 space-y-2 text-slate-300 text-sm">
          <li>O aplicativo pode preparar mensagens relacionadas à abertura de chamados e a contatos disponíveis.</li>
          <li>Confira o destinatário e o conteúdo antes de prosseguir.</li>
          <li>O WhatsApp abre com a mensagem preenchida; a pessoa precisa confirmar o envio no próprio WhatsApp.</li>
          <li>O recurso não deve ser tratado como envio automático. Mantenha telefones e números de WhatsApp atualizados nos cadastros.</li>
        </ul>
      ),
    },
    {
      id: "documentos",
      titulo: "11. Documentos do condomínio",
      icone: <FileText className="w-5 h-5 text-emerald-400" />,
      cor: "bg-emerald-900/50",
      conteudo: (
        <ul className="list-disc pl-5 space-y-2 text-slate-300 text-sm">
          <li>Utilize a área Documentos para publicar arquivos oficiais e organizá-los por categoria, como atas, contratos e regimento interno.</li>
          <li>Antes de enviar, confira o título, a categoria e o arquivo selecionado.</li>
          <li>Substitua ou atualize documentos quando houver nova versão, evitando manter orientações antigas como se fossem atuais.</li>
          <li>Os usuários visualizam os documentos conforme as permissões configuradas no aplicativo.</li>
        </ul>
      ),
    },
    {
      id: "agenda",
      titulo: "12. Agenda do condomínio",
      icone: <CalendarDays className="w-5 h-5 text-sky-400" />,
      cor: "bg-sky-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>A Agenda permite consultar os eventos e bloqueios cadastrados para o condomínio em uma visualização mensal.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Acesse a Agenda pela área administrativa para acompanhar os compromissos e períodos já registrados.</li>
            <li>Use a navegação do calendário para consultar outros dias e meses disponíveis.</li>
            <li>Considere os bloqueios ativos ao orientar moradores sobre a disponibilidade de espaços.</li>
            <li>A tela da Agenda é destinada à consulta. O cadastro e a manutenção das áreas, períodos e reservas são feitos nas respectivas telas de gestão.</li>
          </ul>
        </div>
      ),
    },
    {
      id: "areas-comuns",
      titulo: "13. Áreas comuns: cadastro e regras de utilização",
      icone: <Home className="w-5 h-5 text-emerald-400" />,
      cor: "bg-emerald-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>Na gestão de Áreas Comuns, a administração cadastra os espaços e define os parâmetros que serão considerados nas solicitações dos moradores.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Revise o nome e a situação da área, mantendo inativas as que não estiverem disponíveis para uso.</li>
            <li>Configure a modalidade de utilização e, quando aplicável, a capacidade permitida.</li>
            <li>Confira o limite mensal de utilizações, a antecedência mínima para solicitar e o prazo limite para cancelamento.</li>
            <li>Quando aplicável, configure taxa, necessidade de aprovação administrativa e regras de check-in.</li>
            <li>Antes de alterar uma regra, avalie o impacto sobre as solicitações futuras e comunique os moradores quando necessário.</li>
          </ul>
          <p>As opções efetivamente aplicáveis dependem da modalidade e dos parâmetros disponíveis no cadastro de cada área.</p>
        </div>
      ),
    },
    {
      id: "periodos",
      titulo: "14. Períodos e horários das áreas comuns",
      icone: <CalendarClock className="w-5 h-5 text-indigo-400" />,
      cor: "bg-indigo-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>Os períodos definem os horários em que uma área comum pode ser utilizada e em quais dias da semana cada período está disponível.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Associe o período à área comum correta e informe um nome que facilite a identificação.</li>
            <li>Defina os horários de início e término e selecione os dias da semana permitidos.</li>
            <li>Configure o intervalo para limpeza, quando necessário, para evitar sobreposição entre utilizações.</li>
            <li>Revise a ordem de exibição e mantenha ativos apenas os períodos que podem ser solicitados.</li>
            <li>Ao alterar horários ou dias permitidos, confira se a configuração corresponde às regras aprovadas para o espaço.</li>
          </ul>
        </div>
      ),
    },
    {
      id: "reservas",
      titulo: "15. Gestão de reservas",
      icone: <ClipboardList className="w-5 h-5 text-amber-400" />,
      cor: "bg-amber-900/40",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>Na área de Reservas, a administração acompanha as solicitações dos moradores e executa as ações administrativas disponíveis.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Utilize os filtros para localizar solicitações por situação ou pelos dados disponíveis na tela.</li>
            <li>Confira a unidade, a área comum, a data, o período e as demais informações antes de decidir.</li>
            <li>Quando a solicitação depender de aprovação, aprove ou recuse conforme as regras de utilização do condomínio.</li>
            <li>Quando necessário, utilize a opção de cancelamento administrativo disponível na gestão.</li>
            <li>Considere que algumas áreas podem ter aprovação automática, enquanto outras podem gerar solicitações pendentes, conforme os parâmetros configurados.</li>
          </ul>
          <p>O morador consulta a disponibilidade e solicita ou cancela suas próprias reservas pela área destinada a moradores, respeitando os prazos e limites configurados. A administração deve consultar a solicitação registrada antes de orientar sobre sua situação.</p>
          <p>Intenções de uso e registros de presença são recursos próprios de modalidades de ocupação e não devem ser tratados automaticamente como reservas convencionais.</p>
        </div>
      ),
    },
    {
      id: "moradores-unidades",
      titulo: "16. Moradores, unidades e perfis",
      icone: <UserRoundCog className="w-5 h-5 text-blue-400" />,
      cor: "bg-blue-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>A área de Moradores permite consultar os usuários vinculados ao condomínio e acompanhar as informações de unidade e perfil disponíveis para a administração.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Utilize a listagem para localizar moradores e conferir os dados apresentados.</li>
            <li>O subsíndico pode consultar a relação de moradores, mas as ações de alteração de cargos e transferência de titularidade são restritas ao síndico.</li>
            <li>O síndico pode utilizar as ações disponíveis para promover ou rebaixar cargos e, quando cabível, transferir a titularidade da unidade.</li>
            <li>A tela administrativa não é um cadastro geral para criar, editar ou excluir contas de usuário. O acesso e os dados de perfil seguem os fluxos próprios do aplicativo.</li>
            <li>A possibilidade de o morador alterar a unidade no próprio perfil depende da configuração do condomínio.</li>
          </ul>
          <p>Antes de qualquer alteração de cargo ou titularidade, confira cuidadosamente o usuário e a unidade envolvidos.</p>
        </div>
      ),
    },
    {
      id: "pets-veiculos",
      titulo: "17. Pets e veículos por unidade",
      icone: <PawPrint className="w-5 h-5 text-orange-400" />,
      cor: "bg-orange-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>Os cadastros de pets e veículos ajudam a manter atualizadas as informações vinculadas a cada unidade.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Localize a unidade correta antes de consultar ou administrar os registros.</li>
            <li>O síndico e o subsíndico podem gerenciar os dados de pets e veículos das unidades conforme as opções disponíveis.</li>
            <li>O morador pode administrar os registros vinculados à própria unidade.</li>
            <li>Confira os dados antes de salvar alterações e mantenha somente informações necessárias e atualizadas.</li>
            <li>As fotos desses cadastros são armazenadas em área privada e devem ser acessadas somente pelas pessoas autorizadas.</li>
          </ul>
        </div>
      ),
    },
    {
      id: "telefones-uteis",
      titulo: "18. Telefones úteis",
      icone: <Phone className="w-5 h-5 text-teal-400" />,
      cor: "bg-teal-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>A área de Telefones Úteis reúne contatos importantes para consulta dos moradores.</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Cadastre um nome claro para identificar cada contato e selecione a categoria adequada.</li>
            <li>Informe o telefone e, quando disponível, o número de WhatsApp.</li>
            <li>Use a descrição para acrescentar orientações úteis, sem incluir informações pessoais desnecessárias.</li>
            <li>Revise a prioridade e a ordem de exibição para organizar a lista.</li>
            <li>Mantenha ativos apenas os contatos válidos e atualize os números sempre que houver mudança.</li>
          </ul>
        </div>
      ),
    },
    {
      id: "classificados",
      titulo: "19. Classificados: administração, publicação e renovação",
      icone: <Store className="w-5 h-5 text-amber-400" />,
      cor: "bg-amber-900/40",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>Classificados é o espaço de anúncios entre moradores. Não deve ser confundido com os chamados de manutenção nem com o cadastro de Profissionais Indicados, que serve para divulgar contatos de profissionais para serviços particulares.</p>
          <p><strong>Configurações do módulo</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>A configuração do condomínio define o prazo de validade dos anúncios por meio de <code>classificados_validade_dias</code>. Se não houver valor configurado, a função de renovação utiliza 30 dias.</li>
            <li>A configuração <code>classificados_aprovacao</code> determina se a publicação segue o modo automático ou exige aprovação administrativa.</li>
            <li>O comportamento efetivo deve ser conferido na configuração vigente do condomínio. Não presuma que todos os anúncios serão publicados automaticamente ou que todos dependerão de aprovação.</li>
          </ul>
          <p><strong>Acompanhamento das situações</strong></p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Pendente:</strong> aguarda aprovação quando a configuração exige análise administrativa.</li>
            <li><strong>Ativo:</strong> publicação disponível aos moradores até o fim da validade.</li>
            <li><strong>Rejeitado:</strong> publicação não aprovada; quando houver motivo registrado, ele pode ser consultado pelo anunciante.</li>
            <li><strong>Encerrado:</strong> situação exibida na área Meus Anúncios.</li>
            <li><strong>Expirado:</strong> prazo de publicação terminou e o anúncio deixa de aparecer na listagem pública.</li>
          </ul>
          <p><strong>Renovação</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>A função de renovação aceita anúncios com status Ativo ou Expirado, desde que não estejam em processo de exclusão.</li>
            <li>O morador autor pode renovar o próprio anúncio. A administração do condomínio também pode executar a renovação, conforme a permissão administrativa.</li>
            <li>Quando a renovação é feita pela administração, o anúncio volta a Ativo. Quando solicitada pelo morador, o resultado depende da configuração: modo automático ativa a publicação; modo com aprovação deixa o anúncio Pendente.</li>
            <li>Na ativação, o sistema registra a nova data de publicação e calcula a validade usando o prazo configurado (padrão de 30 dias). Se ficar pendente, a data de publicação e a validade permanecem sem preenchimento até a aprovação.</li>
            <li>A renovação cancela a data de exclusão programada, registra a data da renovação, incrementa o contador de renovações e limpa eventual motivo de rejeição anterior.</li>
          </ul>
          <p><strong>Diferença entre editar e renovar</strong></p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Editar altera categoria, tipo, título, descrição, valor, contato e fotos, sem modificar status, validade ou histórico de renovação.</li>
            <li>Renovar solicita novo período de publicação e pode alterar o status conforme as regras acima.</li>
            <li>Anúncios em processo de exclusão não podem ser editados nem renovados pela função analisada.</li>
          </ul>
          <p className="text-amber-200">O procedimento de encerramento manual e a rotina administrativa de exclusão definitiva não foram incluídos como instruções operacionais porque ainda não foram confirmados no código analisado.</p>
        </div>
      ),
    },
    {
      id: "indicacoes",
      titulo: "20. Profissionais indicados aos moradores",
      icone: <UserCircle className="w-5 h-5 text-teal-400" />,
      cor: "bg-teal-900/50",
      conteudo: (
        <ul className="list-disc pl-5 space-y-2 text-slate-300 text-sm">
          <li>Cadastre profissionais que podem ser consultados pelos moradores para serviços particulares.</li>
          <li>Informe especialidade e contatos úteis, mantendo os dados atualizados.</li>
          <li>Essas indicações não equivalem à contratação pelo condomínio nem à atribuição de chamados de manutenção.</li>
        </ul>
      ),
    },
    {
      id: "usuarios",
      titulo: "21. Usuários, perfis e permissões",
      icone: <Shield className="w-5 h-5 text-blue-400" />,
      cor: "bg-blue-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Síndico e subsíndico:</strong> mesmas permissões administrativas nas funções de gestão, respeitadas as exceções específicas de cada recurso.</li>
            <li><strong>Morador:</strong> acessa os recursos destinados aos moradores, abre e acompanha os próprios chamados, comenta, anexa arquivos e participa da validação da resolução.</li>
            <li><strong>Prestador:</strong> acessa os chamados atribuídos a ele, registra os atendimentos permitidos e pode propor uma nova data de VCTO, sujeita à aprovação do morador ou da administração.</li>
            <li><strong>Porteiro:</strong> possui acesso direcionado ao painel da Portaria, conforme as permissões desse perfil. Não deve utilizar funcionalidades administrativas que não estejam liberadas para sua função.</li>
          </ul>
          <p>Na área de Gestão, utilize as opções disponíveis para administrar acessos e dados institucionais. Confira o perfil antes de conceder ou alterar permissões.</p>
        </div>
      ),
    },
    {
      id: "config",
      titulo: "22. Configurações do condomínio",
      icone: <Settings className="w-5 h-5 text-purple-400" />,
      cor: "bg-purple-900/50",
      conteudo: (
        <ul className="list-disc pl-5 space-y-2 text-slate-300 text-sm">
          <li>Revise os dados institucionais, como nome, logotipo e endereço, quando esses campos estiverem disponíveis.</li>
          <li>Revise as configurações de notificação e os destinatários por evento.</li>
          <li>Após qualquer alteração, confira se os dados foram salvos e se a apresentação do aplicativo continua correta.</li>
          <li>As configurações administrativas são destinadas ao síndico e ao subsíndico.</li>
        </ul>
      ),
    },
    {
      id: "portaria",
      titulo: "23. Portaria: autorizações e controle de acesso",
      icone: <DoorOpen className="w-5 h-5 text-cyan-400" />,
      cor: "bg-cyan-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>A área de Portaria reúne recursos para organizar as autorizações de entrada no condomínio. O objetivo é permitir que os acessos sejam registrados com identificação, finalidade e período de validade.</p>

          <p><strong>Liberação de acesso</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Acesse a área Portaria e entre em <strong>Liberação de acesso</strong>.</li>
            <li>Confira a unidade e o morador relacionados à autorização. Na administração, selecione corretamente o morador/unidade a que o acesso pertence.</li>
            <li>Informe o nome da pessoa autorizada e os demais dados de identificação solicitados, como documento e finalidade da visita.</li>
            <li>Selecione a categoria adequada: <strong>Visitante</strong>, <strong>Prestador</strong> ou <strong>Entregador</strong>.</li>
            <li>Informe a data e o horário de início e, quando aplicável, a data e o horário de término.</li>
            <li>Revise todos os dados antes de confirmar a autorização.</li>
          </ul>

          <p><strong>Categoria e modalidade são informações diferentes</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Categoria:</strong> identifica o tipo de pessoa que terá acesso: visitante, prestador ou entregador.</li>
            <li><strong>Acesso único:</strong> autorização destinada a uma entrada específica.</li>
            <li><strong>Acesso por período:</strong> autorização válida durante o intervalo de datas e horários informado.</li>
          </ul>

          <p><strong>Períodos e autorizações permanentes</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Na modalidade por período, informe o início e o término da autorização.</li>
            <li>O horário final precisa ser posterior ao horário inicial. Períodos curtos, como uma hora, também podem ser cadastrados, desde que respeitem essa regra.</li>
            <li>Quando a opção permanente estiver disponível e for selecionada, o sistema utiliza o prazo previsto para essa modalidade.</li>
            <li>Confira cuidadosamente as datas e os horários para evitar autorizações com validade diferente da desejada.</li>
          </ul>

          <p><strong>QR Code e cancelamento</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Após o cadastro, o sistema disponibiliza a geração do QR Code da autorização, conforme o recurso apresentado na tela.</li>
            <li>Confira se a autorização está vinculada à pessoa e à unidade corretas antes de utilizar ou compartilhar o código.</li>
            <li>Quando uma autorização não for mais necessária, utilize a opção de cancelamento disponível no respectivo registro.</li>
            <li>O cancelamento deve ser realizado quando houver desistência, alteração dos planos ou necessidade de interromper uma autorização.</li>
          </ul>

          <p className="text-amber-200">A Portaria deve ser utilizada com atenção à identificação das pessoas e à validade das autorizações. A existência de um cadastro não dispensa a conferência das informações e dos procedimentos de segurança do condomínio.</p>
        </div>
      ),
    },
    {
      id: "entregas",
      titulo: "24. Entregas: gestão de encomendas na portaria",
      icone: <Package className="w-5 h-5 text-amber-400" />,
      cor: "bg-amber-900/30",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>O módulo Entregas organiza o recebimento e a retirada de encomendas na portaria, mantendo registros das movimentações e permitindo relacionar as encomendas às unidades e aos destinatários.</p>

          <p><strong>Encomendas esperadas</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>O morador pode cadastrar uma encomenda esperada pela área Entregas do aplicativo.</li>
            <li>O cadastro prévio ajuda a portaria a identificar a encomenda quando ela chegar e a relacioná-la ao destinatário correto.</li>
            <li>A administração pode orientar os moradores a manter os dados informados atualizados e cadastrar previamente as encomendas quando possível.</li>
          </ul>

          <p><strong>Recebimento na portaria</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Acesse o painel de Entregas da Portaria para consultar os registros e realizar as operações disponíveis.</li>
            <li>Quando existir uma encomenda esperada, localize o cadastro correspondente e registre o recebimento.</li>
            <li>Quando não existir cadastro prévio, a portaria também pode registrar um recebimento direto, conforme a opção disponível no painel.</li>
            <li>Confira os dados da unidade e do destinatário antes de concluir o registro.</li>
            <li>Quando necessário, registre uma foto da encomenda no momento do recebimento.</li>
          </ul>

          <p><strong>Retirada da encomenda</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Quando a encomenda for retirada, utilize a ação de confirmação de retirada no registro correspondente.</li>
            <li>Informe os dados solicitados sobre quem está retirando a encomenda, incluindo nome e relação com o destinatário, quando aplicável.</li>
            <li>Confira os dados antes de confirmar a operação.</li>
            <li>Quando necessário, registre uma foto relacionada à retirada.</li>
          </ul>

          <p><strong>Histórico e rastreabilidade</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>O histórico permite consultar os eventos registrados, como criação, recebimento e retirada.</li>
            <li>Os registros podem identificar quem realizou cada operação e apresentar os dados relacionados à origem e ao destinatário da encomenda.</li>
            <li>As fotos anexadas ficam associadas aos respectivos registros e podem ser consultadas conforme as permissões de acesso.</li>
            <li>Em caso de dúvida ou divergência, consulte o histórico antes de realizar qualquer novo procedimento.</li>
          </ul>

          <p><strong>Fotos e anexos</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>As fotos de recebimento e retirada devem estar nos formatos JPG/JPEG ou WEBP.</li>
            <li>O limite de tamanho é de 5 MB por imagem.</li>
            <li>Confira se a imagem corresponde à encomenda e ao evento registrado antes de concluir o envio.</li>
          </ul>

          <p><strong>Comunicação por WhatsApp</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Quando disponível, o aplicativo prepara uma mensagem com as informações da encomenda e abre o WhatsApp.</li>
            <li>Confira o destinatário e o conteúdo da mensagem antes de prosseguir.</li>
            <li>O envio depende da confirmação manual no próprio WhatsApp. A abertura da conversa não significa que a mensagem foi enviada.</li>
          </ul>

          <p className="text-amber-200">O módulo Entregas é diferente das autorizações de acesso da Portaria. O registro de uma encomenda não substitui uma autorização de entrada, e uma autorização para entregador não substitui o registro de recebimento da encomenda.</p>
        </div>
      ),
    },
    {
      id: "lgpd",
      titulo: "25. LGPD e proteção de dados pessoais",
      icone: <ShieldCheck className="w-5 h-5 text-emerald-400" />,
      cor: "bg-emerald-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>O INDOOR possui uma Política de Privacidade que explica como os dados pessoais são tratados no aplicativo e quais cuidados devem ser observados na utilização das informações. O tratamento deve respeitar a Lei Geral de Proteção de Dados Pessoais (LGPD – Lei nº 13.709/2018).</p>

          <p><strong>Responsabilidades da administração</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Utilize os dados dos moradores, funcionários, prestadores e visitantes somente para finalidades relacionadas à administração e à operação do condomínio.</li>
            <li>Evite coletar, cadastrar ou compartilhar informações pessoais que não sejam necessárias para a finalidade do serviço.</li>
            <li>Não compartilhe senhas, credenciais de acesso, documentos ou informações pessoais com pessoas que não tenham autorização.</li>
            <li>Restrinja o acesso a documentos, anexos, fotos e cadastros às pessoas que efetivamente precisam dessas informações para exercer suas funções.</li>
            <li>Tenha cuidado especial com documentos de identificação, telefones, dados de unidades, imagens e informações de acesso à Portaria.</li>
            <li>Ao enviar mensagens por e-mail ou WhatsApp, confira os destinatários e evite expor dados pessoais desnecessários.</li>
          </ul>

          <p><strong>Privacidade e segurança no aplicativo</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Os usuários devem acessar somente as informações permitidas pelo próprio perfil e pelas permissões do aplicativo.</li>
            <li>Arquivos e imagens armazenados em áreas privadas devem ser acessados somente por usuários autorizados.</li>
            <li>Mantenha os dados cadastrais atualizados e comunique à administração eventuais erros ou inconsistências.</li>
            <li>Não utilize informações obtidas no aplicativo para finalidades particulares ou alheias à administração condominial.</li>
            <li>Ao identificar possível acesso indevido, exposição ou uso inadequado de dados, comunique a administração para que a situação seja avaliada.</li>
          </ul>

          <p><strong>Política de Privacidade e registro de ciência</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Acesse a opção <strong>LGPD</strong> disponível no cabeçalho do aplicativo para consultar a Política de Privacidade.</li>
            <li>Leia o documento para compreender como os dados pessoais são tratados e protegidos pelo INDOOR.</li>
            <li>Quando solicitado, o usuário deve registrar sua ciência da versão vigente da Política de Privacidade.</li>
            <li>O registro de ciência fica associado ao usuário e à versão da política apresentada no aplicativo.</li>
            <li>O registro de ciência não substitui os demais deveres legais relativos à proteção de dados pessoais.</li>
          </ul>

          <p className="text-amber-200">A proteção de dados é responsabilidade de todos os usuários. A administração deve atuar com prudência, limitar o acesso às informações e utilizar os dados pessoais somente para finalidades legítimas relacionadas ao condomínio.</p>
        </div>
      ),
    },
  ];

  return (
    <div className="flex-1 w-full flex flex-col items-center p-4 md:p-12 bg-slate-900 min-h-screen">
      <div className="w-full max-w-3xl flex flex-col gap-6">
        <Header />

        <div className="flex items-center gap-3 bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-sm">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Settings className="w-7 h-7 text-blue-500" />
              Manual do Síndico e Subsíndico
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Guia administrativo do App INDOOR: chamados, reservas, áreas comuns, moradores, Portaria, entregas, cadastros, comunicação e proteção de dados.
            </p>
          </div>
        </div>

        <div className="bg-orange-900/20 border border-orange-700/50 p-4 rounded-xl flex gap-3 text-orange-200 text-sm">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <p>
            O síndico e o subsíndico possuem as mesmas permissões administrativas nas funções de gestão, respeitadas as exceções específicas de cada recurso. Utilize o histórico dos chamados e das entregas para manter decisões, prazos e movimentações documentados.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {secoes.map((secao) => (
            <div
              key={secao.id}
              className="bg-slate-800 border border-slate-700 rounded-xl shadow-sm overflow-hidden transition-all"
            >
              <button
                onClick={() => toggleItem(secao.id)}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-slate-700/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${secao.cor}`}>
                    {secao.icone}
                  </div>
                  <span className="font-semibold text-white">
                    {secao.titulo}
                  </span>
                </div>

                {aberto === secao.id
                  ? <ChevronUp className="w-5 h-5 text-slate-400" />
                  : <ChevronDown className="w-5 h-5 text-slate-400" />}
              </button>

              {aberto === secao.id && (
                <div className="px-5 pb-5 pt-0 border-t border-slate-700">
                  <div className="pt-3">{secao.conteudo}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}