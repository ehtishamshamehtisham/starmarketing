import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import SectionHeading from "../common/SectionHeading";
import { useScrollAnimation } from "../../hooks/useScrollAnimation";
import { useReducedMotion } from "../../hooks/useReducedMotion";
import { useSiteContent } from "../../context/SiteContentContext";
import { DEFAULT_HERO_SLIDES } from "../../data/defaultHeroSlides";

export default function HeroSection() {
  const { content } = useSiteContent();
  const rawSlides = content.heroSlides?.length ? content.heroSlides : DEFAULT_HERO_SLIDES;

  const heroRef = useRef(null);
  const slideRefs = useRef([]);
  const videoRefs = useRef([]);
  const titleRef = useRef(null);
  const descRef = useRef(null);
  const slideTlRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 767px)").matches : false
  );
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobileViewport(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const heroSlides = rawSlides.filter((slide) => {
    if (!Array.isArray(slide.platforms) || slide.platforms.length === 0) return true;
    return isMobileViewport
      ? slide.platforms.includes("mobile")
      : slide.platforms.includes("desktop");
  });

  const safeIndex = activeIndex < heroSlides.length ? activeIndex : 0;
  const currentSlide = heroSlides[safeIndex] || heroSlides[0];

  const transitionTo = useCallback(
    (targetIdx, dirOverride) => {
      const normalized = (targetIdx + heroSlides.length) % heroSlides.length;
      if (normalized === safeIndex) return;
      const computedDir = dirOverride ?? (normalized > safeIndex ? 1 : -1);
      setDirection(computedDir);
      setPrevIndex(safeIndex);
      setActiveIndex(normalized);
    },
    [safeIndex, heroSlides.length]
  );

  const handleNext = useCallback(() => {
    transitionTo(safeIndex + 1, 1);
  }, [safeIndex, transitionTo]);

  const handlePrev = useCallback(() => {
    transitionTo(safeIndex - 1, -1);
  }, [safeIndex, transitionTo]);

  // Peaceful initial entrance + subtle scroll parallax on media wrapper (never conflicts with slide img tweens)
  useScrollAnimation(heroRef, (gsapInstance) => {
    const firstSlide = slideRefs.current[0];
    const tl = gsapInstance.timeline({ defaults: { ease: "power3.out" } });
    if (firstSlide) {
      gsapInstance.set(firstSlide, { opacity: 1, zIndex: 1 });
      tl.fromTo(firstSlide, { scale: 1.03 }, { scale: 1.0, duration: 1.0 });
    }
    if (titleRef.current && descRef.current) {
      tl.from(titleRef.current, { y: 18, opacity: 0, duration: 0.85 }, "-=0.75")
        .from(descRef.current, { y: 14, opacity: 0, duration: 0.75 }, "-=0.6");
    }

    if (window.innerWidth >= 768) {
      gsapInstance.fromTo(
        ".hero-chapter__media",
        { yPercent: 0 },
        {
          yPercent: 4,
          ease: "none",
          scrollTrigger: {
            trigger: heroRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1
          }
        }
      );
    }
  });

  // Seamless crossfade + subtle glide without dark dip or React zIndex conflicts
  useEffect(() => {
    if (prevIndex === null) return;

    const incoming = slideRefs.current[activeIndex];
    const outgoing = slideRefs.current[prevIndex];

    if (slideTlRef.current) {
      slideTlRef.current.kill();
    }
    slideRefs.current.forEach((el, i) => {
      if (!el) return;
      gsap.killTweensOf(el);
      if (i !== activeIndex && i !== prevIndex) {
        gsap.set(el, { opacity: 0, zIndex: 0, xPercent: 0, scale: 1 });
      }
    });
    gsap.killTweensOf([titleRef.current, descRef.current]);

    if (reducedMotion) {
      if (outgoing) gsap.set(outgoing, { opacity: 0, zIndex: 0, xPercent: 0, scale: 1 });
      if (incoming) gsap.set(incoming, { opacity: 1, zIndex: 1, xPercent: 0, scale: 1 });
      return;
    }

    const tl = gsap.timeline();
    slideTlRef.current = tl;

    if (outgoing) {
      // Keep outgoing opaque underneath while incoming glides over it — prevents dark background bleed-through
      gsap.set(outgoing, { zIndex: 1, opacity: 1 });
      tl.to(
        outgoing,
        {
          xPercent: -2.5 * direction,
          scale: 1.02,
          duration: 0.85,
          ease: "power3.out",
          onComplete: () => gsap.set(outgoing, { zIndex: 0, opacity: 0, xPercent: 0, scale: 1 })
        },
        0
      );
    }

    if (incoming) {
      gsap.set(incoming, { zIndex: 2 });
      tl.fromTo(
        incoming,
        { xPercent: 4 * direction, scale: 1.035, opacity: 0 },
        { xPercent: 0, scale: 1, opacity: 1, duration: 0.85, ease: "power3.out" },
        0
      );
    }

    if (titleRef.current && descRef.current) {
      tl.fromTo(
        titleRef.current,
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, ease: "power3.out" },
        0.08
      ).fromTo(
        descRef.current,
        { y: 12, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power3.out" },
        0.16
      );
    }
  }, [activeIndex, prevIndex, direction, reducedMotion]);

  const currentHasVideo = Boolean(
    !reducedMotion &&
      (isMobileViewport && currentSlide.mobileVideo
        ? currentSlide.mobileVideo
        : currentSlide.video || currentSlide.mobileVideo)
  );

  // Sync video playback: restart active video from 0 and pause inactive videos
  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === safeIndex && !reducedMotion) {
        vid.currentTime = 0;
        const p = vid.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      } else {
        vid.pause();
      }
    });
  }, [safeIndex, isMobileViewport, reducedMotion]);

  // Peaceful auto-advance every 7.5s for image slides (video slides advance cleanly onEnded)
  useEffect(() => {
    if (reducedMotion || isPaused || currentHasVideo) return undefined;
    const timer = window.setInterval(() => {
      transitionTo(safeIndex + 1, 1);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [safeIndex, isPaused, reducedMotion, currentHasVideo, transitionTo]);

  return (
    <>
      <section
        ref={heroRef}
        className="hero-chapter section--dark"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="hero-chapter__media">
          {heroSlides.map((slide, idx) => {
            const slideClasses = `hero-slide-img ${idx === safeIndex ? "is-current" : ""} ${
              slide.mobileFit === "contain" ? "hero-slide-img--contain-mobile" : ""
            } ${slide.mobileTopInset ? "hero-slide-img--top-inset-mobile" : ""}`.trim();
            const videoSrc =
              isMobileViewport && slide.mobileVideo
                ? slide.mobileVideo
                : slide.video || slide.mobileVideo;

            if (videoSrc && !reducedMotion && idx === safeIndex) {
              return (
                <div
                  key={slide.id}
                  ref={(el) => {
                    slideRefs.current[idx] = el;
                  }}
                  className={`${slideClasses} hero-slide-video-wrap`}
                >
                  <video
                    key={videoSrc}
                    ref={(el) => {
                      videoRefs.current[idx] = el;
                    }}
                    src={videoSrc}
                    poster={isMobileViewport && slide.mobileImage ? slide.mobileImage : slide.image}
                    className="hero-slide-video__el"
                    style={{
                      "--hero-desktop-pos": slide.objectPosition || "center center",
                      "--hero-mobile-pos": slide.mobileObjectPosition || slide.objectPosition || "center center"
                    }}
                    autoPlay
                    muted
                    playsInline
                    preload="metadata"
                    onEnded={() => {
                      if (idx === safeIndex) handleNext();
                    }}
                    aria-label={slide.alt || slide.title}
                  >
                    <track kind="captions" />
                  </video>
                </div>
              );
            }

            return (
              <picture key={slide.id} className="hero-slide-picture">
                {slide.mobileImage ? (
                  <source media="(max-width: 767px)" srcSet={slide.mobileImage} />
                ) : null}
                <img
                  ref={(el) => {
                    slideRefs.current[idx] = el;
                  }}
                  src={slide.image}
                  alt={slide.alt || slide.title}
                  className={slideClasses}
                  style={{
                    "--hero-desktop-pos": slide.objectPosition || "center center",
                    "--hero-mobile-pos": slide.mobileObjectPosition || slide.objectPosition || "center center"
                  }}
                  width={isMobileViewport ? 800 : 1600}
                  height={isMobileViewport ? 1200 : 900}
                  loading={idx === 0 ? "eager" : "lazy"}
                  fetchpriority={idx === 0 ? "high" : "auto"}
                  decoding="async"
                />
              </picture>
            );
          })}
          {currentSlide.vignetteMode !== "none" && (currentSlide.title || currentSlide.description) ? (
            <div
              className={`hero-chapter__vignette ${currentSlide.vignetteMode === "framed" ? "hero-chapter__vignette--framed" : ""
                }`}
            />
          ) : null}
        </div>

        {/* Crisp SVG Circular Carousel Arrows */}
        <button
          type="button"
          className="hero-arrow hero-arrow--prev"
          onClick={handlePrev}
          aria-label="Previous showcase slide"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5" />
            <path d="M11 6l-6 6 6 6" />
          </svg>
        </button>

        <button
          type="button"
          className="hero-arrow hero-arrow--next"
          onClick={handleNext}
          aria-label="Next showcase slide"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="M13 6l6 6-6 6" />
          </svg>
        </button>

        {currentSlide.title || currentSlide.description ? (
          <div className="ds-container hero-chapter__content">
            <div className="hero-chapter__copy">
              <div ref={titleRef}>
                <SectionHeading as="h1" variant="hero" className="hero-title">
                  {currentSlide.title}
                </SectionHeading>
              </div>
              <p ref={descRef} className="type-body type-body--primary hero-subline">
                {currentSlide.description}
              </p>
            </div>
          </div>
        ) : null}
      </section>

      {/* Synchronized Warm Ivory Carousel Dot Strip */}
      <div className="hero-dots-bar" role="tablist" aria-label="Hero slide pagination">
        {heroSlides.map((slide, idx) => {
          const isActive = idx === safeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Show slide ${idx + 1}: ${slide.label || slide.title || slide.alt}`}
              className={`hero-dot ${isActive ? "is-active" : ""}`}
              onClick={() => transitionTo(idx)}
            />
          );
        })}
      </div>
    </>
  );
}
