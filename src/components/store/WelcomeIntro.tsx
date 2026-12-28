"use client";

import { useEffect, useRef } from "react";
import { animate } from "framer-motion/dom/mini";
import { Emblem } from "@/components/brand/Emblem";
import styles from "./WelcomeIntro.module.css";

const duration = 2700;

// Executado durante a leitura do HTML, antes da hidratação. O limite também
// libera a loja se o JavaScript da animação demorar ou falhar.
const startIntro = `(() => {
  const dialog = document.getElementById("solare-welcome");
  const key = "solare:welcome";
  try {
    if (!dialog?.showModal || !/^\\/(?:catalogo\\/?|produto\\/[^/]+\\/?)?$/.test(location.pathname)
      || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches
      || sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    dialog.dataset.start = String(performance.now());
    dialog.showModal();
    setTimeout(() => dialog.close(), ${duration});
  } catch { dialog?.close?.(); }
})();`;

export function WelcomeIntro() {
  const intro = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = intro.current;
    if (!dialog?.open) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const close = () => dialog.close();
    if (preference.matches) return close();

    const elapsed = (performance.now() - Number(dialog.dataset.start)) / 1000;
    const ease = [0.22, 1, 0.36, 1] as const;
    const reveal = (selector: string, at: number, from: string) =>
      animate(dialog.querySelector(selector)!, {
        opacity: [0, 1], transform: [from, "translateY(0px) scale(1)"],
      }, { duration: 0.58, delay: at - elapsed, ease: [...ease] });

    const animations = [
      reveal("[data-logo]", 0.08, "translateY(8px) scale(0.94)"),
      reveal("[data-title]", 0.49, "translateY(14px) scale(1)"),
      reveal("[data-tagline]", 0.94, "translateY(10px) scale(1)"),
      animate(dialog.querySelector("svg")!, {
        transform: ["translate3d(-5%, 8%, 0)", "translate3d(4%, 0%, 0)"],
        opacity: [0, 1],
      }, { duration: 2.5, delay: -elapsed, ease: "easeOut" }),
      animate(dialog, { opacity: [1, 0] }, {
        duration: 0.56, delay: 1.99 - elapsed, ease: "easeInOut",
      }),
    ];
    const cleanup = () => {
      preference.removeEventListener("change", close);
      window.removeEventListener("pagehide", close);
      dialog.removeEventListener("close", cleanup);
      animations.forEach((animation) => animation.cancel());
    };
    dialog.addEventListener("close", cleanup);
    preference.addEventListener("change", close);
    window.addEventListener("pagehide", close);
    return cleanup;
  }, []);

  return (
    <>
      <dialog ref={intro} id="solare-welcome" className={styles.intro}
        aria-labelledby="welcome-title" aria-describedby="welcome-tagline" suppressHydrationWarning>
        <svg aria-hidden="true" viewBox="0 0 1200 200" preserveAspectRatio="none" className={styles.tide}>
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M0 ${95 + i * 10} C350 ${-100 + i * 36} 670 ${270 - i * 26} 1200 ${35 + i * 17}`}
              strokeOpacity={0.34 - i * 0.055} vectorEffect="non-scaling-stroke" />
          ))}
        </svg>
        <div className={styles.content}>
          <div data-logo aria-hidden="true" className={styles.logo}>
            <Emblem size={112} />
            Solare
            <span>Beach Fashion</span>
          </div>
          <p data-title tabIndex={-1} id="welcome-title">Bem-vinda à <em>Solare</em></p>
          <p data-tagline id="welcome-tagline">Seu verão começa aqui.</p>
        </div>
        <form method="dialog"><button className={styles.skip}>Pular <span aria-hidden>→</span></button></form>
      </dialog>
      <script dangerouslySetInnerHTML={{ __html: startIntro }} />
    </>
  );
}
