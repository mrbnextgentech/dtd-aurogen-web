"use client";

import { useEffect, useRef } from "react";

type Props = {
  bodyClass: string;
  stylesheets: string[];
  inlineStyles: string[];
  scripts: string[];
  pathKey: string;
};

function loadScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if ([...document.querySelectorAll("script[data-auregon-src]")].some((el) => el.getAttribute("data-auregon-src") === src)) {
      resolve();
      return;
    }
    const s = document.createElement("script");
    s.src = src;
    s.async = false;
    s.dataset.auregonSrc = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(s);
  });
}

export default function ThemeRuntime({
  bodyClass,
  stylesheets,
  inlineStyles,
  scripts,
  pathKey,
}: Props) {
  const ran = useRef(false);

  useEffect(() => {
    document.body.className = bodyClass || "";
    return () => {
      document.body.className = "";
    };
  }, [bodyClass]);

  useEffect(() => {
    const injected: HTMLElement[] = [];

    for (const href of stylesheets) {
      if (!href) continue;
      if ([...document.querySelectorAll("link[data-auregon-href]")].some((el) => el.getAttribute("data-auregon-href") === href)) {
        continue;
      }
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = href;
      link.dataset.auregonHref = href;
      document.head.appendChild(link);
      injected.push(link);
    }

    inlineStyles.forEach((css, i) => {
      const style = document.createElement("style");
      style.dataset.auregonInline = `${pathKey}-${i}`;
      style.textContent = css;
      document.head.appendChild(style);
      injected.push(style);
    });

    return () => {
      for (const el of injected) el.remove();
    };
  }, [stylesheets, inlineStyles, pathKey]);

  useEffect(() => {
    ran.current = false;
  }, [pathKey]);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;
    let cancelled = false;

    const dismissLoader = () => {
      document.querySelectorAll(".pxl-loader").forEach((el) => {
        el.classList.add("is-loaded");
      });
      document.querySelectorAll(".preloader-wrap").forEach((el) => {
        (el as HTMLElement).style.display = "none";
      });
    };

    // Don't block the page while dozens of WP scripts hydrate.
    dismissLoader();
    const early = window.setTimeout(dismissLoader, 100);

    (async () => {
      const demoOrigin = "https://auregon.bravisthemes.com";
      for (const src of scripts) {
        if (cancelled) return;
        if (!src) continue;
        if (/customize|admin-bar|heartbeat|wp-embed|google-analytics|gtag/i.test(src))
          continue;
        const candidates =
          src.startsWith("http")
            ? [src]
            : src.startsWith("/wp-includes/") ||
                src.startsWith("/wp-content/plugins/")
              ? [`${demoOrigin}${src}`, src]
              : [src];
        let loaded = false;
        for (const candidate of candidates) {
          try {
            await loadScript(candidate);
            loaded = true;
            break;
          } catch {
            /* try next */
          }
        }
        if (!loaded) {
          /* optional plugin script */
        }
      }

      const w = window as unknown as {
        jQuery?: ((cb: () => void) => void) & {
          (sel: Window): { trigger: (ev: string) => void };
          (sel: string): { addClass: (c: string) => void; fadeOut: (n: number) => void };
        };
        elementorFrontend?: { init: () => void };
      };

      dismissLoader();

      if (w.jQuery) {
        w.jQuery(() => {
          try {
            w.jQuery!(".pxl-loader").addClass("is-loaded");
            w.jQuery!(".preloader-wrap").fadeOut(300);
          } catch {
            /* ignore */
          }
          try {
            w.elementorFrontend?.init?.();
          } catch {
            /* ignore */
          }
          try {
            w.jQuery!(window).trigger("load");
          } catch {
            window.dispatchEvent(new Event("load"));
          }
          window.dispatchEvent(new Event("resize"));
        });
      } else {
        window.dispatchEvent(new Event("resize"));
      }

      // Hard fallback if theme JS never binds
      window.setTimeout(dismissLoader, 800);
    })();

    // Show page even if script chain hangs (proxy/network)
    const failsafe = window.setTimeout(() => {
      document.querySelectorAll(".pxl-loader").forEach((el) => {
        el.classList.add("is-loaded");
      });
    }, 4000);

    return () => {
      cancelled = true;
      window.clearTimeout(early);
      window.clearTimeout(failsafe);
    };
  }, [scripts, pathKey]);

  return null;
}
