import { useRef } from "react";
import { useScrollAnimation } from "../../hooks/useScrollAnimation";

export default function ParallaxImage({ src, alt, ratio = "16x9", className = "" }) {
  const wrapRef = useRef(null);
  const imgRef = useRef(null);

  useScrollAnimation(wrapRef, (gsap) => {
    if (window.innerWidth < 768) return;
    gsap.fromTo(
      imgRef.current,
      { yPercent: 4, scale: 1.06 },
      {
        yPercent: -6,
        ease: "none",
        scrollTrigger: {
          trigger: wrapRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: 1
        }
      }
    );
  });

  return (
    <div ref={wrapRef} className={`ratio-${ratio} ${className}`}>
      <img ref={imgRef} src={src} alt={alt} className="cover-img" loading="lazy" />
    </div>
  );
}

