# App INDOOR

Aplicação web de gestão e comunicação condominial. O **App INDOOR** reúne ferramentas para moradores, síndico, subsíndico, prestadores de serviços e equipe de portaria, com acesso controlado por perfil e dados vinculados ao condomínio.

O projeto é utilizado no Condomínio Nova Suíça II e foi desenvolvido para centralizar a comunicação, os serviços, a administração, o controle de acesso e as operações da portaria em uma única plataforma, com experiência prioritariamente mobile.

> **Atenção:** este repositório contém o código da aplicação. As credenciais, configurações do Supabase e demais serviços devem ser fornecidas por variáveis de ambiente. Nunca publique arquivos `.env.local` ou chaves reais.

## Funcionalidades por perfil

### Síndico

Perfil administrativo responsável pela gestão do condomínio. Entre as funcionalidades disponíveis estão:

- Gestão de chamados, acompanhamento, atribuição, movimentações e validação.
- Administração de moradores, unidades e prestadores.
- Gestão de avisos e informações do condomínio.
- Configuração de áreas comuns, modalidades, períodos e regras de reserva.
- Consulta e gestão de reservas.
- Gestão de agenda e eventos.
- Administração de telefones úteis.
- Gestão de informações de pets e veículos vinculados às unidades.
- Gestão de profissionais indicados aos moradores.
- Administração de classificados.
- Gestão de documentos do condomínio.
- Configuração de notificações.
- Administração de categorias, tipos de serviço, subserviços e responsáveis.
- Acesso aos recursos administrativos da portaria, conforme as permissões implementadas.
- Consulta e acompanhamento das operações de entregas da portaria, incluindo histórico e registros disponíveis.

### Subsíndico

O perfil de subsíndico possui os mesmos poderes de gestão do síndico nas funcionalidades administrativas aplicáveis, incluindo o gerenciamento e a validação de chamados.

Algumas operações relacionadas à titularidade do cargo de síndico podem permanecer restritas ao próprio síndico. As permissões efetivas são determinadas pelas regras implementadas no sistema.

### Morador

O morador utiliza a aplicação para consultar informações e acessar os serviços do condomínio. Entre as funcionalidades disponíveis estão:

- Consultar avisos e comunicados.
- Abrir chamados e acompanhar seu andamento.
- Consultar o histórico de movimentações dos chamados.
- Enviar fotos, documentos e outros anexos permitidos na abertura e nas atualizações de chamados.
- Consultar a agenda do condomínio.
- Consultar áreas comuns, regras e disponibilidade.
- Solicitar reservas e acompanhar suas solicitações.
- Consultar moradores e contatos disponibilizados pelo condomínio.
- Consultar e, conforme as permissões, atualizar dados do próprio perfil.
- Consultar e gerenciar informações de pets e veículos vinculados à sua unidade, conforme as permissões.
- Consultar telefones úteis.
- Acessar classificados e profissionais indicados.
- Criar e administrar autorizações de acesso para visitantes, prestadores e entregadores.
- Gerar QR Codes para as autorizações de acesso, conforme as regras estabelecidas.
- Cadastrar encomendas esperadas, facilitando a identificação de entregas destinadas à sua unidade.
- Acompanhar o recebimento e a situação das encomendas cadastradas, conforme os recursos disponíveis.

### Prestador de serviços

O prestador acessa as funcionalidades relacionadas aos serviços que lhe foram atribuídos. Conforme as regras do sistema, pode:

- Consultar chamados atribuídos.
- Acompanhar informações e histórico do atendimento.
- Registrar movimentações e atualizações do atendimento.
- Consultar anexos disponibilizados no chamado.
- Informar e atualizar a previsão de atendimento (SLA/VCTO), conforme as regras aplicáveis.
- Encaminhar o chamado para análise após concluir sua etapa de atendimento.

O perfil de prestador não possui permissões administrativas de síndico ou subsíndico. A alteração direta de informações restritas e a validação final do chamado seguem as permissões específicas de cada perfil.

### Porteiro

O perfil de porteiro é destinado à equipe responsável pelo controle operacional de entradas e saídas de visitantes e pelo atendimento das operações de recebimento e retirada de encomendas.

No painel operacional da portaria, estão disponíveis:

- Validação de QR Codes de autorização.
- Registro de entrada de visitantes.
- Registro de saída de visitantes.
- Consulta dos visitantes que constam como presentes no condomínio.
- Visualização de solicitações de autorização que aguardam resposta do morador.
- Consulta das movimentações recentes de entrada e saída.
- Atualização dos dados exibidos no painel.
- Consulta de encomendas esperadas cadastradas pelos moradores.
- Registro de recebimento de encomendas esperadas.
- Registro de recebimentos diretos, quando a encomenda não possui cadastro prévio.
- Confirmação da retirada de encomendas.
- Registro de informações sobre a pessoa que retirou a encomenda.
- Inclusão de fotos nos registros de recebimento e retirada.
- Consulta do histórico de entregas, com eventos, datas, responsáveis e anexos disponíveis.

A validação de QR Code pode ser realizada pela leitura com a câmera do dispositivo, quando o navegador oferece suporte, ou pela digitação/colagem manual do token.

**Importante:** o painel operacional da portaria apresenta as solicitações que aguardam autorização, mas não realiza a aprovação ou rejeição pelo porteiro. A decisão cabe ao morador responsável pela autorização. A criação e a administração das autorizações são realizadas nas áreas próprias do sistema.

O acesso ao painel depende de usuário autenticado e de vínculo ativo com a equipe de portaria, ou de permissão administrativa correspondente.

> As funcionalidades e permissões podem variar conforme a configuração do condomínio e as regras de autorização implementadas no banco de dados e nas APIs.

## Módulos da aplicação

### Chamados

O módulo de chamados centraliza solicitações de manutenção e serviços do condomínio.

Principais recursos:

- Abertura de chamados por moradores.
- Classificação por tipo de serviço e subserviço.
- Definição de responsáveis e prestadores.
- Acompanhamento de status e prazo de atendimento.
- Registro de movimentações e histórico.
- Inclusão de anexos na abertura e nas atualizações.
- Notificações relacionadas à abertura, atualização e transferência de prestador.
- Encaminhamento para análise e validação conforme o perfil do usuário.

Os status utilizados incluem `aberto`, `em_andamento`, `em_analise` e `resolvido`.

As regras de prazo e as permissões para alteração e encerramento são controladas pela aplicação e pelas funções de autorização do sistema.

### Portaria e controle de acesso

O módulo de portaria permite que moradores gerenciem autorizações de acesso e que a equipe de portaria registre as movimentações correspondentes.

O fluxo utiliza QR Codes vinculados às autorizações. O painel operacional permite registrar entradas e saídas e consultar a situação dos visitantes e as movimentações recentes.

A leitura por câmera depende de suporte do navegador e de contexto seguro (HTTPS ou localhost). A validação manual do token também está disponível.

### Entregas e encomendas

O módulo de Entregas integra a rotina da portaria com os moradores, permitindo controlar o recebimento e a retirada de encomendas destinadas às unidades do condomínio.

O sistema contempla dois fluxos principais:

**1. Encomendas esperadas**

- O morador cadastra previamente uma encomenda que aguarda recebimento.
- A portaria consulta as encomendas esperadas.
- No momento da chegada, o funcionário registra o recebimento e pode incluir uma foto.
- A encomenda passa a constar no controle de entregas, vinculada ao cadastro original.

**2. Recebimento direto**

- A portaria pode registrar uma encomenda mesmo quando não existe cadastro prévio do morador.
- O registro identifica a unidade e as informações do destinatário.
- Também permite anexar uma foto do recebimento.

**Retirada de encomendas**

- A portaria registra a confirmação da retirada.
- O registro pode incluir o nome de quem retirou e sua relação com o destinatário.
- O sistema mantém a identificação do funcionário responsável pela confirmação.
- É possível anexar uma foto relacionada à retirada.

**Histórico e rastreabilidade**

O módulo possui uma área de histórico que permite consultar os registros das entregas e acompanhar sua sequência de eventos.

São contemplados:

- Cadastro da encomenda esperada, quando aplicável.
- Recebimento da encomenda.
- Confirmação da retirada.
- Datas e horários dos eventos.
- Identificação dos responsáveis pelos registros.
- Informações de origem e destinatário.
- Anexos e fotos associados aos eventos.

O histórico permite acompanhar a movimentação da encomenda sem depender apenas de informações isoladas na tela operacional.

**Fotos e armazenamento**

As fotos são armazenadas no Supabase Storage, no bucket `entregas`, e seus registros são vinculados às respectivas encomendas.

As regras de arquivos atualmente adotadas são:

- Formatos aceitos: JPG, JPEG e WEBP.
- Tamanho máximo: 5 MB por arquivo.
- Arquivos PNG e PDF não fazem parte dos formatos aceitos para fotos de entregas.

As validações são realizadas na aplicação e também nas operações correspondentes do banco de dados.

**Permissões**

O acesso às operações de portaria e ao histórico respeita as regras de autenticação, vínculo com a equipe de portaria e permissões administrativas implementadas no sistema.

A consulta pelo morador é limitada às informações e operações disponibilizadas para seu perfil e sua unidade.

### Comunicação e notificações

A aplicação oferece recursos de comunicação com os usuários do condomínio:

- Envio de notificações por e-mail utilizando o Resend.
- Mensagens de WhatsApp com texto previamente preenchido.
- Links para abertura do WhatsApp com os destinatários e informações pertinentes.

O fluxo de WhatsApp abre a conversa com a mensagem preparada para envio manual pelo usuário. Não representa, por si só, uma integração automática com a API oficial do WhatsApp Business.

### Documentos, avisos e informações

O sistema reúne funcionalidades para consulta e administração de informações do condomínio:

- Mural de avisos e comunicados.
- Documentos organizados por categorias.
- Agenda e eventos.
- Telefones úteis.
- Classificados.
- Profissionais indicados aos moradores.

### Áreas comuns e reservas

O módulo de áreas comuns permite configurar espaços, regras de utilização, períodos e horários disponíveis.

Os moradores podem consultar as informações e solicitar reservas. A administração pode acompanhar e gerenciar as solicitações conforme as permissões do sistema.

## Manuais de ajuda

A aplicação possui páginas de orientação acessíveis aos usuários:

- `/ajuda` — orientações gerais para moradores e usuários.
- `/ajuda/sindico` — orientações para síndico e subsíndico.
- `/ajuda/porteiro` — orientações para a equipe de portaria.

Os manuais devem acompanhar a evolução das funcionalidades e das permissões da aplicação.

## Tecnologias

- [Next.js](https://nextjs.org/) — aplicação web e rotas.
- [React](https://react.dev/) — interface.
- [TypeScript](https://www.typescriptlang.org/) — tipagem.
- [Supabase](https://supabase.com/) — banco de dados, autenticação, Storage e políticas de acesso.
- [Tailwind CSS](https://tailwindcss.com/) — estilos.
- [Radix UI](https://www.radix-ui.com/) — componentes de interface.
- [Lucide React](https://lucide.dev/) — ícones.
- [date-fns](https://date-fns.org/) — manipulação de datas.
- [Resend](https://resend.com/) — envio de e-mails.
- [react-dropzone](https://react-dropzone.js.org/) — seleção de arquivos.
- [Vercel](https://vercel.com/) — hospedagem e deploy.

### Versões verificadas no ambiente de desenvolvimento

- Next.js: `16.4.6`
- React: `19.x`
- TypeScript: `5.x`
- `eslint-config-next`: `15.3.1`

O `package.json` declara `next` como `latest`. Por isso, a versão instalada pode mudar quando as dependências forem instaladas novamente. Consulte o arquivo de lock do projeto para reproduzir exatamente as versões resolvidas.

## Requisitos

- Node.js e npm instalados.
- Acesso ao projeto Supabase utilizado pela aplicação.
- Credenciais dos serviços externos necessários, como Supabase e Resend.
- Acesso ao projeto Vercel para publicar a aplicação.

## Instalação e execução local

1. Clone o repositório:

   ```bash
   git clone URL_DO_REPOSITORIO
   ```

2. Entre na pasta do projeto:

   ```bash
   cd condominio
   ```

3. Instale as dependências:

   ```bash
   npm install
   ```

4. Crie seu arquivo local de variáveis de ambiente a partir do modelo:

   ```bash
   cp .env.example .env.local
   ```

   No Windows PowerShell, também é possível usar:

   ```powershell
   Copy-Item .env.example .env.local
   ```

5. Preencha o `.env.local` com as credenciais do ambiente correspondente. Não compartilhe esse arquivo.

6. Inicie o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

7. Abra `http://localhost:3000` no navegador.

## Variáveis de ambiente

O projeto referencia as seguintes variáveis:

| Variável | Uso |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL do projeto Supabase. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública usada pelos clientes Supabase do navegador e do servidor. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Chave pública Publishable usada nos fluxos de sessão e em outros clientes Supabase. |
| `SUPABASE_SECRET_KEY` | Chave secreta usada pelo cliente administrativo no servidor. Nunca deve ser exposta ao navegador. |
| `RESEND_API_KEY` | Credencial do serviço de envio de e-mails. |
| `CRON_SECRET` | Segredo usado para proteger a execução de tarefas agendadas. |

`NODE_ENV`, `VERCEL_ENV`, `VERCEL_URL` e `VERCEL_PROJECT_PRODUCTION_URL` também são referenciadas no código. Em geral, são variáveis de ambiente da plataforma ou do runtime e não precisam ser preenchidas manualmente no `.env.local`. A Vercel fornece as variáveis próprias do ambiente de deploy.

### Segurança das variáveis

- Não coloque valores reais de chaves neste README ou em outros arquivos versionados.
- Não publique `.env.local`.
- Mantenha `SUPABASE_SECRET_KEY`, `RESEND_API_KEY` e `CRON_SECRET` apenas em ambientes seguros do servidor.
- Variáveis com prefixo `NEXT_PUBLIC_` podem ser incorporadas ao código enviado ao navegador. Use nelas somente valores que sejam próprios para exposição pública.
- Configure as variáveis necessárias também nas configurações de ambiente da Vercel para os ambientes correspondentes.

## Comandos disponíveis

| Comando | Finalidade |
|---|---|
| `npm run dev` | Inicia o ambiente local de desenvolvimento. |
| `npm run build` | Gera a versão de produção. |
| `npm run start` | Inicia a aplicação em modo de produção após o build. |
| `npm run lint` | Executa o ESLint no projeto. |

Para verificar os tipos TypeScript, o projeto também pode ser validado com:

```bash
npx tsc --noEmit
```

## Estrutura geral

Algumas pastas e arquivos importantes:

| Caminho | Responsabilidade |
|---|---|
| `app/` | Páginas, layouts e rotas da aplicação Next.js. |
| `app/api/` | Rotas de API do sistema. |
| `app/ajuda/` | Manuais de ajuda para os usuários. |
| `app/portaria/` | Páginas e funcionalidades do módulo de portaria. |
| `app/portaria/entregas/` | Operação de recebimento, retirada e histórico de entregas. |
| `app/entregas/` | Área de entregas disponibilizada aos moradores. |
| `app/chamados/` | Páginas e funcionalidades do módulo de chamados. |
| `components/` | Componentes reutilizáveis da interface. |
| `lib/supabase/` | Clientes e integrações com Supabase. |
| `proxy.ts` | Integração de sessão nas requisições abrangidas pelo proxy. |

A autorização não depende apenas da navegação ou do proxy: páginas, APIs, funções do banco e políticas RLS também participam da proteção dos dados. Ao criar novas funcionalidades, valide as permissões em todas as camadas aplicáveis.

## Banco de dados e Supabase

O Supabase é utilizado para autenticação, persistência de dados, armazenamento de arquivos e controle de acesso.

Os dados são organizados para atender ao contexto do condomínio e aos perfis de usuário. Políticas de Row Level Security (RLS), funções e regras do servidor devem ser consideradas ao realizar alterações no banco.

O Storage é utilizado para armazenar arquivos anexados aos chamados e fotos das entregas:

- Bucket `chamados`: arquivos anexados aos chamados, respeitando os formatos e limites implementados.
- Bucket `entregas`: fotos de recebimento e retirada de encomendas, com limite de 5 MB e formatos JPG/JPEG e WEBP.

**Antes de executar alterações de schema ou políticas:**

1. Confira o ambiente Supabase correto.
2. Faça backup quando a alteração puder afetar dados existentes.
3. Revise as dependências entre tabelas, funções, triggers e políticas RLS.
4. Teste com os diferentes perfis de acesso.
5. Registre alterações de banco em scripts SQL versionados, quando aplicável.

Não execute scripts de produção sem revisar previamente seu conteúdo e impacto.

## E-mails e tarefas agendadas

O envio de notificações por e-mail utiliza o Resend. A chave `RESEND_API_KEY` deve ser configurada no ambiente do servidor.

Os fluxos de comunicação contemplam eventos relacionados aos chamados, como abertura, atualização e transferência de prestador, conforme as regras de notificação implementadas.

O projeto também referencia `CRON_SECRET` e variáveis de ambiente da Vercel para rotinas agendadas. Consulte a implementação da rota correspondente e a configuração de Cron Jobs na Vercel antes de alterar horários ou comportamentos.

## Publicação na Vercel

1. Configure o repositório Git na Vercel.
2. Cadastre nas configurações do projeto as variáveis de ambiente necessárias.
3. Confira os ambientes aos quais cada variável se aplica (Development, Preview e Production).
4. Publique a branch configurada para produção.

O deploy pode ser acionado pelo fluxo Git conectado à Vercel.

Antes de publicar alterações importantes, execute localmente:

```bash
npx tsc --noEmit
npm run lint
npm run build
```

Confirme também se as variáveis de ambiente estão configuradas no ambiente de produção.

## Documentação complementar

A documentação técnica e funcional detalhada do projeto deve ficar em:

```text
docs/DOCUMENTACAO_COMPLETA_NOVA_SUICA_II.md
```

Os manuais acessíveis dentro da aplicação ficam em:

- `/ajuda` — orientações gerais para moradores e usuários.
- `/ajuda/sindico` — orientações para síndico e subsíndico.
- `/ajuda/porteiro` — orientações para a equipe de portaria.

## Boas práticas para manutenção

- Preserve a experiência mobile-first.
- Respeite as permissões de cada perfil.
- Não exponha chaves secretas no cliente ou no repositório.
- Ao alterar consultas ou operações de dados, revise as políticas RLS e as funções relacionadas.
- Teste os fluxos com os perfis afetados pela alteração.
- Evite mudanças visuais amplas quando a solicitação for apenas funcional.
- Atualize os manuais e a documentação técnica quando as funcionalidades ou regras do sistema mudarem.
- Execute o build antes de publicar alterações importantes.