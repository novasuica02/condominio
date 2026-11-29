# Documentação Completa — Aplicativo do Condomínio Nova Suíça II

**Documento técnico e funcional**  
**Situação:** consolidação do levantamento realizado em novembro de 2026  
**Escopo:** aplicação web, módulos, perfis, regras de negócio, banco de dados, integrações, segurança e pendências conhecidas.

> **Importante:** este documento registra o levantamento disponível no momento da elaboração. Antes de usar como especificação contratual ou de segurança, confirme o comportamento no código e no banco de produção. Onde houver dúvida ou risco identificado, isso está explicitamente indicado. Não são incluídas credenciais, chaves, tokens, dados pessoais ou endereços de e-mail.

---

## 1. Visão geral

O Nova Suíça II é uma aplicação web destinada à administração e à comunicação do condomínio com moradores, síndico, subsíndico e prestadores de serviços.

A aplicação reúne, entre outras funcionalidades:

- autenticação e cadastro de usuários;
- identificação do condomínio e vínculo com unidades;
- mural de avisos;
- abertura e acompanhamento de chamados;
- gestão de prestadores e responsáveis;
- profissionais indicados;
- classificados entre moradores;
- documentos;
- cadastro de moradores, pets e veículos;
- áreas comuns, períodos, reservas e agenda;
- telefones úteis;
- notificações internas e envio de e-mails.

O sistema possui estrutura preparada para trabalhar com mais de um condomínio, utilizando o identificador `condominio_id` em grande parte das tabelas e políticas de acesso.

### 1.1 Situação dos recursos

Este documento diferencia:

- **Implementado:** há páginas, APIs, funções ou estruturas correspondentes no levantamento.
- **Implementado com ressalvas:** existe funcionalidade, mas há pontos que precisam de validação ou revisão.
- **Planejado:** ideia ou projeto ainda não disponível como funcionalidade operacional.

Portaria virtual e visualização de câmeras são projetos futuros e não devem ser apresentados como recursos já disponíveis.

---

## 2. Tecnologias e estrutura do projeto

### 2.1 Tecnologias identificadas

- Next.js e React;
- TypeScript;
- Supabase, incluindo banco PostgreSQL, autenticação, Row Level Security (RLS) e Storage;
- Tailwind CSS;
- componentes Radix UI;
- Lucide React para ícones;
- `date-fns` para operações com datas;
- `react-dropzone` para seleção de arquivos;
- Resend para envio de e-mails;
- Vercel para hospedagem e execução de rotina agendada.

A versão exata do Next.js deve ser conferida no arquivo de lock do projeto. O `package.json` levantado utilizava a indicação `latest`, portanto este documento não fixa um número de versão.

### 2.2 Comandos do projeto

Os scripts identificados no `package.json` são:

```powershell
npm run dev
npm run build
npm run start
npm run lint
```

Para verificar tipos TypeScript:

```powershell
npx tsc --noEmit
```

### 2.3 Estrutura de diretórios

- `app/`: páginas, layouts e rotas de API.
- `components/`: componentes compartilhados e elementos de interface.
- `lib/`: clientes e utilitários, incluindo integração com Supabase.
- `public/`: arquivos estáticos.
- `proxy.ts`: atualização/intermediação de sessão para as requisições abrangidas pelo proxy.
- `vercel.json`: configuração da rotina agendada da Vercel.

O proxy não deve ser entendido como a única barreira de segurança. A autorização efetiva também depende das verificações nas páginas, APIs, funções SQL e políticas RLS.

---

## 3. Perfis de usuário e responsabilidades

### 3.1 Síndico

Perfil administrativo titular. Acessa as áreas de gestão e executa as operações administrativas permitidas pelo sistema, incluindo gestão de chamados, cadastros e configurações.

A titularidade é relevante: determinadas operações de administração de cargos e transferência da titularidade são reservadas ao síndico titular.

### 3.2 Subsíndico

O perfil `subsindico` foi incorporado para possuir as mesmas permissões administrativas gerais do síndico nas funcionalidades de gestão em que o sistema reconhece os dois cargos.

**Ressalva:** nem todas as páginas e ações foram verificadas como uniformes. Há pelo menos um ponto identificado na página pública de profissionais indicados em que o botão de gerenciamento verifica apenas `role === "sindico"`. Esse comportamento deve ser corrigido ou confirmado em revisão própria.

### 3.3 Morador

Pode utilizar os recursos destinados aos residentes, conforme o vínculo com o condomínio e, quando aplicável, com sua unidade. Entre eles:

- consultar avisos;
- abrir e acompanhar seus chamados;
- consultar moradores e contatos disponibilizados;
- consultar documentos;
- visualizar e utilizar classificados;
- consultar áreas comuns, agenda e disponibilidade;
- solicitar e cancelar reservas dentro das regras;
- consultar telefones úteis;
- manter dados permitidos do próprio perfil;
- consultar e manter dados de pets e veículos vinculados à sua unidade, conforme as permissões.

### 3.4 Prestador

O prestador possui acesso direcionado à operação de chamados que lhe foram atribuídos. O acesso depende da associação entre o usuário autenticado e o registro do prestador, além do vínculo do chamado e do condomínio.

Não se deve presumir que o prestador tenha acesso às áreas administrativas ou aos dados de moradores que não sejam necessários à execução do atendimento.

---

## 4. Mapa de páginas

O levantamento identificou as seguintes páginas:

### 4.1 Página inicial e autenticação

- `/`
- `/auth/error`
- `/auth/forgot-password`
- `/auth/login`
- `/auth/sign-up`
- `/auth/sign-up-success`
- `/auth/update-password`
- `/protected`

### 4.2 Administração

- `/admin`
- `/admin/agenda`
- `/admin/areas-comuns`
- `/admin/condominio`
- `/admin/moradores`
- `/admin/periodos`
- `/admin/reservas`

### 4.3 Avisos

- `/avisos`
- `/avisos/editar/[id]`
- `/avisos/enviar`
- `/novo-aviso`

### 4.4 Chamados

- `/chamados`
- `/chamados/novo`
- `/chamados/tipos`
- `/chamados/[id]`

### 4.5 Classificados

- `/classificados`
- `/classificados/novo`
- `/classificados/[id]/editar`

### 4.6 Demais módulos

- `/ajuda`
- `/ajuda/sindico`
- `/configuracoes/notificacoes`
- `/documentos`
- `/documentos/categorias`
- `/documentos/novo`
- `/moradores`
- `/perfil`
- `/prestadores`
- `/profissionais`
- `/profissionais/gerenciar`
- `/protected/agenda`
- `/protected/reservas`
- `/telefones-uteis`
- `/telefones-uteis/gerenciar`
- `/teste-email`

A rota `/teste-email` é um recurso técnico e deve ter seu acesso controlado. Não deve ser divulgada como funcionalidade comum para todos os moradores.

---

## 5. APIs identificadas

O levantamento identificou oito rotas de API:

| Rota | Responsabilidade identificada |
|---|---|
| `/api/autorizar-cadastro` | Identifica o domínio, valida contexto de cadastro e emite autorização temporária. |
| `/api/avisos` | Operações relacionadas aos avisos. |
| `/api/avisos/[id]` | Operações sobre um aviso específico, incluindo atualização. |
| `/api/cadastrar-responsavel` | Cadastro administrativo de responsável/prestador e criação de acesso associado. |
| `/api/classificados/processar` | Rotina de expiração, notificações e exclusão programada de classificados. |
| `/api/enviar-email` | Envio de e-mails de eventos do sistema. |
| `/api/teste-email` | Teste técnico de envio de e-mail. |
| `/api/unidades-cadastro` | Consulta de unidades disponíveis para o fluxo de cadastro. |

As APIs devem validar autenticação, autorização, condomínio e dados recebidos. A existência de uma rota não significa que ela possa ser chamada livremente por qualquer perfil.

---

## 6. Autenticação, cadastro e vínculo com unidade

### 6.1 Autenticação

A autenticação é realizada pelo Supabase Auth. Os usuários possuem um registro correspondente em `profiles`, relacionado ao identificador de autenticação.

O proxy do projeto tenta atualizar a sessão para as requisições abrangidas. A ausência de variáveis públicas necessárias ou uma falha na atualização da sessão pode fazer o proxy seguir com a requisição; por isso, as páginas, APIs, funções e políticas de banco precisam continuar protegendo os dados.

### 6.2 Cadastro de morador

O fluxo identificado utiliza autorização temporária associada ao condomínio e à unidade. A API de autorização identifica o domínio, verifica a unidade e o domínio ativo e emite um token com prazo limitado.

A função `handle_new_user()` trata o evento de criação do usuário e cria o perfil correspondente. No fluxo de morador, a unidade é registrada em uma solicitação de vínculo pendente.

**Ponto a confirmar:** o processo administrativo posterior de aprovação dessa solicitação e o momento em que `profiles.unidade_id` é efetivamente vinculado devem ser revisados no código atual antes de descrever o fluxo como totalmente automatizado.

### 6.3 Cadastro de prestador

O fluxo de prestador utiliza autorização própria, associada ao condomínio e ao e-mail informado no processo. A função de criação do usuário consome a autorização e cria o perfil de prestador.

A API administrativa de cadastro de responsável também registra o prestador e trata a limpeza do usuário/autorização em caso de falha.

### 6.4 Unidades

A tabela `unidades` possui identificador próprio e vínculo com condomínio. O perfil mantém os campos `unidade` (texto) e `unidade_id` (referência à unidade).

No levantamento, foram identificadas 88 unidades oficiais no condomínio: 49 casas e 39 lotes. Essa quantidade é um dado operacional do levantamento e pode mudar com futuras atualizações cadastrais.

### 6.5 Alteração de unidade pelo morador

A configuração `condominios.morador_pode_alterar_unidade` determina se o morador pode selecionar outra unidade no próprio perfil.

A função `morador_pode_alterar_unidade()` consulta essa configuração para o condomínio atual. A tela de perfil apresenta a seleção de unidade para os perfis residentes quando a regra permite.

O perfil de prestador não utiliza esse seletor de unidade.

---

## 7. Módulos funcionais

## 7.1 Painel administrativo

A rota `/admin` reúne os acessos de gestão. O acesso é destinado aos perfis administrativos reconhecidos pelo sistema.

O conteúdo e as permissões de cada módulo devem continuar sendo validados individualmente; não se deve presumir que todos os botões ou operações tenham exatamente a mesma regra apenas porque o usuário acessa o painel.

## 7.2 Perfil

A página `/perfil` permite consultar e atualizar os dados pessoais autorizados.

Campos identificados em `profiles` incluem:

- nome;
- unidade e unidade vinculada;
- telefone;
- WhatsApp;
- nome e telefone para recados;
- link do Google Maps;
- ponto de referência;
- condomínio;
- cargo/role.

As permissões de atualização no banco são restritas a um conjunto de campos, não devendo o usuário poder alterar livremente seu próprio cargo ou condomínio.

## 7.3 Mural de avisos

O módulo permite consultar avisos do condomínio e, para os perfis autorizados, criar, editar e distribuir comunicados.

A API de atualização permite direcionamento para todos, setores ou unidades, conforme o código levantado. Quando há atualização textual, são registrados itens no histórico e notificações internas.

**Importante:** o fluxo de avisos analisado distribui notificações internas. Não se deve afirmar que cada aviso gera automaticamente e-mail sem que isso esteja implementado e confirmado.

Na exclusão do aviso, o histórico relacionado é removido por cascata no banco. Arquivos armazenados podem exigir limpeza separada no Storage.

## 7.4 Chamados

O módulo de chamados permite que o morador registre solicitações e acompanhe seu andamento. O chamado pode conter:

- tipo de serviço;
- subserviço;
- título;
- descrição;
- localização;
- anexos;
- prestador atribuído;
- responsável administrativo;
- prazo/SLA;
- histórico de movimentações.

### Status identificados

- `aberto`;
- `em_andamento`;
- `em_analise`;
- `resolvido`.

Os rótulos apresentados na interface podem ter capitalização e texto amigável diferentes dos valores internos.

### Fluxo operacional

1. O morador abre o chamado e informa os dados necessários.
2. O chamado fica disponível para gestão e atribuição conforme as regras.
3. O prestador associado registra o atendimento e o relato.
4. Quando o prestador indica que concluiu, o chamado pode passar para `em_analise`.
5. O morador avalia o atendimento.
6. Se confirmar, o chamado passa a `resolvido`.
7. Se não confirmar, o morador informa a justificativa e o chamado retorna para `em_andamento`.

### SLA e prazos

Há funções SQL específicas para atualização de SLA pelo morador e registro de atendimento pelo prestador.

A função `prestador_registra_atendimento` encontrada limita o novo SLA a cinco dias úteis contados a partir da abertura, considerando dias de segunda a sexta. Não foi identificada regra de feriados nessa função.

**Regra operacional em revisão:** houve discussão sobre o cálculo do prazo a partir do horário de abertura, incluindo a regra de abertura após o meio-dia e a contagem de dias úteis. A regra definitiva precisa ser confirmada no código e na decisão administrativa antes de ser publicada no manual do usuário. Não tratar como regra consolidada qualquer versão anterior do texto de ajuda.

### Histórico, comentários e anexos

O histórico registra movimentações e relatos. Os anexos são associados ao chamado e podem ser associados a um item do histórico. O acesso aos arquivos deve respeitar o acesso ao chamado.

### Tipos e subserviços

A administração mantém tipos de serviço e subserviços. Um subserviço pode ter prestador ou responsável associado, conforme a configuração implementada.

## 7.5 Prestadores e responsáveis

A página `/prestadores` administra categorias de responsáveis e registros de prestadores, incluindo dados de contato e associação a usuário de acesso.

A tabela `categorias_responsaveis` não deve ser confundida com `categorias_profissionais`, que atende ao módulo de profissionais indicados.

Categorias inativas podem continuar associadas a registros antigos, embora o cadastro novo deva utilizar categorias ativas.

## 7.6 Profissionais indicados

O módulo apresenta profissionais que podem ser consultados pelos moradores para serviços particulares.

O fluxo operacional informado é que o morador entra em contato com o síndico para sugerir um profissional. O síndico decide se aprova/rejeita a indicação ou se realiza o cadastro diretamente. Não há, no fluxo levantado, um formulário público de indicação pelo morador.

As categorias são armazenadas em `categorias_profissionais`; os profissionais em `profissionais_indicados`.

**Ponto de revisão:** confirmar que a interface pública utiliza o campo `whatsapp` quando aplicável e ajustar a verificação do botão de gerenciamento para reconhecer também o subsíndico, se essa for a regra aprovada para a função.

## 7.7 Classificados

O módulo permite publicar anúncios entre moradores. As categorias identificadas incluem compra, venda, procura, serviços, imóveis, doações e outros.

Os registros podem conter título, descrição, valor opcional e informações de contato. A estrutura de fotos suporta múltiplas imagens.

### Regras identificadas

- título com limite de 100 caracteres;
- descrição com limite de 2.000 caracteres;
- até cinco fotos;
- formatos JPG, PNG e WEBP;
- limite de 5 MB por foto;
- publicação automática ou sujeita à aprovação, conforme configuração do condomínio;
- validade configurável, com padrão de 30 dias no banco;
- renovação pelo responsável pelo anúncio ou pela administração, conforme autorização;
- anúncios vencidos passam para status `expirado`;
- a exclusão definitiva pode ser programada para 30 dias após a expiração.

### Status identificados

- `pendente`;
- `ativo`;
- `rejeitado`;
- `encerrado`;
- `expirado`.

A função/trigger `controlar_publicacao_classificados()` aplica as configurações de aprovação e validade e protege campos administrativos contra alterações indevidas por usuários comuns.

A função `renovar_classificado()` valida o proprietário ou administrador, verifica o status e aplica a regra de renovação configurada.

A rotina `/api/classificados/processar` executa o processamento agendado, gera notificações e trata a exclusão de anúncios e fotos elegíveis.

## 7.8 Moradores, pets e veículos

A página `/moradores` apresenta moradores e informações de contato liberadas para consulta interna.

A função `listar_moradores_condominio` restringe os resultados ao contexto do condomínio e aplica regras distintas para informações de contato e dados mais detalhados.

Pets e veículos são vinculados à unidade. O morador pode manter os dados de sua unidade; a administração possui permissões de gestão mais amplas, conforme as políticas e a interface.

Fotos de pets e veículos utilizam o bucket `midia-unidades`, com acesso controlado e URLs assinadas temporárias.

## 7.9 Documentos

O módulo permite consultar documentos e gerenciar categorias e arquivos conforme as permissões implementadas.

**Ponto de atenção importante:** o bucket `documentos` foi identificado como público, sem limite de tamanho ou tipos MIME nas configurações levantadas, e com política de inserção ampla para usuários autenticados. Isso exige revisão de segurança e definição clara sobre quais documentos podem ser públicos. Não armazenar nesse bucket documentos pessoais, sigilosos ou que exijam controle de acesso até que a política seja revisada.

## 7.10 Áreas comuns

A administração cadastra e mantém áreas comuns. Entre os parâmetros identificados:

- nome e descrição;
- modalidade;
- capacidade máxima;
- limite mensal por unidade;
- prazo para cancelamento;
- antecedência máxima para reserva;
- taxa de utilização;
- exigência de aprovação;
- check-in obrigatório;
- estado ativo/inativo;
- associação opcional a torre ou setor.

A modalidade distingue áreas destinadas a reserva de áreas com controle de ocupação.

## 7.11 Períodos das áreas

A administração configura os períodos disponíveis para cada área, incluindo:

- nome;
- hora inicial e final;
- dias da semana;
- intervalo de limpeza;
- ordem de exibição;
- estado ativo/inativo.

Na estrutura identificada, os dias da semana utilizam valores de 0 a 6, com 0 representando domingo e 6 sábado.

## 7.12 Reservas

O morador consulta a disponibilidade e solicita reserva de áreas comuns. A administração pode aprovar ou recusar solicitações pendentes.

### Regras da função `solicitar_reserva`

- exige usuário autenticado;
- exige perfil de morador, condomínio e unidade;
- aceita data atual ou futura;
- respeita antecedência máxima da área;
- exige área ativa e modalidade de reserva;
- exige período ativo e dia da semana permitido;
- verifica bloqueios de área/período;
- aplica controle concorrente para evitar conflitos;
- considera o limite mensal de reservas por unidade/área;
- define aprovação pendente ou automática conforme configuração e limite;
- registra taxa e observação.

A aprovação e a recusa são realizadas por funções administrativas, que validam o condomínio e o estado da reserva.

### Cancelamento

O morador pode cancelar sua própria reserva respeitando o prazo de cancelamento configurado. A administração pode cancelar conforme as regras da função. O cálculo de prazo utiliza o fuso `America/Sao_Paulo`.

### Limite da consulta

A função de consulta de disponibilidade aceita intervalo de até 90 dias.

**Observação:** intenções de uso e presenças são informações consultadas, mas o levantamento não confirmou que elas bloqueiem automaticamente uma reserva. Não documentar esse bloqueio sem validação adicional.

## 7.13 Agenda

A agenda apresenta eventos do condomínio e bloqueios de áreas comuns. A versão identificada é essencialmente de consulta; não cria, edita ou exclui eventos pela própria tela de agenda.

Há acesso administrativo em `/admin/agenda` e acesso de morador em `/protected/agenda`. O prestador é direcionado ao módulo de chamados.

## 7.14 Telefones úteis

O módulo permite consultar telefones úteis ativos e, para perfis administrativos autorizados, gerenciar os registros.

Os campos incluem nome, categoria, telefone, WhatsApp, descrição, prioridade, ordem de exibição e telefones adicionais.

## 7.15 Notificações e e-mails

As notificações internas são armazenadas em `notificacoes_morador`.

O sistema também possui integração com Resend para eventos relacionados a chamados. Os eventos identificados na API incluem:

- abertura;
- atualização;
- troca de prestador;
- entrada em análise;
- resolução;
- devolução.

A tela `/configuracoes/notificacoes` permite ao administrador configurar eventos e destinatários conforme as opções apresentadas na interface.

O envio depende de configuração válida do serviço e das regras de destinatário. Segredos e chaves de integração devem permanecer exclusivamente em variáveis de ambiente protegidas.

WhatsApp não é envio automático no fluxo descrito: algumas ações preparam uma mensagem e abrem o WhatsApp para que o usuário confirme o envio.

---

## 8. Banco de dados

O banco é PostgreSQL gerenciado pelo Supabase. A maior parte das tabelas funcionais utiliza `condominio_id` para separar os dados por condomínio.

### 8.1 Tabelas identificadas

| Tabela | Finalidade resumida |
|---|---|
| `andares` | Cadastro de andares associados a torres. |
| `areas_comuns` | Cadastro e parâmetros das áreas comuns. |
| `avisos` | Comunicados do condomínio. |
| `avisos_historico` | Histórico de atualizações dos avisos. |
| `bloqueios_areas` | Bloqueios de áreas e períodos. |
| `cadastro_autorizacoes` | Autorizações temporárias para cadastro de morador. |
| `cadastro_autorizacoes_prestadores` | Autorizações temporárias para cadastro de prestador. |
| `categorias_documentos` | Categorias de documentos. |
| `categorias_profissionais` | Categorias de profissionais indicados. |
| `categorias_responsaveis` | Categorias de responsáveis/prestadores. |
| `chamados` | Solicitações de atendimento. |
| `chamados_anexos` | Arquivos anexados aos chamados. |
| `chamados_historico` | Histórico de movimentações dos chamados. |
| `classificados` | Anúncios publicados pelos moradores. |
| `classificados_fotos` | Fotos dos anúncios. |
| `condominio_config` | Configurações gerais e dados de apresentação do condomínio. |
| `condominio_dominios` | Domínios associados aos condomínios. |
| `condominios` | Cadastro central de condomínios e configurações gerais. |
| `config_notificacoes` | Configuração de eventos e destinatários de notificações. |
| `documentos` | Metadados de documentos. |
| `eventos_condominio` | Eventos da agenda. |
| `intencoes_uso_areas` | Intenções de utilização de áreas. |
| `notificacoes_morador` | Notificações internas dos moradores. |
| `periodos_areas` | Períodos disponíveis para áreas. |
| `pets` | Cadastro de animais vinculados às unidades. |
| `presencas_areas` | Registros de entrada e saída em áreas. |
| `prestadores` | Cadastro de prestadores. |
| `profiles` | Perfil associado ao usuário autenticado. |
| `profissionais_indicados` | Cadastro de profissionais indicados. |
| `reservas_areas` | Reservas de áreas comuns. |
| `setores` | Setores do condomínio. |
| `solicitacoes_vinculo_unidade` | Solicitações de vínculo de usuário a unidade. |
| `sub_servicos` | Subserviços associados aos tipos de serviço. |
| `telefones_uteis` | Telefones e contatos úteis. |
| `tipos_servico` | Tipos de serviço dos chamados. |
| `torres` | Torres do condomínio. |
| `unidades` | Casas, lotes e demais unidades. |
| `veiculos` | Veículos vinculados às unidades. |

Também foi encontrada a tabela `unidades_backup_20261125_1711`, que é uma cópia de segurança operacional e não deve ser tratada como tabela funcional da aplicação.

### 8.2 Campos e relacionamentos relevantes

#### Condomínios e perfis

- `condominios`: identificador, nome, CNPJ, estado ativo e configuração `morador_pode_alterar_unidade`.
- `profiles`: usuário, nome, cargo, unidade textual, `unidade_id`, `condominio_id` e dados de contato.

#### Unidades

- `unidades`: nome, tipo, número, torre, setor, andar, situação de construção, rua, situação de locação, estado ativo e condomínio.
- Há restrição de unicidade por `(condominio_id, nome)`.
- Há chave composta `(id, condominio_id)` para relacionamentos que precisam garantir unidade e condomínio compatíveis.

#### Chamados

- `chamados`: autor, título, descrição, status, datas, prestador atual/inicial, tipo e subserviço, responsáveis, localização, SLA e condomínio.
- `chamados_historico`: autor, chamado, texto, data e condomínio.
- `chamados_anexos`: chamado, autor, caminho, tipo MIME, tamanho, origem, histórico opcional e condomínio.

#### Reservas e áreas

- `areas_comuns`: regras e características da área.
- `periodos_areas`: horários e dias permitidos.
- `reservas_areas`: área, período, morador, unidade, data, estado, aprovação, taxa e cancelamento.
- `bloqueios_areas`: período de bloqueio.
- `eventos_condominio`: eventos e eventual associação a uma área.

#### Classificados

- `classificados`: unidade, morador, categoria, anúncio, conteúdo, valor, contato, status, publicação, validade, renovação e exclusão programada.
- `classificados_fotos`: caminho e ordem das imagens.

### 8.3 Relacionamentos

Os relacionamentos mais relevantes incluem:

- `profiles.condominio_id` → `condominios.id`;
- `profiles.unidade_id` → `unidades.id`;
- `unidades.condominio_id` → `condominios.id`;
- `chamados.autor_id` → `profiles.id`;
- `chamados.prestador_id` e `prestador_inicial_id` → `prestadores.id`;
- responsáveis do chamado → `profiles.id`;
- `chamados_historico.chamado_id` → `chamados.id`;
- `chamados_anexos.chamado_id` → `chamados.id`;
- `classificados.unidade_id` e `condominio_id` → unidade correspondente no mesmo condomínio;
- `classificados.morador_id` → `profiles.id`;
- `classificados_fotos.classificado_id` → `classificados.id`;
- `reservas_areas.area_id` e condomínio → `areas_comuns`;
- `reservas_areas.periodo_id` e área → `periodos_areas`;
- `reservas_areas.morador_id` → `profiles.id`;
- `pets` e `veiculos` → unidade e condomínio;
- `profissionais_indicados` → categoria profissional e condomínio;
- `prestadores` → categoria de responsáveis e condomínio.

Há outras chaves estrangeiras de suporte para setores, torres, andares, documentos, avisos, notificações e demais módulos. Para uma alteração estrutural, sempre consultar as constraints reais do banco antes de executar SQL.

---

## 9. Funções SQL e regras de autorização

As funções abaixo foram identificadas como relevantes. Os nomes e comportamentos devem ser conferidos com a definição atual no banco antes de qualquer migração.

### 9.1 Contexto do condomínio e administração

- `current_condominio_id()`: retorna o condomínio do usuário autenticado.
- `is_admin_in_condominio(p_condominio_id)`: verifica se o usuário autenticado é síndico ou subsíndico daquele condomínio.
- `is_sindico()`: reconhece os cargos administrativos identificados; revisar seu escopo de condomínio nas políticas que a utilizam.

### 9.2 Chamados

- `usuario_pode_acessar_chamado(p_chamado_id)`: verifica acesso do autor, administrador do condomínio ou prestador associado.
- `usuario_pode_anexar_chamado(...)`: valida o autor e o acesso ao chamado para anexos.
- `usuario_pode_vincular_anexo_historico(...)`: valida o vínculo entre anexo, histórico, chamado, autor e condomínio.
- `morador_atualiza_sla(...)`: permite ao autor atualizar o SLA e registra histórico; a função levantada não impõe limite máximo de dias.
- `morador_avalia_atendimento(...)`: permite ao autor avaliar chamado em análise; exige justificativa quando o atendimento não é aceito.
- `prestador_registra_atendimento(...)`: valida prestador associado, chamado, relato e novo SLA; registra histórico e atualiza status.

### 9.3 Reservas e áreas

- `solicitar_reserva(...)`: valida usuário, unidade, área, período, data, bloqueios, limite mensal e aprovação.
- `aprovar_reserva(...)`: aprova reserva pendente por administrador do condomínio.
- `recusar_reserva(...)`: recusa reserva pendente e registra motivo.
- `cancelar_reserva(...)`: aplica regras de cancelamento e prazo.
- `consultar_disponibilidade_areas(...)`: consulta disponibilidade dentro do limite de intervalo estabelecido.
- `registrar_entrada_area(...)`: registra entrada e valida capacidade.
- `registrar_saida_area(...)`: registra saída.
- `registrar_intencao_uso(...)`: registra intenção de uso para áreas com modalidade de ocupação.
- `cancelar_intencao_uso(...)`: cancela intenção própria ativa.

### 9.4 Classificados

- `controlar_publicacao_classificados()`: trigger que aplica regras de publicação, validade e proteção de campos administrativos.
- `expirar_classificados()`: altera anúncios vencidos e agenda exclusão futura.
- `iniciar_exclusao_classificado(...)`: inicia processamento de exclusão elegível.
- `cancelar_processamento_exclusao(...)`: libera o processamento para nova tentativa quando necessário; confirmar o nome exato no banco.
- `renovar_classificado(...)`: valida proprietário/admin e renova o anúncio conforme configuração.

### 9.5 Usuários e cargos

- `handle_new_user()`: cria perfil no fluxo de cadastro.
- `alterar_cargo_morador(...)`: altera cargos conforme as restrições de titularidade.
- `transferir_sindico(...)`: transfere a titularidade para usuário elegível do mesmo condomínio.
- `listar_moradores_condominio(...)`: lista moradores com dados conforme as regras de visibilidade.
- `morador_pode_alterar_unidade()`: consulta a configuração de alteração de unidade.

---

## 10. Segurança: RLS, permissões e Storage

### 10.1 Row Level Security

O banco utiliza políticas RLS para restringir operações por usuário, perfil, unidade e condomínio.

As funções `current_condominio_id()` e `is_admin_in_condominio()` são utilizadas para aplicar o contexto do usuário e o escopo administrativo.

**Ponto crítico de revisão:** foram encontradas políticas antigas ou amplas em algumas tabelas, inclusive políticas permissivas duplicadas. No PostgreSQL, políticas permissivas podem se combinar por `OR`, fazendo com que uma política ampla mantenha acesso mesmo quando outra política é mais restritiva.

Entre os pontos que merecem auditoria específica estão:

- `chamados` e `chamados_historico`;
- `avisos` e `avisos_historico`;
- `categorias_documentos`;
- `documentos`;
- `condominios`;
- `config_notificacoes`;
- `setores`;
- `sub_servicos`;
- `tipos_servico`;
- `torres`;
- `telefones_uteis`.

Este documento não altera nem recomenda remover políticas sem uma auditoria de impacto. A revisão deve considerar cada operação (`SELECT`, `INSERT`, `UPDATE`, `DELETE`), o condomínio e os fluxos legítimos.

### 10.2 Buckets de Storage

| Bucket | Visibilidade identificada | Uso |
|---|---|---|
| `chamados` | Privado | Anexos de chamados. |
| `documentos` | Público | Arquivos de documentos do condomínio. |
| `midia-classificados` | Privado | Fotos dos anúncios. |
| `midia-unidades` | Privado | Fotos de pets e veículos. |

#### Bucket `chamados`

Foi identificado como privado, com limite de 10 MB e tipos permitidos como JPEG, PNG, PDF, DOC e DOCX. As políticas verificam o acesso ao chamado e o caminho do arquivo.

#### Bucket `documentos`

Foi identificado como público, sem limites de tamanho ou MIME nas configurações levantadas e com inserção autenticada ampla. É um ponto prioritário para revisão, especialmente se houver documentos que não devam ser acessíveis publicamente.

#### Bucket `midia-classificados`

Foi identificado como privado, com limite de 5 MB e formatos JPG, PNG e WEBP. O caminho utiliza condomínio e classificado, e as políticas verificam o acesso ao anúncio.

#### Bucket `midia-unidades`

Foi identificado como privado, com limite de 5 MB e formatos JPG, PNG e WEBP. O caminho organiza arquivos por condomínio, unidade e tipo de mídia. As políticas restringem gravação ao responsável pela unidade ou administrador e leitura a usuários autorizados do condomínio.

### 10.3 Práticas obrigatórias

- Nunca colocar chaves secretas no código-fonte ou em arquivos publicados.
- Manter variáveis de ambiente protegidas na plataforma de hospedagem.
- Não usar a chave `service_role` no navegador.
- Validar autorização no servidor e no banco, não apenas ocultar botões na interface.
- Restringir arquivos por tipo, tamanho e caminho.
- Não armazenar documentos sensíveis em bucket público.
- Evitar expor dados de moradores além do necessário.
- Revisar políticas RLS após mudanças em tabelas, funções ou perfis.

---

## 11. Integrações e rotinas agendadas

### 11.1 Resend

Utilizado para envio de e-mails de eventos. A chave de integração deve ficar em variável de ambiente e nunca ser registrada em documentação, logs públicos ou código cliente.

### 11.2 Vercel Cron

O arquivo `vercel.json` contém a rotina:

```json
{
  "crons": [
    {
      "path": "/api/classificados/processar",
      "schedule": "10 6 * * *"
    }
  ]
}
```

A expressão representa execução diária às 06:10 UTC. A rotina processa classificados vencidos e exclusões programadas.

A API valida um segredo de cron antes de executar as operações. O valor do segredo não deve ser documentado.

### 11.3 pg_cron

Foi identificada também uma rotina agendada no PostgreSQL para processamento relacionado a classificados. O fuso horário efetivo do serviço deve ser confirmado antes de afirmar o horário local de execução.

### 11.4 WhatsApp

O fluxo observado prepara o texto e direciona o usuário ao WhatsApp. O envio é confirmado pelo próprio usuário, não sendo um disparo automático pelo aplicativo.

---

## 12. Pontos de atenção e pendências técnicas

Os itens abaixo não significam necessariamente que o sistema esteja indisponível. São pontos identificados no levantamento que precisam de confirmação, correção ou decisão administrativa.

1. **SLA dos chamados:** consolidar a regra definitiva de contagem, horário de abertura, dias úteis, alterações pelo prestador e feriados.
2. **Vínculo de unidade:** confirmar o fluxo completo de aprovação da solicitação e atualização de `profiles.unidade_id`.
3. **RLS:** auditar políticas duplicadas ou permissivas e padronizar o escopo por condomínio.
4. **Storage de documentos:** revisar bucket público, limites e permissões de leitura/gravação.
5. **Profissionais indicados:** verificar uso do campo WhatsApp e reconhecimento do subsíndico na ação de gerenciamento.
6. **Configurações de notificação:** confirmar o escopo por condomínio nas políticas e nas operações.
7. **Avisos:** avaliar limpeza de arquivos do Storage quando um aviso é excluído.
8. **Rota de teste de e-mail:** confirmar restrição de acesso em produção.
9. **Cron do banco:** confirmar fuso horário e evitar processamento duplicado ou concorrente com a Vercel.
10. **Versões:** conferir lockfile para registrar versões exatas das dependências.
11. **Páginas e links administrativos:** conferir se todos os links apresentados na interface apontam para rotas existentes.
12. **Permissões do subsíndico:** fazer uma revisão transversal das páginas e botões, garantindo consistência com a regra administrativa aprovada.

---

## 13. Projetos futuros — não implementados

### 13.1 Portaria virtual

O condomínio utiliza portaria virtual com leitor facial e autorização de visitantes por WhatsApp. A integração com o aplicativo depende de reunião com a administração e confirmação das APIs e recursos oferecidos pela empresa responsável.

Até essa validação, não existe integração que deva ser apresentada como funcionalidade disponível no aplicativo.

### 13.2 Câmeras

Há interesse em permitir que moradores visualizem imagens ao vivo, sem gravação pelo aplicativo. O projeto depende de conhecer marca/modelo dos equipamentos, infraestrutura de rede, conectividade, permissões de acesso e requisitos de segurança e privacidade.

Antes de implementar, será necessário avaliar:

- compatibilidade dos equipamentos;
- disponibilidade de ONVIF/RTSP ou API do fabricante;
- necessidade de NVR ou gateway;
- transmissão segura, por exemplo via WebRTC ou HLS;
- capacidade da rede e acesso remoto;
- autenticação e autorização por condomínio;
- privacidade, LGPD e autorização para disponibilização das imagens;
- piloto com poucos usuários antes de liberar amplamente.

**Status:** projeto futuro, ainda não implementado.

---

## 14. Glossário

- **Condomínio (`condominio_id`):** unidade lógica que separa os dados e as permissões de cada condomínio.
- **Perfil (`profiles`):** registro do usuário autenticado com nome, cargo, unidade e dados permitidos.
- **RLS:** mecanismo do PostgreSQL que limita quais linhas cada usuário pode consultar ou alterar.
- **Storage:** serviço de arquivos do Supabase.
- **RPC:** chamada de função do banco de dados a partir da aplicação.
- **SLA/VCTO:** prazo operacional associado ao atendimento de um chamado.
- **Subserviço:** subdivisão de um tipo de serviço, podendo ter responsável ou prestador associado.
- **Área comum:** espaço do condomínio que pode ter reserva ou controle de ocupação.
- **Período:** faixa de horário configurada para utilização de uma área.
- **Intenção de uso:** registro de intenção de utilização de uma área de ocupação.
- **Presença:** registro de entrada e saída em área comum.

---

## 15. Manutenção desta documentação

Esta documentação deve ser atualizada sempre que houver alteração relevante em:

- páginas, rotas ou APIs;
- perfis e permissões;
- regras de negócio;
- funções SQL, triggers ou políticas RLS;
- tabelas, colunas e relacionamentos;
- buckets e políticas de Storage;
- integrações e rotinas agendadas.

### Processo recomendado para alterações

1. Identificar o módulo afetado.
2. Levantar a implementação atual no código e no banco.
3. Registrar a regra de negócio aprovada.
4. Atualizar primeiro a documentação técnica/funcional.
5. Atualizar a ajuda correspondente ao perfil de usuário.
6. Validar tipos, build e comportamento com os perfis envolvidos.
7. Publicar documentação e código após aprovação.

### Documentos complementares

Este manual é a referência técnica e funcional principal. Devem existir também guias objetivos, escritos na linguagem de cada público:

- **Ajuda do síndico:** rotinas de administração e gestão.
- **Ajuda do morador:** uso cotidiano do aplicativo.
- **Ajuda do prestador:** recebimento, atualização e conclusão de chamados.

Esses guias devem refletir apenas funções efetivamente disponíveis e não devem expor detalhes técnicos, dados pessoais ou informações de segurança.

---

**Fim da documentação — Nova Suíça II**
