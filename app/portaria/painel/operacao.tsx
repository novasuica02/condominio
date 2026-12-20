
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import Header from "@/components/Header";
import {
  QrCode,
  Camera,
  CameraOff,
  LogIn,
  LogOut,
  Users,
  Clock,
  AlertCircle,
  CheckCircle2,
  RefreshCw,
  ClipboardList,
  BookOpen,
  Package,
} from "lucide-react";

type Visitante = {
  id: number;
  nome: string;
  unidade: number | null;
  finalidade: string | null;
  entrada: string;
};

type Pendente = {
  id: number;
  nome_visitante: string;
  unidade_id: number;
  finalidade: string | null;
  created_at: string;
  observacoes: string | null;
};

type Movimentacao = {
  id: number;
  nome: string;
  unidade: number | null;
  tipo: string;
  data: string;
  metodo: string;
};

type Props = {
  visitantesDentro: Visitante[];
  pendentes: Pendente[];
  movimentacoes: Movimentacao[];
  administrador: boolean;
};

export default function OperacaoPortaria({
  visitantesDentro,
  pendentes,
  movimentacoes,
}: Props) {
  const router = useRouter();

  const [token, setToken] = useState("");
  const [processando, setProcessando] = useState(false);
  const [encerrandoId, setEncerrandoId] = useState<number | null>(null);

  const [resultado, setResultado] = useState<{
    sucesso: boolean;
    mensagem: string;
  } | null>(null);

  const [cameraAtiva, setCameraAtiva] = useState(false);
  const [erroCamera, setErroCamera] = useState("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationRef = useRef<number | null>(null);
  const detectorRef = useRef<any>(null);

  async function validarQRCode(
    tipoMovimento: "entrada" | "saida" | "automatico",
    codigo?: string
  ) {
    const codigoFinal = (codigo || token).trim();

    if (!codigoFinal) {
      setResultado({
        sucesso: false,
        mensagem: "Informe ou leia o código do visitante.",
      });
      return;
    }

    setProcessando(true);
    setResultado(null);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.rpc(
        "portaria_validar_qr",
        {
          p_token: codigoFinal,
          p_tipo_movimento: tipoMovimento,
        }
      );

      if (error) throw error;

      if (data?.sucesso === false) {
        setResultado({
          sucesso: false,
          mensagem: data.mensagem || "Não foi possível validar o QR Code.",
        });
        return;
      }

      setResultado({
        sucesso: true,
        mensagem: data?.mensagem || "Movimentação registrada com sucesso!",
      });

      setToken("");
      pararCamera();
      router.refresh();
    } catch (error: any) {
      setResultado({
        sucesso: false,
        mensagem: error.message || "Erro ao validar o QR Code.",
      });
    } finally {
      setProcessando(false);
    }
  }

  // Mantém a versão mais recente da função disponível para o leitor.
  const validarQRCodeRef = useRef(validarQRCode);

  useEffect(() => {
    validarQRCodeRef.current = validarQRCode;
  });

  function pararCamera() {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.srcObject = null;
    }

    setCameraAtiva(false);
  }

  // Inicializa o vídeo somente depois que o elemento estiver disponível.
  useEffect(() => {
    if (!cameraAtiva) return;

    const video = videoRef.current;
    const stream = streamRef.current;
    const detector = detectorRef.current;

    if (!video || !stream || !detector) return;

    let cancelado = false;

    video.srcObject = stream;

    async function iniciarLeitura() {
      try {
        // Aguarda o navegador reconhecer os metadados do vídeo.
        if (video!.readyState < 1) {
          await new Promise<void>((resolve, reject) => {
            const timeout = window.setTimeout(() => {
              reject(new Error("A câmera demorou para iniciar."));
            }, 10000);

            video!.addEventListener(
              "loadedmetadata",
              () => {
                window.clearTimeout(timeout);
                resolve();
              },
              { once: true }
            );

            video!.addEventListener(
              "error",
              () => {
                window.clearTimeout(timeout);
                reject(new Error("Não foi possível carregar a imagem da câmera."));
              },
              { once: true }
            );
          });
        }

        if (cancelado) return;

        await video!.play();

        if (cancelado) return;

        async function procurarQRCode() {
          if (cancelado) return;

          try {
            if (video!.readyState >= 2) {
              const codigos = await detector.detect(video!);

              if (cancelado) return;

              if (codigos.length > 0 && codigos[0].rawValue) {
                const valor = codigos[0].rawValue;

                cancelado = true;
                setToken(valor);
                pararCamera();

                validarQRCodeRef.current("automatico", valor);
                return;
              }
            }
          } catch (error) {
            console.error("Erro durante leitura do QR Code:", error);
          }

          if (!cancelado) {
            animationRef.current =
              requestAnimationFrame(procurarQRCode);
          }
        }

        procurarQRCode();
      } catch (error: any) {
        console.error("Erro ao iniciar vídeo:", error);

        if (!cancelado) {
          setErroCamera(
            error.message || "Não foi possível exibir a imagem da câmera."
          );
          pararCamera();
        }
      }
    }

    iniciarLeitura();

    return () => {
      cancelado = true;

      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
        animationRef.current = null;
      }
    };
  }, [cameraAtiva]);

  async function iniciarCamera() {
    setErroCamera("");
    setResultado(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "Seu navegador não permite acessar a câmera neste ambiente. Utilize HTTPS ou localhost."
        );
      }

      const Detector = (window as any).BarcodeDetector;

      if (!Detector) {
        throw new Error(
          "A leitura de QR Code pela câmera não é suportada neste navegador. Utilize a digitação manual."
        );
      }

      detectorRef.current = new Detector({
        formats: ["qr_code"],
      });

      // Solicita preferencialmente a câmera traseira.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      streamRef.current = stream;

      // A renderização do vídeo será feita antes de associar o fluxo.
      setCameraAtiva(true);
    } catch (error: any) {
      pararCamera();

      setErroCamera(
        error.message || "Não foi possível iniciar a câmera."
      );
    }
  }

  // Encerramento manual de uma visita que ainda está dentro.
  async function encerrarVisita(visitante: Visitante) {
    const confirmar = window.confirm(
      `Confirma o encerramento manual da visita de ${visitante.nome}?`
    );

    if (!confirmar) return;

    setEncerrandoId(visitante.id);
    setResultado(null);

    try {
      const supabase = createClient();

      const { data, error } = await supabase.rpc(
        "portaria_registrar_saida_manual",
        {
          p_autorizacao_id: visitante.id,
        }
      );

      if (error) throw error;

      if (data?.sucesso === false) {
        throw new Error(
          data.mensagem || "Não foi possível encerrar esta visita."
        );
      }

      setResultado({
        sucesso: true,
        mensagem:
          data?.mensagem ||
          `Saída de ${visitante.nome} registrada manualmente com sucesso.`,
      });

      router.refresh();
    } catch (error: any) {
      setResultado({
        sucesso: false,
        mensagem:
          error.message || "Erro ao registrar a saída manual da visita.",
      });
    } finally {
      setEncerrandoId(null);
    }
  }

  useEffect(() => {
    return () => {
      if (animationRef.current !== null) {
        cancelAnimationFrame(animationRef.current);
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  function formatarData(data: string) {
    return new Date(data).toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <main className="min-h-screen bg-slate-900 text-white">
      <div className="w-full max-w-4xl mx-auto px-4 py-6 md:px-8 md:py-10 space-y-6">

        <Header
          showBackButton={true}
          backUrl="/portaria"
          backText="Voltar"
        />

        {/* Cabeçalho operacional */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-700 pb-5">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">
              Painel operacional
            </h1>

            <p className="text-sm text-slate-400 mt-1">
              Controle de visitantes, entradas e saídas.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/portaria/entregas"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-amber-700 text-amber-300 hover:bg-amber-900/30 transition-colors"
            >
              <Package className="w-4 h-4" />
              Encomendas
            </Link>

            <Link
              href="/ajuda/porteiro"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-sky-700 text-sky-300 hover:bg-sky-900/30 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Ajuda
            </Link>

            <button
              onClick={() => router.refresh()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-slate-600 text-slate-300 hover:bg-slate-800"
            >
              <RefreshCw className="w-4 h-4" />
              Atualizar painel
            </button>
          </div>
        </header>

        {/* Indicadores */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/10 rounded-lg">
                <Users className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400">
                  Visitantes no condomínio
                </p>
                <p className="text-2xl font-bold">
                  {visitantesDentro.length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-500/10 rounded-lg">
                <Clock className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400">
                  Aguardando autorização
                </p>
                <p className="text-2xl font-bold">
                  {pendentes.length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 rounded-lg">
                <ClipboardList className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400">
                  Movimentações recentes
                </p>
                <p className="text-2xl font-bold">
                  {movimentacoes.length}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Validação de QR Code */}
        <section className="bg-slate-800 border border-slate-700 rounded-xl p-5 md:p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-3 bg-blue-500/10 rounded-xl">
              <QrCode className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-bold">Validar QR Code</h2>
              <p className="text-sm text-slate-400">
                Leia o código do visitante ou digite o token manualmente.
              </p>
            </div>
          </div>

          {cameraAtiva && (
            <div className="mb-5 bg-black rounded-xl overflow-hidden border border-slate-600">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className="w-full max-h-72 object-contain"
              />

              <div className="p-3 text-center text-sm text-slate-300">
                Aponte a câmera para o QR Code
              </div>
            </div>
          )}

          {erroCamera && (
            <div className="mb-4 p-3 rounded-lg bg-amber-900/20 border border-amber-800 text-amber-300 text-sm">
              {erroCamera}
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-3">
            <input
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Digite ou cole o token do QR Code"
              className="flex-1 min-w-0 bg-slate-900 border border-slate-600 rounded-lg px-4 py-3 text-white outline-none focus:border-blue-500"
            />

            <button
              onClick={iniciarCamera}
              disabled={cameraAtiva || processando}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-50"
            >
              <Camera className="w-4 h-4" />
              Ler pela câmera
            </button>

            {cameraAtiva && (
              <button
                onClick={pararCamera}
                className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-red-700 hover:bg-red-600"
              >
                <CameraOff className="w-4 h-4" />
                Parar câmera
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            <button
              onClick={() => validarQRCode("entrada")}
              disabled={processando || !token.trim()}
              className="flex items-center justify-center gap-2 bg-green-700 hover:bg-green-600 disabled:opacity-40 rounded-lg py-3 font-semibold transition-colors"
            >
              <LogIn className="w-5 h-5" />
              Registrar entrada
            </button>

            <button
              onClick={() => validarQRCode("saida")}
              disabled={processando || !token.trim()}
              className="flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-600 disabled:opacity-40 rounded-lg py-3 font-semibold transition-colors"
            >
              <LogOut className="w-5 h-5" />
              Registrar saída
            </button>
          </div>

          {processando && (
            <p className="text-sm text-blue-300 mt-4 text-center">
              Validando autorização...
            </p>
          )}

          {resultado && (
            <div
              className={`mt-4 p-4 rounded-lg border flex items-start gap-3 ${
                resultado.sucesso
                  ? "bg-green-900/20 border-green-800 text-green-300"
                  : "bg-red-900/20 border-red-800 text-red-300"
              }`}
            >
              {resultado.sucesso ? (
                <CheckCircle2 className="w-5 h-5 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0" />
              )}
              <p className="text-sm">{resultado.mensagem}</p>
            </div>
          )}
        </section>

        {/* Visitantes dentro e encerramento manual */}
        <section className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-700 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-lg">
                Visitantes no condomínio
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Pessoas com entrada registrada e sem saída posterior.
              </p>
            </div>
            <Users className="w-5 h-5 text-green-400" />
          </div>

          {visitantesDentro.length === 0 ? (
            <p className="p-6 text-sm text-slate-400 text-center">
              Não há visitantes registrados dentro do condomínio.
            </p>
          ) : (
            <div className="divide-y divide-slate-700">
              {visitantesDentro.map((visitante) => (
                <div
                  key={visitante.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold">{visitante.nome}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Unidade: {visitante.unidade ?? "Não informada"}
                      {visitante.finalidade
                        ? ` · ${visitante.finalidade}`
                        : ""}
                    </p>
                    <p className="text-xs text-green-400 mt-2">
                      Entrada: {formatarData(visitante.entrada)}
                    </p>
                  </div>

                  <button
                    onClick={() => encerrarVisita(visitante)}
                    disabled={encerrandoId !== null}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-semibold transition-colors"
                  >
                    {encerrandoId === visitante.id ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Encerrando...
                      </>
                    ) : (
                      <>
                        <LogOut className="w-4 h-4" />
                        Encerrar visita
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Solicitações pendentes */}
        <section className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-700 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-lg">
                Solicitações aguardando autorização
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Visitantes que chegaram e aguardam resposta do morador.
              </p>
            </div>
            <Clock className="w-5 h-5 text-amber-400" />
          </div>

          {pendentes.length === 0 ? (
            <p className="p-6 text-sm text-slate-400 text-center">
              Nenhuma solicitação pendente.
            </p>
          ) : (
            <div className="divide-y divide-slate-700">
              {pendentes.map((item) => (
                <div key={item.id} className="p-4">
                  <p className="font-semibold">{item.nome_visitante}</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Unidade: {item.unidade_id}
                    {item.finalidade ? ` · ${item.finalidade}` : ""}
                  </p>
                  <p className="text-xs text-amber-400 mt-2">
                    Solicitação em {formatarData(item.created_at)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Histórico recente */}
        <section className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-700 flex items-center justify-between">
            <div>
              <h2 className="font-bold text-lg">
                Movimentações recentes
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Últimos registros de entrada e saída.
              </p>
            </div>
            <ClipboardList className="w-5 h-5 text-blue-400" />
          </div>

          {movimentacoes.length === 0 ? (
            <p className="p-6 text-sm text-slate-400 text-center">
              Nenhuma movimentação registrada.
            </p>
          ) : (
            <div className="divide-y divide-slate-700">
              {movimentacoes.map((item) => (
                <div
                  key={item.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        item.tipo === "entrada"
                          ? "bg-green-500/10"
                          : "bg-blue-500/10"
                      }`}
                    >
                      {item.tipo === "entrada" ? (
                        <LogIn className="w-4 h-4 text-green-400" />
                      ) : (
                        <LogOut className="w-4 h-4 text-blue-400" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium">{item.nome}</p>
                      <p className="text-xs text-slate-400">
                        Unidade: {item.unidade ?? "Não informada"}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p
                      className={`text-xs font-semibold ${
                        item.tipo === "entrada"
                          ? "text-green-400"
                          : "text-blue-400"
                      }`}
                    >
                      {item.tipo === "entrada" ? "ENTRADA" : "SAÍDA"}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {formatarData(item.data)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="text-center text-xs text-slate-500 pt-4">
          INDOOR · Sistema de Gestão Condominial
        </footer>
      </div>
    </main>
  );
}
