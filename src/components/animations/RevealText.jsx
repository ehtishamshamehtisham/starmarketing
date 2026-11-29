import { useRef } from "react";
import { useScrollAnimation } from "../../hooks/useScrollAnimation";

export default function RevealText({ children, delay = 0, className = "" }) {
  const ref = useRef(null);

  useScrollAnimation(ref, (gsap) => {
    gsap.from(ref.current, {
      y: 42,
      opacity: 0,
      duration: 0.9,
      delay,
      ease: "power2.out",
      scrollTrigger: {
        trigger: ref.current,
        start: "top 82%",
        once: true
      }
    });
  });

  return (
    <div className={`reveal-mask ${className}`}>
      <div ref={ref}>{children}</div>
    </div>
  );
}

