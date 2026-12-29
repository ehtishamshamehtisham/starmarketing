import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useReducedMotion } from "../../hooks/useReducedMotion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Central Lenis + GSAP ScrollTrigger coordinator.
 * Runs Lenis on fine-pointer desktop devices while preserving native touch
 * momentum on mobile/tablets and bypassing modals, menus, and form controls.
 */
export default function SmoothScroll() {
  const { pathname } = useLocation();
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const isTouchPrimary = window.matchMedia?.("(pointer: coarse)").matches;
    if (reducedMotion || isTouchPrimary) {
      window.__lenis = null;
      return undefined;
    }

    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      prevent: (node) =>
        Boolean(
          node?.closest?.(
            '[role="dialog"], .fullscreen-menu, .mega-menu, .navbar-search-panel, .site-chatbot__panel, select, textarea'
          )
        )
    });

    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const update = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(update);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      window.__lenis = null;
    };
  }, [reducedMotion]);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    const resetToTop = () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      if (window.__lenis) {
        window.__lenis.start();
        window.__lenis.scrollTo(0, { immediate: true, force: true });
      }
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };

    resetToTop();
    const rafId = window.requestAnimationFrame(() => {
      resetToTop();
      ScrollTrigger.refresh();
    });

    return () => window.cancelAnimationFrame(rafId);
  }, [pathname]);

  return null;
}
