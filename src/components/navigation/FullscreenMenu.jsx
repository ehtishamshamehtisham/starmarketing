import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import SocialLinks from "../common/SocialLinks";

const menuEntries = [
  { index: "01", label: "Home", to: "/", preview: "/images/hero/star-marketing-hero-fan.jpg" },
  { index: "02", label: "Our Brands", to: "/brands", preview: "/images/brand/showroom-architectural.jpg" },
  { index: "03", label: "Products", to: "/products", preview: "/images/ceiling-fans/ceiling-fan-main.jpg" },
  { index: "04", label: "About", to: "/about", preview: "/images/brand/philosophy-interior.jpg" },
  { index: "05", label: "Gallery", to: "/gallery", preview: "/images/brand/showroom-architectural.jpg" },
  { index: "06", label: "Contact", to: "/contact", preview: "/images/brand/craft-detail.jpg" }
];

export default function FullscreenMenu({ isOpen, onClose }) {
  const overlayRef = useRef(null);
  const closeBtnRef = useRef(null);
  const [activePreview, setActivePreview] = useState(menuEntries[0].preview);

  useEffect(() => {
    const el = overlayRef.current;
    if (!el) return;

    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
      window.__lenis?.stop();
      gsap.set(el, { visibility: "visible" });
      gsap.to(el, { opacity: 1, duration: 0.45, ease: "power2.out" });
      gsap.fromTo(
        el.querySelectorAll(".fullscreen-menu__link"),
        { y: 28, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.65, stagger: 0.045, ease: "power3.out" }
      );
      closeBtnRef.current?.focus();
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      window.__lenis?.start();
      gsap.to(el, {
        opacity: 0,
        duration: 0.35,
        ease: "power2.in",
        onComplete: () => gsap.set(el, { visibility: "hidden" })
      });
    }

    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  return (
    <div
      id="fullscreen-menu"
      ref={overlayRef}
      className={`fullscreen-menu ${isOpen ? "is-open" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label="Site Navigation"
      aria-hidden={!isOpen}
    >
      <div className="fullscreen-menu__top">
        <span className="wordmark">
          <img
            src="/images/brand/star-marketing-mark.jpg"
            alt=""
            className="wordmark__mark"
            width="38"
            height="38"
            aria-hidden="true"
          />
          <span className="wordmark__text">STAR MARKETING</span>
        </span>
        <button ref={closeBtnRef} type="button" className="menu-trigger" onClick={onClose}>
          <span>Close</span>
          <span aria-hidden="true">&times;</span>
        </button>
      </div>

      <div className="fullscreen-menu__grid">
        <ul className="fullscreen-menu__list">
          {menuEntries.map((item) => (
            <li key={item.to} className="fullscreen-menu__item">
              <Link
                to={item.to}
                className="fullscreen-menu__link"
                onMouseEnter={() => setActivePreview(item.preview)}
                onFocus={() => setActivePreview(item.preview)}
                onClick={() => {
                  document.body.style.overflow = "";
                  document.documentElement.style.overflow = "";
                  if (window.__lenis) {
                    window.__lenis.start();
                    window.__lenis.scrollTo(0, { immediate: true, force: true });
                  }
                  window.scrollTo({ top: 0, left: 0, behavior: "auto" });
                  onClose();
                }}
              >
                <span className="fullscreen-menu__index">{item.index}</span>
                <span>{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="fullscreen-menu__preview" aria-hidden="true">
          <img src={activePreview} alt="" />
        </div>
      </div>

      <div className="fullscreen-menu__footer">
        <span>Lighting · Comfort · Living</span>
        <SocialLinks compact />
      </div>
    </div>
  );
}

