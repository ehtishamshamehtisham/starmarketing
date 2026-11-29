import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "./useReducedMotion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Registers GSAP ScrollTrigger animations scoped cleanly via gsap.context()
 * and tears down on unmount / route change.
 */
export function useScrollAnimation(scopeRef, setupFn, deps = []) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || !scopeRef?.current) return undefined;

    const ctx = gsap.context(() => {
      setupFn(gsap, ScrollTrigger);
    }, scopeRef);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reducedMotion, ...deps]);
}

