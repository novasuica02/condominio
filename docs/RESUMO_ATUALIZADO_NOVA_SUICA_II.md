# Visão geral do projeto — Condomínio Nova Suíça II

**Documento atualizado em:** novembro de 2026  
**Aplicação:** Nova Suíça II  
**Tecnologias principais:** Next.js 16, React 19, TypeScript, Tailwind CSS e Supabase  
**Hospedagem:** Vercel

> Este documento substitui a descrição inicial do projeto, que refletia uma etapa anterior do desenvolvimento. Ele apresenta uma visão funcional e técnica de alto nível. Para detalhes de tabelas, colunas, funções SQL, políticas RLS e APIs, consulte `DOCUMENTACAO_COMPLETA_NOVA_SUICA_II.md`.

---

## 1. Apresentação

O Nova Suíça II é uma aplicação web desenvolvida para centralizar a comunicação, os serviços e rotinas administrativas do condomínio. A plataforma reúne recursos utilizados por moradores, síndico, subsíndico e prestadores de serviços, com acesso condicionado ao perfil do usuário e às regras de autorização do sistema.

A aplicação foi pensada para uso prioritário em celulares, mantendo também acesso por computadores. Seu objetivo é facilitar o acesso às informações do condomínio, organizar solicitações e chamados, apoiar a gestão das áreas comuns e oferecer canais digitais de consulta e comunicação.

O sistema utiliza autenticação individual e integra o banco de dados, o armazenamento de arquivos e as políticas de segurança do Supabase.

## 2. Perfis de acesso

### 2.1. Síndico

É o perfil administrativo principal. Conforme as permissões implementadas, pode realizar atividades como:

- Administrar chamados, atribuições, acompanhamentos e validações.
- Gerenciar moradores, unidades e prestadores.
- Publicar e administrar avisos.
- Configurar áreas comuns, modalidades, períodos e regras de utilização.
- Consultar e administrar reservas.
- Gerenciar a agenda e os eventos do condomínio.
- Administrar telefones úteis.
- Gerenciar informações de pets e veículos vinculados às unidades.
- Administrar profissionais indicados e outras informações de gestão disponíveis no sistema.
- Gerenciar configurações e acessos administrativos permitidos.

### 2.2. Subsíndico

O subsíndico possui os mesmos poderes de gestão do síndico nas funcionalidades administrativas aplicáveis, incluindo o gerenciamento e a validação de chamados.

Operações específicas relacionadas à titularidade do cargo de síndico podem continuar restritas ao titular. A autorização efetiva deve ser verificada na implementação de cada funcionalidade, nas APIs e nas regras do banco de dados.

### 2.3. Morador

O morador utiliza a plataforma para acompanhar informações e acessar os serviços disponibilizados pelo condomínio. Entre os recursos estão:

- Consultar avisos e comunicados.
- Abrir chamados e acompanhar seu andamento e histórico.
- Consultar a agenda do condomínio.
- Consultar áreas comuns, modalidades, períodos e regras de utilização.
- Consultar disponibilidade e solicitar reservas, conforme as regras de cada área.
- Consultar a relação de moradores e os contatos disponibilizados.
- Consultar e atualizar os dados permitidos do próprio perfil.
- Consultar e gerenciar informações de pets e veículos vinculados à própria unidade, conforme as permissões.
- Consultar telefones úteis.
- Utilizar os classificados e outros recursos habilitados para moradores.

A possibilidade de alterar a unidade no perfil depende da configuração do condomínio e das permissões aplicáveis.

### 2.4. Prestador de serviços

O prestador possui acesso direcionado aos chamados que lhe foram atribuídos. Conforme as regras do sistema, pode consultar os dados necessários ao atendimento, acompanhar o histórico e registrar informações operacionais permitidas.

O perfil de prestador não possui as permissões administrativas do síndico ou do subsíndico. Também não deve ser considerado autorizado a alterar diretamente campos restritos à gestão, como o VCTO.

## 3. Módulos e recursos da aplicação

### Comunicação e informações

- **Mural de avisos:** publicação e consulta de comunicados do condomínio, com suporte a anexos conforme a funcionalidade disponível.
- **Telefones úteis:** consulta de contatos organizados por categoria.
- **Manuais de ajuda:** orientações específicas para moradores, prestadores e administração.

### Chamados e serviços

- Abertura de solicitações pelos usuários autorizados.
- Classificação por tipo e subserviço.
- Encaminhamento para prestadores conforme as configurações.
- Acompanhamento de status, prazo e histórico.
- Registro de atendimentos e movimentações.
- Recursos de gestão e validação para os perfis administrativos.

Os prazos e regras de SLA/VCTO dependem da implementação vigente. Antes de alterar ou documentar uma regra específica de cálculo, deve-se conferir a função e o fluxo atualmente utilizados no sistema.

### Agenda, áreas comuns e reservas

- Consulta da agenda e dos eventos do condomínio.
- Cadastro e administração de eventos pelos perfis autorizados.
- Configuração das áreas comuns e de suas modalidades de utilização.
- Definição de períodos, disponibilidade e regras de reserva.
- Solicitação e acompanhamento de reservas pelos moradores, respeitando antecedência, limites, bloqueios e demais regras configuradas.
- Aprovação automática ou análise administrativa, conforme a configuração aplicável.

A agenda é um recurso de consulta de eventos e bloqueios; a administração de eventos e a solicitação de reservas ocorrem nos módulos próprios.

### Cadastro e informações das unidades

- Gestão de moradores e unidades pelos perfis administrativos autorizados.
- Consulta de moradores e contatos disponibilizados.
- Registro e consulta de informações de pets e veículos vinculados às unidades, respeitando as permissões.
- Atualização dos dados de perfil dentro dos limites definidos pelo sistema.

### Classificados

O módulo de classificados permite disponibilizar anúncios entre usuários do condomínio. As categorias, regras de aprovação, prazo de publicação, edição, renovação e encerramento são determinadas pelas configurações e regras implementadas.

### Profissionais indicados

O sistema disponibiliza informações de profissionais indicados. A inclusão e a administração dessas indicações seguem o fluxo administrativo vigente; não se deve presumir a existência de um formulário público para o morador cadastrar diretamente um profissional.

## 4. Tecnologias e serviços

- **Next.js 16 (App Router):** estrutura da aplicação, páginas, layouts e rotas de servidor.
- **React 19:** construção da interface.
- **TypeScript:** tipagem e apoio à manutenção do código.
- **Tailwind CSS:** estilização.
- **Radix UI e componentes relacionados:** elementos de interface acessíveis e reutilizáveis.
- **Lucide React:** ícones.
- **Supabase Auth:** autenticação de usuários.
- **Supabase Database:** persistência de dados.
- **Supabase Storage:** armazenamento de arquivos.
- **Row Level Security (RLS):** controle de acesso aos dados no banco.
- **Resend:** envio de notificações por e-mail nos fluxos implementados.
- **Vercel:** hospedagem e publicação da aplicação.

As versões instaladas e os comandos disponíveis devem ser conferidos no `package.json` e no arquivo de lock do repositório.

## 5. Segurança e autorização

O acesso à aplicação é dividido por perfis e contexto do condomínio. A segurança não depende somente de esconder botões ou restringir páginas: deve considerar também as rotas de API, operações no servidor, funções do banco de dados e políticas RLS.

Pontos importantes para manutenção:

- Não confiar apenas no perfil informado pelo navegador.
- Validar a identidade e a autorização no servidor e no banco, conforme o fluxo.
- Preservar o isolamento dos dados entre condomínios.
- Revisar políticas RLS sempre que tabelas ou operações forem alteradas.
- Manter chaves secretas exclusivamente no ambiente do servidor.
- Tratar arquivos armazenados conforme a política de acesso do respectivo bucket.

Uma descrição resumida de segurança não substitui a auditoria das políticas efetivamente instaladas no Supabase.

## 6. E-mails e automações

O projeto utiliza o Resend para os fluxos de notificação por e-mail implementados, especialmente os relacionados a chamados. Os eventos, destinatários e condições de envio devem ser conferidos nas rotas e funções vigentes antes de qualquer alteração.

Há também referências a tarefas agendadas e variáveis de ambiente da Vercel. Horários, frequência e comportamento de cada rotina devem ser verificados na configuração ativa da plataforma e no código correspondente.

## 7. Estrutura do repositório

A organização geral segue a estrutura do Next.js:

| Caminho | Responsabilidade |
|---|---|
| `app/` | Páginas, layouts e rotas da aplicação. |
| `app/api/` | Rotas de API. |
| `app/ajuda/` | Manuais de ajuda por perfil. |
| `components/` | Componentes reutilizáveis da interface. |
| `lib/` | Clientes, utilitários e integrações. |
| `lib/supabase/` | Configuração dos clientes Supabase. |
| `docs/` | Documentação técnica e funcional do projeto. |
| `proxy.ts` | Integração de sessão nas requisições abrangidas pelo proxy. |

A estrutura pode evoluir. Consulte o repositório para confirmar os caminhos e arquivos existentes antes de incluir novas referências.

## 8. Histórico e evolução

O projeto começou com um conjunto mais enxuto de recursos, concentrado em autenticação, avisos, chamados, prestadores, documentos e gestão de acessos.

Ao longo do desenvolvimento, foram incorporados ou ampliados módulos administrativos e de uso cotidiano, incluindo agenda, áreas comuns, reservas, classificados, informações de unidades, pets e veículos, telefones úteis e notificações por e-mail.

A descrição antiga também registrava como planos futuros itens que, desde então, passaram a ter implementação ou foram ampliados. Por isso, aquele texto não deve ser usado isoladamente como retrato do estado atual.

## 9. Projetos futuros e pontos que exigem validação

Os itens abaixo não devem ser considerados funcionalidades concluídas apenas por aparecerem em planejamentos anteriores:

- **Portaria virtual:** depende de definição operacional, integração com fornecedor e validações de segurança e privacidade.
- **Câmeras ao vivo:** depende de informações dos equipamentos e da rede, avaliação de segurança e análise de privacidade/LGPD.
- **Integração oficial com WhatsApp:** depende da escolha e configuração de um provedor/API e da implementação correspondente.

Outras melhorias podem ser planejadas conforme as necessidades do condomínio.

## 10. Documentos relacionados

- `README.md` — apresentação do repositório, instalação, configuração e comandos.
- `docs/DOCUMENTACAO_COMPLETA_NOVA_SUICA_II.md` — documentação técnica e funcional detalhada.
- `app/ajuda/page.tsx` — manual apresentado aos moradores e prestadores.
- `app/ajuda/sindico/page.tsx` — manual apresentado ao síndico e ao subsíndico.

## 11. Observação sobre a documentação

Este documento é uma visão geral atualizada, não um inventário definitivo do banco de dados. O arquivo antigo continha tabelas, colunas, políticas e funções de uma etapa anterior do projeto. Esses detalhes podem ter mudado com as evoluções do sistema.

Para manutenção que envolva banco de dados, segurança, permissões ou regras de negócio, confirme sempre a implementação atual no código e no Supabase antes de executar alterações.
