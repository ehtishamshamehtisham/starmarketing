import { useRef } from "react";
import { useScrollAnimation } from "../../hooks/useScrollAnimation";

export default function RevealImage({ src, alt, ratio = "4x5", className = "", eager = false }) {
  const wrapRef = useRef(null);
  const imgRef = useRef(null);

  useScrollAnimation(wrapRef, (gsap) => {
    gsap.fromTo(
      imgRef.current,
      { scale: 1.05, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 0.95,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: wrapRef.current,
          start: "top 85%",
          once: true
        }
      }
    );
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

