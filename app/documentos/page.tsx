
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  LogOut,
  Building2,
} from "lucide-react";

import ListaDocumentosClient from "./lista-documentos-client";

type ArquivoDocumento = {
  id: number;
  nome_arquivo: string;
  caminho_arquivo: string;
  arquivo_url: string | null;
  created_at: string;
  tamanho: number | null;
};

type Documento = {
  id: number;
  titulo: string;
  categoria: string;
  arquivo_url: string;
  created_at: string;
  documentos_arquivos: ArquivoDocumento[];
};

function obterCaminhoArquivo(valor: string | null | undefined) {
  if (!valor) return null;

  if (valor.startsWith("http://") || valor.startsWith("https://")) {
    try {
      const url = new URL(valor);

      const marcadores = [
        "/storage/v1/object/public/documentos/",
        "/storage/v1/object/sign/documentos/",
      ];

      for (const marcador of marcadores) {
        const indice = url.pathname.indexOf(marcador);

        if (indice !== -1) {
          return decodeURIComponent(
            url.pathname.substring(indice + marcador.length)
          );
        }
      }

      return null;
    } catch {
      return null;
    }
  }

  return valor;
}

async function ListaDocumentos() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="text-center p-6 bg-slate-800 rounded-xl border border-slate-700 text-slate-400">
        Faça login para visualizar os documentos.
      </div>
    );
  }

  const { data: perfil, error: perfilError } = await supabase
    .from("profiles")
    .select("role, condominio_id")
    .eq("id", user.id)
    .single();

  if (perfilError || !perfil?.condominio_id) {
    return (
      <div className="text-red-400 p-4">
        Não foi possível identificar seu condomínio.
      </div>
    );
  }

  const podeEditar =
    perfil.role === "sindico" || perfil.role === "subsindico";

  const { data: documentosOriginais, error } = await supabase
    .from("documentos")
    .select(`
      *,
      documentos_arquivos (
        id,
        nome_arquivo,
        caminho_arquivo,
        arquivo_url,
        created_at,
        tamanho
      )
    `)
    .eq("condominio_id", perfil.condominio_id)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="text-red-400 p-4">
        Erro ao carregar documentos: {error.message}
      </div>
    );
  }

  const documentos: Documento[] = await Promise.all(
    (documentosOriginais || []).map(async (doc: any) => {
      let arquivos: ArquivoDocumento[] =
        doc.documentos_arquivos || [];

      if (arquivos.length === 0 && doc.arquivo_url) {
        const caminhoAntigo = obterCaminhoArquivo(doc.arquivo_url);

        if (caminhoAntigo) {
          arquivos = [
            {
              id: -doc.id,
              nome_arquivo:
                caminhoAntigo.split("/").pop() ||
                "Arquivo do documento",
              caminho_arquivo: caminhoAntigo,
              arquivo_url: doc.arquivo_url,
              created_at: doc.created_at,
              tamanho: null,
            },
          ];
        }
      }

      const arquivosComLinks = await Promise.all(
        arquivos.map(async (arquivo) => {
          const caminho = obterCaminhoArquivo(
            arquivo.caminho_arquivo || arquivo.arquivo_url
          );

          if (!caminho) {
            return {
              ...arquivo,
              arquivo_url: null,
            };
          }

          const { data, error: urlError } = await supabase.storage
            .from("documentos")
            .createSignedUrl(caminho, 3600);

          return {
            ...arquivo,
            arquivo_url: urlError
              ? null
              : data?.signedUrl || null,
          };
        })
      );

      return {
        ...doc,
        documentos_arquivos: arquivosComLinks,
      };
    })
  );

  return (
    <ListaDocumentosClient
      documentos={documentos}
      podeEditar={podeEditar}
    />
  );
}

async function HeaderDocumentos() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("condominio_id")
    .eq("id", user.id)
    .single();

  let nomeCondominio = "Documentos do Condomínio";

  if (profile?.condominio_id) {
    const { data: condominio } = await supabase
      .from("condominios")
      .select("nome")
      .eq("id", profile.condominio_id)
      .single();

    if (condominio?.nome) {
      nomeCondominio = condominio.nome;
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex justify-between items-center bg-slate-800 px-3 py-3 rounded-xl border border-slate-700">
        <div className="flex items-center gap-3">
          <Link href="/protected">
            <Button
              variant="outline"
              className="bg-transparent border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white h-8 px-3 text-sm"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Menu
            </Button>
          </Link>

          <div className="items-center gap-2 hidden sm:flex">
            <Building2 className="w-4 h-4 text-blue-500" />
            <span className="font-bold text-white text-sm">
              {nomeCondominio}
            </span>
          </div>
        </div>

        <form action="/auth/logout" method="post">
          <Button
            variant="outline"
            size="sm"
            className="bg-transparent border-slate-600 text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <LogOut className="w-4 h-4 sm:mr-2" />
            <span className="hidden sm:inline">Sair</span>
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function DocumentosPage() {
  return (
    <div className="flex-1 w-full flex flex-col items-center p-3 md:p-6 bg-slate-900 min-h-screen">
      <div className="w-full max-w-5xl flex flex-col gap-4">
        <Suspense
          fallback={
            <div className="h-14 animate-pulse bg-slate-800 rounded-xl" />
          }
        >
          <HeaderDocumentos />
        </Suspense>

        <Suspense
          fallback={
            <div className="animate-pulse text-slate-400 p-8 text-center">
              Carregando documentos...
            </div>
          }
        >
          <ListaDocumentos />
        </Suspense>
      </div>
    </div>
  );
}
