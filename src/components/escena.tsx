"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import "@/app/escena.css";

const PORTRAIT = "(max-aspect-ratio: 1/1)";

function Capa({ src, movil, className }: { src: string; movil?: string; className?: string }) {
  // Plain <img>: next/image would resample the pixel art.
  // eslint-disable-next-line @next/next/no-img-element
  const img = <img src={`/arte/${src}.png`} alt="" width={640} height={440} className={className} />;
  if (!movil) return img;
  return (
    <picture>
      <source media={PORTRAIT} srcSet={`/arte/${movil}.png`} />
      {img}
    </picture>
  );
}

/** Landing park behind a panel: daytime by default, `tarde` for sunset. */
export function Escena({ tarde, children }: { tarde?: boolean; children: ReactNode }) {
  const t = useTranslations("Escena");
  const [quieta, setQuieta] = useState(false);

  if (tarde) {
    return (
      <main className="escena-marco tarde">
        <Capa src="cielo-tarde" className="cielo" />
        <div className="escena" role="img" aria-label={t("sunsetLabel")}>
          <Capa src="cierre" movil="cierre-movil" />
        </div>
        <div className="escena-panel">{children}</div>
      </main>
    );
  }

  return (
    <div className="min-h-svh overflow-x-clip bg-background">
      <main className={cn("escena-marco", quieta && "quieta")}>
        <Capa src="cielo" className="cielo" />
        <div className="escena" role="img" aria-label={t("dayLabel")}>
          <Capa src="nubes-lejos" />
          <Capa src="nubes" className="deriva" />
          <Capa src="colinas" />
          <Capa src="pasto" />
          <Capa src="arbol" movil="arbol-movil" />
          <Capa src="chico" />
          <i className="pagina" />
          <Capa src="pasto-base" />
          <Capa src="laptop" movil="laptop-movil" />
          <div className="pantalla">
            <ul className="p-lista">
              {([["maria", "#c8663f"], ["jorge", "#3f6da8"], ["lucia", "#8a6a1f"]] as const).map(([k, c], i) => (
                <li key={k} className={i === 0 ? "activa" : undefined}>
                  <i style={{ "--c": c } as React.CSSProperties}>{t(k).charAt(0)}</i>
                  <b>{t(k)}</b>
                </li>
              ))}
            </ul>
            <p className="p-cabeza">
              <b>{t("maria")}</b>
              <span>{t("aiReplies")}</span>
            </p>
            <div className="p-chat">
              <p>{t("chat1")}</p>
              <p className="yo">{t("chat2")}</p>
              <p>{t("chat3")}</p>
              <p className="yo">{t("chat4")}</p>
            </div>
          </div>
          <i className="hoja" />
          <i className="hoja h2" />
          <i className="hoja h3" />
          <i className="mariposa" />
        </div>
        <Capa src="frente" className="frente" />
        <div className="escena-panel">{children}</div>
        <button type="button" className="pausa" onClick={() => setQuieta((q) => !q)}>
          {quieta ? t("resume") : t("pause")}
        </button>
      </main>
    </div>
  );
}
