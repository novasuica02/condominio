
"use client";

import { useState } from "react";
import {
  ShieldCheck,
  QrCode,
  Camera,
  Keyboard,
  LogIn,
  LogOut,
  Users,
  Clock,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ClipboardList,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
  Info,
  DoorOpen,
  Package,
} from "lucide-react";
import Header from "@/components/Header";

export default function ManualPorteiroPage() {
  const [aberto, setAberto] = useState<string | null>("inicio");

  const toggleItem = (id: string) => {
    setAberto(aberto === id ? null : id);
  };

  const secoes = [
    {
      id: "inicio",
      titulo: "1. Conhecendo o painel da Portaria",
      icone: <ShieldCheck className="w-5 h-5 text-blue-400" />,
      cor: "bg-blue-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>O painel operacional do App INDOOR é utilizado pela equipe da Portaria para registrar entradas e saídas, consultar visitantes presentes no condomínio e acompanhar solicitações de autorização.</p>

          <p>Ao entrar com seu usuário de Porteiro, o aplicativo direciona você ao painel operacional da Portaria.</p>

          <p><strong>O painel apresenta três indicadores:</strong></p>

          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Visitantes no condomínio:</strong> quantidade de pessoas com entrada registrada e sem saída posterior.</li>
            <li><strong>Aguardando autorização:</strong> quantidade de solicitações recebidas pela Portaria que ainda aguardam resposta do morador.</li>
            <li><strong>Movimentações recentes:</strong> quantidade de registros recentes de entrada e saída exibidos no painel.</li>
          </ul>

          <p>Os indicadores ajudam a acompanhar a movimentação e identificar rapidamente as situações que precisam de atenção.</p>
        </div>
      ),
    },
    {
      id: "qr",
      titulo: "2. Como validar um QR Code",
      icone: <QrCode className="w-5 h-5 text-blue-400" />,
      cor: "bg-blue-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>O QR Code permite validar uma autorização de acesso e registrar a movimentação correspondente.</p>

          <p><strong>Leitura pela câmera:</strong></p>

          <ol className="list-decimal pl-5 space-y-2">
            <li>Acesse a seção <strong>Validar QR Code</strong>.</li>
            <li>Clique em <strong>Ler pela câmera</strong>.</li>
            <li>Se o navegador solicitar permissão para acessar a câmera, autorize o uso.</li>
            <li>Aponte a câmera do dispositivo para o QR Code apresentado pela pessoa.</li>
            <li>O aplicativo tentará identificar automaticamente o código.</li>
            <li>Após a leitura, o sistema fará a validação e apresentará o resultado.</li>
          </ol>

          <p><strong>Leitura manual:</strong></p>

          <ol className="list-decimal pl-5 space-y-2">
            <li>Solicite que a pessoa apresente o código ou token da autorização.</li>
            <li>Digite ou cole o token no campo indicado.</li>
            <li>Confira se o código foi preenchido corretamente.</li>
            <li>Escolha a operação correspondente: Registrar entrada ou Registrar saída.</li>
          </ol>

          <p className="text-amber-200">A câmera depende de um navegador compatível e de uma conexão segura (HTTPS). Se a leitura não funcionar, utilize a digitação manual do token.</p>
        </div>
      ),
    },
    {
      id: "entrada",
      titulo: "3. Registrar a entrada de visitantes",
      icone: <LogIn className="w-5 h-5 text-green-400" />,
      cor: "bg-green-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>Quando uma pessoa apresentar uma autorização válida para entrar no condomínio, utilize a opção <strong>Registrar entrada</strong>.</p>

          <ol className="list-decimal pl-5 space-y-2">
            <li>Leia o QR Code pela câmera ou informe o token manualmente.</li>
            <li>Confira se o código foi preenchido no campo de validação.</li>
            <li>Clique em <strong>Registrar entrada</strong>.</li>
            <li>Aguarde a validação da autorização pelo sistema.</li>
            <li>Observe a mensagem apresentada na tela.</li>
          </ol>

          <p><strong>Quando a operação for bem-sucedida:</strong></p>

          <ul className="list-disc pl-5 space-y-2">
            <li>O aplicativo apresenta uma mensagem de confirmação.</li>
            <li>O campo do token é limpo.</li>
            <li>O painel é atualizado para refletir a nova movimentação.</li>
            <li>A pessoa passa a constar na relação de visitantes dentro do condomínio, enquanto não houver saída posterior.</li>
          </ul>

          <p className="text-amber-200">Se o sistema apresentar uma mensagem de erro, não considere a entrada registrada. Leia a mensagem e verifique a situação antes de tentar novamente.</p>
        </div>
      ),
    },
    {
      id: "saida",
      titulo: "4. Registrar a saída de visitantes",
      icone: <LogOut className="w-5 h-5 text-blue-400" />,
      cor: "bg-blue-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>Quando a pessoa estiver deixando o condomínio, utilize a opção <strong>Registrar saída</strong>.</p>

          <ol className="list-decimal pl-5 space-y-2">
            <li>Leia novamente o QR Code ou digite o token correspondente.</li>
            <li>Confira se o token foi preenchido corretamente.</li>
            <li>Clique em <strong>Registrar saída</strong>.</li>
            <li>Aguarde a validação pelo sistema.</li>
            <li>Confira a mensagem de confirmação ou de erro.</li>
          </ol>

          <p>Após uma saída registrada com sucesso, a movimentação passa a constar no histórico e a pessoa deixa de aparecer na lista de visitantes atualmente dentro do condomínio, desde que não exista uma entrada posterior.</p>

          <p className="text-amber-200">Atenção: não utilize Registrar entrada quando a pessoa estiver saindo. Escolha sempre a operação correspondente à movimentação real.</p>
        </div>
      ),
    },
    {
      id: "dentro",
      titulo: "5. Visitantes no condomínio",
      icone: <Users className="w-5 h-5 text-green-400" />,
      cor: "bg-green-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>Essa seção apresenta as pessoas cuja última movimentação registrada foi uma entrada.</p>

          <p>Para cada pessoa, o painel pode apresentar:</p>

          <ul className="list-disc pl-5 space-y-2">
            <li>Nome do visitante.</li>
            <li>Unidade relacionada à autorização.</li>
            <li>Finalidade do acesso, quando informada.</li>
            <li>Data e horário em que a entrada foi registrada.</li>
          </ul>

          <p>Utilize essa relação para acompanhar quem está registrado como presente no condomínio.</p>

          <p>Quando não houver visitantes nessa situação, o painel apresentará a mensagem de que não existem visitantes registrados dentro do condomínio.</p>

          <p className="text-amber-200">A lista depende dos registros de entrada e saída realizados no aplicativo. Por isso, é importante registrar corretamente cada movimentação.</p>
        </div>
      ),
    },
    {
      id: "pendentes",
      titulo: "6. Solicitações aguardando autorização",
      icone: <Clock className="w-5 h-5 text-amber-400" />,
      cor: "bg-amber-900/40",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>Essa seção mostra solicitações de acesso iniciadas pela Portaria que ainda aguardam confirmação do morador.</p>

          <p>O painel pode apresentar:</p>

          <ul className="list-disc pl-5 space-y-2">
            <li>Nome da pessoa que deseja entrar.</li>
            <li>Unidade relacionada à solicitação.</li>
            <li>Finalidade informada, quando disponível.</li>
            <li>Data e horário em que a solicitação foi registrada.</li>
          </ul>

          <p><strong>Como proceder:</strong></p>

          <ol className="list-decimal pl-5 space-y-2">
            <li>Consulte a relação de solicitações pendentes.</li>
            <li>Identifique o visitante e a unidade indicada.</li>
            <li>Utilize os procedimentos de comunicação e confirmação adotados pelo condomínio para aguardar a resposta do morador.</li>
            <li>Não considere a solicitação autorizada apenas porque ela aparece nessa lista.</li>
          </ol>

          <p className="text-amber-200">A lista representa solicitações ainda aguardando autorização. O porteiro não deve presumir que uma solicitação pendente equivale a uma autorização de entrada.</p>
        </div>
      ),
    },
    {
      id: "historico",
      titulo: "7. Movimentações recentes",
      icone: <ClipboardList className="w-5 h-5 text-blue-400" />,
      cor: "bg-blue-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>A seção Movimentações recentes apresenta os últimos registros de entrada e saída realizados no condomínio.</p>

          <p>As informações exibidas incluem:</p>

          <ul className="list-disc pl-5 space-y-2">
            <li>Nome da pessoa.</li>
            <li>Unidade relacionada à autorização, quando disponível.</li>
            <li>Tipo de movimentação: ENTRADA ou SAÍDA.</li>
            <li>Data e horário do registro.</li>
          </ul>

          <p>Os registros permitem consultar a movimentação recente e conferir se uma operação foi registrada no sistema.</p>

          <p>O painel apresenta até 20 movimentações recentes nessa seção.</p>
        </div>
      ),
    },
    {
      id: "atualizar",
      titulo: "8. Atualizar o painel",
      icone: <RefreshCw className="w-5 h-5 text-sky-400" />,
      cor: "bg-sky-900/50",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>O botão <strong>Atualizar painel</strong> solicita uma nova consulta das informações exibidas.</p>

          <p>Utilize esse recurso para conferir se houve:</p>

          <ul className="list-disc pl-5 space-y-2">
            <li>Novas entradas ou saídas.</li>
            <li>Alteração na quantidade de visitantes dentro do condomínio.</li>
            <li>Novas solicitações aguardando autorização.</li>
            <li>Novas movimentações no histórico recente.</li>
          </ul>

          <p>Também é possível atualizar o painel após uma operação de validação, pois o próprio sistema solicita a atualização depois de registrar a movimentação.</p>
        </div>
      ),
    },
    {
      id: "erros",
      titulo: "9. Mensagens de erro e situações que exigem atenção",
      icone: <AlertCircle className="w-5 h-5 text-red-400" />,
      cor: "bg-red-900/30",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>Durante a validação, o aplicativo pode apresentar mensagens de sucesso ou de erro.</p>

          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Token não informado:</strong> digite ou leia o código antes de tentar validar.</li>
            <li><strong>QR Code não reconhecido:</strong> confira a qualidade da imagem ou utilize a digitação manual.</li>
            <li><strong>Câmera indisponível:</strong> verifique a permissão do navegador e se o acesso está sendo feito por HTTPS. Se necessário, utilize outro dispositivo ou a digitação manual.</li>
            <li><strong>Navegador incompatível:</strong> alguns navegadores não oferecem suporte à leitura automática de QR Code. Utilize a alternativa manual.</li>
            <li><strong>Autorização não validada:</strong> respeite a mensagem apresentada pelo sistema e não considere a operação concluída.</li>
            <li><strong>Erro inesperado:</strong> tente atualizar o painel e, se o problema persistir, comunique a administração.</li>
          </ul>

          <p className="text-amber-200">Nunca considere uma entrada ou saída registrada sem a confirmação de sucesso apresentada pelo aplicativo.</p>
        </div>
      ),
    },
    {
      id: "seguranca",
      titulo: "10. Cuidados e boas práticas na Portaria",
      icone: <ShieldAlert className="w-5 h-5 text-amber-400" />,
      cor: "bg-amber-900/40",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <ul className="list-disc pl-5 space-y-2">
            <li>Utilize sempre seu próprio usuário de acesso ao App INDOOR. Não compartilhe sua senha.</li>
            <li>Confira se o QR Code ou token corresponde à pessoa que está solicitando a entrada ou saída.</li>
            <li>Escolha corretamente a operação de entrada ou saída.</li>
            <li>Confira a mensagem apresentada pelo aplicativo após cada validação.</li>
            <li>Não permita a entrada com base apenas em uma solicitação que ainda aparece aguardando autorização.</li>
            <li>Não registre uma movimentação sem que ela corresponda à situação real.</li>
            <li>Mantenha o dispositivo utilizado na Portaria carregado e com conexão à internet.</li>
            <li>Ao identificar divergências, dificuldades de validação ou situações suspeitas, siga os procedimentos internos e comunique a administração.</li>
          </ul>
        </div>
      ),
    },
    {
      id: "entregas",
      titulo: "11. Entregas: recebimento e retirada de encomendas",
      icone: <Package className="w-5 h-5 text-amber-400" />,
      cor: "bg-amber-900/30",
      conteudo: (
        <div className="space-y-3 text-slate-300 text-sm">
          <p>
            O módulo Entregas permite registrar as encomendas recebidas na
            Portaria, acompanhar sua situação e confirmar a retirada pelo
            destinatário ou por outra pessoa autorizada.
          </p>

          <p><strong>Acessar o módulo</strong></p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Acesse a área de Entregas da Portaria pelo aplicativo.</li>
            <li>Consulte as encomendas esperadas e os registros disponíveis.</li>
            <li>Confira os dados da unidade e do destinatário antes de realizar qualquer operação.</li>
          </ol>

          <p><strong>Receber uma encomenda esperada</strong></p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Localize a encomenda na relação de registros esperados.</li>
            <li>Confira se a unidade e o destinatário correspondem à encomenda que chegou.</li>
            <li>Utilize a opção de registrar o recebimento.</li>
            <li>Quando solicitado, anexe uma foto da encomenda para documentar o recebimento.</li>
            <li>Confirme a operação e verifique a mensagem apresentada pelo aplicativo.</li>
          </ol>

          <p><strong>Recebimento direto</strong></p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Quando não houver cadastro prévio de encomenda esperada, utilize a opção de recebimento direto.</li>
            <li>Informe os dados solicitados para identificar a unidade e o destinatário.</li>
            <li>Confira as informações antes de registrar.</li>
            <li>Quando necessário, anexe uma foto da encomenda.</li>
            <li>Finalize o registro e confira se a operação foi confirmada.</li>
          </ol>

          <p><strong>Confirmar a retirada</strong></p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Localize a encomenda que será retirada.</li>
            <li>Confira a unidade e o destinatário relacionados ao registro.</li>
            <li>Utilize a opção de confirmar retirada.</li>
            <li>Informe o nome de quem está retirando e a relação com o destinatário, conforme solicitado pelo aplicativo.</li>
            <li>Quando necessário, anexe uma foto relacionada à retirada.</li>
            <li>Confira os dados e confirme a operação.</li>
          </ol>

          <p><strong>Fotos das encomendas</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>As imagens aceitas são JPG/JPEG e WEBP.</li>
            <li>O limite é de 5 MB por imagem.</li>
            <li>As fotos podem documentar o recebimento e a retirada.</li>
            <li>Antes de enviar, confira se a imagem corresponde à encomenda e à operação realizada.</li>
          </ul>

          <p><strong>Histórico de entregas</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>O histórico permite consultar os eventos registrados para as encomendas.</li>
            <li>Entre os eventos estão a criação do registro, o recebimento e a retirada.</li>
            <li>Os registros podem apresentar quem realizou cada operação, os dados do destinatário e a origem da encomenda.</li>
            <li>As fotos ficam relacionadas aos respectivos eventos e podem ser consultadas pelo histórico.</li>
            <li>Se houver dúvida sobre uma encomenda, consulte o histórico antes de realizar qualquer novo registro.</li>
          </ul>

          <p><strong>Comunicação pelo WhatsApp</strong></p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Quando disponível, o aplicativo prepara uma mensagem com os dados da encomenda e abre o WhatsApp.</li>
            <li>Confira o destinatário e o conteúdo antes de prosseguir.</li>
            <li>O envio precisa ser confirmado manualmente no próprio WhatsApp.</li>
            <li>Apenas abrir o WhatsApp não significa que a mensagem foi enviada.</li>
          </ul>

          <p className="text-amber-200">
            <strong>Atenção:</strong> Entregas e autorizações de acesso são
            funcionalidades diferentes. Uma encomenda registrada não representa
            uma autorização de entrada, e uma autorização para entregador não
            substitui o registro do recebimento da encomenda.
          </p>

          <p>
            Em caso de divergência, erro no registro ou dificuldade para
            concluir uma operação, comunique a administração do condomínio.
            Não registre recebimentos ou retiradas que não correspondam ao
            que efetivamente aconteceu.
          </p>
        </div>
      ),
    },
  ];

  return (
    <main className="min-h-screen bg-slate-900 text-white">
      <div className="w-full max-w-3xl mx-auto px-4 py-6 md:px-8 md:py-10 space-y-6">
        <Header
          showBackButton={true}
          backUrl="/portaria/painel"
          backText="Voltar ao painel"
        />

        <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500/10 rounded-xl">
              <DoorOpen className="w-7 h-7 text-blue-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">
                Manual do Porteiro
              </h1>
              <p className="text-sm text-slate-400 mt-1">
                Orientações para utilização do painel operacional da Portaria no App INDOOR.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-blue-900/20 border border-blue-700/50 p-4 rounded-xl flex gap-3 text-blue-200 text-sm">
          <Info className="w-5 h-5 shrink-0" />
          <p>
            Este manual explica como registrar entradas e saídas, validar QR Codes e acompanhar as movimentações e solicitações exibidas no painel da Portaria, além de orientar sobre o recebimento e a retirada de encomendas.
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

                {aberto === secao.id ? (
                  <ChevronUp className="w-5 h-5 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-slate-400 shrink-0" />
                )}
              </button>

              {aberto === secao.id && (
                <div className="px-5 pb-5 pt-0 border-t border-slate-700">
                  <div className="pt-3">{secao.conteudo}</div>
                </div>
              )}
            </div>
          ))}
        </div>

        <footer className="text-center text-xs text-slate-500 pt-4">
          INDOOR · Sistema de Gestão Condominial
        </footer>
      </div>
    </main>
  );
}
