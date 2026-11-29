import { useRef } from "react";
import { useScrollAnimation } from "../../hooks/useScrollAnimation";

export default function RevealImage({ src, alt, ratio = "4x5", className = "", eager = false }) {
  const wrapRef = useRef(null);
  const imgRef = useRef(null);

  useScrollAnimation(wrapRef, (gsap) => {
    gsap.from(imgRef.current, {
      scale: 0.88,
      opacity: 0,
      duration: 1.2,
      ease: "power2.out",
      scrollTrigger: {
        trigger: wrapRef.current,
        start: "top 80%",
        once: true
      }
    });
  });

  return (
    <div ref={wrapRef} className={`ratio-${ratio} editorial-hover ${className}`}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        className="cover-img"
        loading={eager ? "eager" : "lazy"}
      />
    </div>
  );
}

