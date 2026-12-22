
"use client";

import { useEffect } from "react";

export default function IrParaAviso() {
  useEffect(() => {
    const parametros = new URLSearchParams(window.location.search);
    const avisoId = parametros.get("aviso");

    if (!avisoId) return;

    const elementoId = `aviso-${avisoId}`;
    let observador: MutationObserver | null = null;

    const procurarAviso = () => {
      const elemento = document.getElementById(elementoId);

      if (!elemento) return false;

      observador?.disconnect();

      requestAnimationFrame(() => {
        elemento.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });

        elemento.classList.add(
          "ring-2",
          "ring-blue-400",
          "shadow-lg",
          "shadow-blue-500/20"
        );
      });

      return true;
    };

    if (!procurarAviso()) {
      observador = new MutationObserver(() => {
        procurarAviso();
      });

      observador.observe(document.body, {
        childList: true,
        subtree: true,
      });
    }

    return () => {
      observador?.disconnect();
    };
  }, []);

  return null;
}
