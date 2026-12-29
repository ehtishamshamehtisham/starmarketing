import { useRef } from "react";
import { useScrollAnimation } from "../../hooks/useScrollAnimation";

export default function RevealText({ children, delay = 0, className = "" }) {
  const ref = useRef(null);

  useScrollAnimation(ref, (gsap) => {
    gsap.fromTo(
      ref.current,
      { y: 28, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.8,
        delay,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 86%",
          once: true
        }
      }
    );
  });

  return (
    <div className={`reveal-mask ${className}`}>
      <div ref={ref}>{children}</div>
    </div>
  );
}

