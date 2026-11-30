import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Button from "../common/Button";
import SectionHeading from "../common/SectionHeading";
import { useScrollAnimation } from "../../hooks/useScrollAnimation";
import { useReducedMotion } from "../../hooks/useReducedMotion";

const HERO_SLIDES = [
  {
    id: "showroom-spotlights",
    image: "/images/hero-slides/showroom-spotlights-hero.jpg",
    alt: "Star Marketing showroom ceiling displaying black, white, and copper architectural COB spotlights",
    title: "ARCHITECTURAL SPOTLIGHTS.",
    description:
      "Surface cylinders and recessed architectural downlights showcased to elevate ceiling clarity and warm spatial depth.",
    ctaLabel: "Explore Lighting",
    ctaTo: "/collections/decorative-lighting",
    objectPosition: "50% 28%",
    vignetteMode: "framed"
  },
  {
    id: "modular-switches",
    image: "/images/hero-slides/modular-switches-hero.jpg",
    alt: "Glass-plate Goldmedal modular switches in silver, teal, plum, and emerald against a dark obsidian backdrop",
    title: "TACTILE PRECISION.",
    description:
      "Glass-plate modular switches and architectural controls engineered to belong seamlessly in modern interiors.",
    ctaLabel: "Explore Collections",
    ctaTo: "/collections",
    objectPosition: "center center",
    vignetteMode: "framed"
  },
  {
    id: "kitchen-appliances",
    image: "/images/hero-slides/kitchen-appliances-hero.jpg",
    alt: "Multi-attachment brushed steel food processor and mixer grinder set in moody obsidian studio light",
    title: "CULINARY PERFORMANCE.",
    description:
      "Precision kitchen processors, juicers, and mixer grinders selected for quiet power and everyday utility.",
    ctaLabel: "Home Appliances",
    ctaTo: "/collections/home-appliances",
    objectPosition: "center center",
    vignetteMode: "framed"
  },
  {
    id: "ceiling-fans",
    image: "/images/hero-slides/star-marketing-hero-fan.jpg",
    alt: "Sculptural luxury ceiling fan suspended in obsidian studio light",
    title: "ELEVATE THE EVERYDAY.",
    description:
      "Thoughtfully selected electrical appliances that bring comfort, function and refined design into everyday spaces.",
    ctaLabel: "Explore Collections",
    ctaTo: "/collections"
  },
  {
    id: "led-collection",
    image: "/images/hero-slides/led-collection-hero.jpg",
    alt: "Studio showcase of architectural LED spotlights, downlights, panels, strips, and floodlights framed in deep obsidian shadows",
    title: "PRECISION LED SYSTEMS.",
    description:
      "Commercial and residential COB fixtures, linear panels, strip lights, and outdoor luminaires engineered for lasting brilliance.",
    ctaLabel: "View Products",
    ctaTo: "/products"
  },
  {
    id: "tube-lights",
    image: "/images/tube-lights/tube-light-main.jpg",
    alt: "Architectural linear LED tube luminaire in obsidian and brushed champagne",
    title: "LIGHT. SHAPED WITH PURPOSE.",
    description:
      "Architectural linear tube lighting designed for clean ceiling lines, clarity, and calm everyday illumination.",
    ctaLabel: "Explore Tube Lights",
    ctaTo: "/collections/tube-lights"
  },
  {
    id: "decorative-lighting",
    image: "/images/decorative-lighting/decorative-lighting-main.jpg",
    alt: "Suspended halo ring chandelier glowing against obsidian backdrop",
    title: "SCULPTED RADIANCE.",
    description:
      "Statement chandeliers and decorative luminaires composed to anchor dining rooms, foyers, and lounges.",
    ctaLabel: "Decorative Lighting",
    ctaTo: "/collections/decorative-lighting"
  },
  {
    id: "home-appliances",
    image: "/images/home-appliances/home-appliance-main.jpg",
    alt: "Minimalist brushed gunmetal household climate appliance",
    title: "EVERYDAY COMFORT. REFINED.",
    description:
      "Selected household climate and air-care appliances pairing restrained form with quiet daily performance.",
    ctaLabel: "Home Appliances",
    ctaTo: "/collections/home-appliances"
  },
  {
    id: "architectural-showroom",
    image: "/images/brand/showroom-architectural.jpg",
    alt: "Star Marketing luxury architectural electricals exhibition",
    title: "CURATED FOR LIVING.",
    description:
      "A cohesive portfolio of ceiling fans, linear lighting, decorative fixtures, and residential essentials.",
    ctaLabel: "View All Collections",
    ctaTo: "/collections"
  },
  {
    id: "quiet-architecture",
    image: "/images/brand/philosophy-interior.jpg",
    alt: "Dark obsidian architectural interior with recessed linear lighting",
    title: "DESIGNED FOR SPACE.",
    description:
      "Every detail—from airflow to ambient glow—chosen to belong naturally inside contemporary interiors.",
    ctaLabel: "Our Approach",
    ctaTo: "/about"
  }
];

export default function HeroSection() {
  const heroRef = useRef(null);
  const slideRefs = useRef([]);
  const titleRef = useRef(null);
  const descRef = useRef(null);
  const ctaRef = useRef(null);
  const slideTlRef = useRef(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [direction, setDirection] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const reducedMotion = useReducedMotion();

  const currentSlide = HERO_SLIDES[activeIndex];

  const transitionTo = useCallback(
    (targetIdx, dirOverride) => {
      const normalized = (targetIdx + HERO_SLIDES.length) % HERO_SLIDES.length;
      if (normalized === activeIndex) return;
      const computedDir = dirOverride ?? (normalized > activeIndex ? 1 : -1);
      setDirection(computedDir);
      setPrevIndex(activeIndex);
      setActiveIndex(normalized);
    },
    [activeIndex]
  );

  const handleNext = useCallback(() => {
    transitionTo(activeIndex + 1, 1);
  }, [activeIndex, transitionTo]);

  const handlePrev = useCallback(() => {
    transitionTo(activeIndex - 1, -1);
  }, [activeIndex, transitionTo]);

  // Peaceful initial entrance + subtle scroll parallax
  useScrollAnimation(heroRef, (gsapInstance) => {
    const firstSlide = slideRefs.current[0];
    const tl = gsapInstance.timeline({ defaults: { ease: "power2.out" } });
    if (firstSlide) {
      tl.fromTo(firstSlide, { scale: 1.05, opacity: 0 }, { scale: 1.0, opacity: 1, duration: 1.8 });
    }
    tl.from(titleRef.current, { y: 22, opacity: 0, duration: 1.25 }, "-=1.1")
      .from(descRef.current, { y: 16, opacity: 0, duration: 1.1 }, "-=0.85")
      .from(ctaRef.current, { y: 12, opacity: 0, duration: 1.0 }, "-=0.75");

    if (window.innerWidth >= 768) {
      gsapInstance.to(".hero-slide-img", {
        yPercent: 4,
        ease: "none",
        scrollTrigger: {
          trigger: heroRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1
        }
      });
    }
  });

  // Slow, peaceful, non-blocking slide & text choreography
  useEffect(() => {
    if (prevIndex === null) return;

    const incoming = slideRefs.current[activeIndex];
    const outgoing = slideRefs.current[prevIndex];

    // Kill any in-progress slide tween immediately so clicks are always instant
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
    gsap.killTweensOf([titleRef.current, descRef.current, ctaRef.current]);

    if (reducedMotion) {
      if (outgoing) gsap.set(outgoing, { opacity: 0, zIndex: 0 });
      if (incoming) gsap.set(incoming, { opacity: 1, zIndex: 1 });
      return;
    }

    const tl = gsap.timeline();
    slideTlRef.current = tl;

    if (outgoing) {
      gsap.set(outgoing, { zIndex: 1 });
      tl.to(
        outgoing,
        {
          xPercent: -2.5 * direction,
          scale: 1.03,
          opacity: 0,
          duration: 1.5,
          ease: "power2.inOut",
          onComplete: () => gsap.set(outgoing, { zIndex: 0, xPercent: 0, scale: 1 })
        },
        0
      );
    }

    if (incoming) {
      gsap.set(incoming, { zIndex: 2 });
      tl.fromTo(
        incoming,
        { xPercent: 3.5 * direction, scale: 1.06, opacity: 0 },
        { xPercent: 0, scale: 1.015, opacity: 1, duration: 1.65, ease: "power2.out" },
        0
      );
      // Separate ambient drift that never blocks button clicks
      gsap.to(incoming, {
        scale: 1.0,
        duration: 6.5,
        delay: 1.65,
        ease: "sine.out",
        overwrite: "auto"
      });
    }

    if (titleRef.current && descRef.current && ctaRef.current) {
      tl.fromTo(
        titleRef.current,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.25, ease: "power2.out" },
        0.25
      )
        .fromTo(
          descRef.current,
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.15, ease: "power2.out" },
          0.45
        )
        .fromTo(
          ctaRef.current,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.05, ease: "power2.out" },
          0.62
        );
    }
  }, [activeIndex, prevIndex, direction, reducedMotion]);

  // Peaceful auto-advance every 7.5s
  useEffect(() => {
    if (reducedMotion || isPaused) return undefined;
    const timer = window.setInterval(() => {
      transitionTo(activeIndex + 1, 1);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [activeIndex, isPaused, reducedMotion, transitionTo]);

  return (
    <>
      <section
        ref={heroRef}
        className="hero-chapter section--dark"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        <div className="hero-chapter__media">
          {HERO_SLIDES.map((slide, idx) => (
            <img
              key={slide.id}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              src={slide.image}
              alt={slide.alt}
              className={`hero-slide-img ${idx === activeIndex ? "is-current" : ""}`}
              style={{
                opacity: idx === activeIndex && prevIndex === null ? 1 : undefined,
                zIndex: idx === activeIndex && prevIndex === null ? 1 : 0,
                objectPosition: slide.objectPosition || "center center"
              }}
              loading={idx === 0 ? "eager" : "lazy"}
            />
          ))}
          <div
            className={`hero-chapter__vignette ${
              currentSlide.vignetteMode === "framed" ? "hero-chapter__vignette--framed" : ""
            }`}
          />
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
            <div ref={ctaRef} className="hero-cta">
              <Button to={currentSlide.ctaTo} arrow={null}>
                {currentSlide.ctaLabel}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Synchronized Warm Ivory Carousel Dot Strip */}
      <div className="hero-dots-bar" role="tablist" aria-label="Hero slide pagination">
        {HERO_SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Show slide ${idx + 1}: ${slide.title}`}
              className={`hero-dot ${isActive ? "is-active" : ""}`}
              onClick={() => transitionTo(idx)}
            />
          );
        })}
      </div>
    </>
  );
}
