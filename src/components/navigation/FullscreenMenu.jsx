import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import SocialLinks from "../common/SocialLinks";
import BrandLogoItem from "../brands/BrandLogoItem";
import { useSiteContent } from "../../context/SiteContentContext";
import { useUserEngagement } from "../../context/UserEngagementContext";
import { buildCategoryMenuGroups } from "../../data/categoryMenu";

const GET_IN_TOUCH_LINKS = [
  { label: "About Us", to: "/about" },
  { label: "Contact Us", to: "/contact" },
  { label: "Gallery", to: "/gallery" },
  { label: "FAQ", to: "/faq" }
];

const menuEntries = [
  { index: "01", label: "Home", to: "/", preview: "/images/hero/star-marketing-hero-fan.webp" },
  { index: "02", label: "Shop By Category", type: "categories", preview: "/images/ceiling-fans/ceiling-fan-main.webp" },
  { index: "03", label: "Brands", type: "brands", preview: "/images/brand/showroom-architectural.webp" },
  { index: "04", label: "Get In Touch", type: "touch", preview: "/images/brand/philosophy-interior.webp" },
  { index: "05", label: "Best Sellers", to: "/products?best=1", preview: "/images/products/bldc-ceiling-fan.webp" },
  { index: "06", label: "Products", to: "/products", preview: "/images/ceiling-fans/ceiling-fan-main.webp" },
  { index: "07", label: "Project Builder", to: "/project", preview: "/images/products/bldc-ceiling-fan.webp" },
  { index: "08", label: "Login / Sign Up", to: "/login", preview: "/images/hero/star-marketing-hero-fan.webp" }
];

export default function FullscreenMenu({ isOpen, onClose }) {
  const overlayRef = useRef(null);
  const closeBtnRef = useRef(null);
  const [activePreview, setActivePreview] = useState(menuEntries[0].preview);
  const [openSection, setOpenSection] = useState(null);
  const [openCatId, setOpenCatId] = useState(null);
  const { content } = useSiteContent();
  const { user } = useUserEngagement();
  const categoryGroups = buildCategoryMenuGroups(content.products || []);
  const brandsList = content.brands || [];

  const handleNavigate = () => {
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
    if (window.__lenis) {
      window.__lenis.start();
      window.__lenis.scrollTo(0, { immediate: true, force: true });
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    setOpenSection(null);
    setOpenCatId(null);
    onClose();
  };

  const toggleSection = (section) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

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
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.55, stagger: 0.04, ease: "power3.out" }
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
      data-lenis-prevent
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

      <div className="fullscreen-menu__grid" data-lenis-prevent>
        <ul className="fullscreen-menu__list">
          {menuEntries.map((item) => {
            const isSectionExpanded = item.type && openSection === item.type;
            return (
              <li key={item.index + item.label} className="fullscreen-menu__item">
                {item.type ? (
                  <>
                    <button
                      type="button"
                      className={`fullscreen-menu__link fullscreen-menu__cat-btn ${isSectionExpanded ? "is-expanded" : ""}`}
                      aria-expanded={isSectionExpanded}
                      onMouseEnter={() => setActivePreview(item.preview)}
                      onFocus={() => setActivePreview(item.preview)}
                      onClick={() => toggleSection(item.type)}
                    >
                      <span className="fullscreen-menu__link-main">
                        <span className="fullscreen-menu__index">{item.index}</span>
                        <span>{item.label}</span>
                      </span>
                      <span className="fullscreen-menu__plus" aria-hidden="true">
                        {isSectionExpanded ? "−" : "+"}
                      </span>
                    </button>

                    {isSectionExpanded && item.type === "categories" ? (
                      <div className="mobile-cat-accordion">
                        <div className="mobile-cat-accordion__panel">
                          {categoryGroups.map((group) => {
                            const isGroupOpen = openCatId === group.id;
                            return (
                              <div key={group.id} className="mobile-cat-group">
                                <button
                                  type="button"
                                  className={`mobile-cat-group__trigger ${isGroupOpen ? "is-open" : ""}`}
                                  aria-expanded={isGroupOpen}
                                  onClick={() => setOpenCatId((prev) => (prev === group.id ? null : group.id))}
                                >
                                  <span>{group.title}</span>
                                  <span aria-hidden="true">{isGroupOpen ? "−" : "+"}</span>
                                </button>
                                {isGroupOpen ? (
                                  <ul className="mobile-cat-group__list">
                                    {group.items.map((prod) => (
                                      <li key={prod.id}>
                                        <Link
                                          to={prod.to}
                                          className="mobile-cat-group__link"
                                          onClick={handleNavigate}
                                        >
                                          {prod.name}
                                        </Link>
                                      </li>
                                    ))}
                                    <li>
                                      <Link
                                        to={group.to}
                                        className="mobile-cat-group__viewall"
                                        onClick={handleNavigate}
                                      >
                                        View All {group.title} ↗
                                      </Link>
                                    </li>
                                  </ul>
                                ) : null}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : null}

                    {isSectionExpanded && item.type === "brands" ? (
                      <div className="mobile-cat-accordion">
                        <div className="mobile-brands-grid">
                          {brandsList.map((brand) => (
                            <Link
                              key={brand.id}
                              to={`/brands/${brand.slug}`}
                              className="mobile-brand-chip"
                              aria-label={`View ${brand.name} products`}
                              onClick={handleNavigate}
                            >
                              {brand.logo ? (
                                <img
                                  src={brand.logo}
                                  alt={brand.name}
                                  className={[
                                    "mobile-brand-chip__logo",
                                    brand.blendMultiply ? "brand-showcase-item__logo--multiply" : "",
                                    brand.outlineContrast ? "brand-showcase-item__logo--contrast" : "",
                                    brand.invertForLight ? "brand-showcase-item__logo--invert" : ""
                                  ]
                                    .filter(Boolean)
                                    .join(" ")}
                                  loading="lazy"
                                />
                              ) : (
                                <span className="mobile-brand-chip__fallback">{brand.name}</span>
                              )}
                            </Link>
                          ))}
                        </div>
                        <Link
                          to="/brands"
                          className="mobile-cat-group__viewall"
                          style={{ marginTop: "6px" }}
                          onClick={handleNavigate}
                        >
                          View All Brands ↗
                        </Link>
                      </div>
                    ) : null}

                    {isSectionExpanded && item.type === "touch" ? (
                      <div className="mobile-cat-accordion">
                        <ul className="mobile-cat-group__list" style={{ paddingLeft: "4px" }}>
                          {GET_IN_TOUCH_LINKS.map((link) => (
                            <li key={link.to}>
                              <Link
                                to={link.to}
                                className="mobile-cat-group__link"
                                onClick={handleNavigate}
                              >
                                {link.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : null}
                  </>
                ) : (
                  <Link
                    to={item.to === "/login" && user ? "/account" : item.to}
                    className="fullscreen-menu__link"
                    onMouseEnter={() => setActivePreview(item.preview)}
                    onFocus={() => setActivePreview(item.preview)}
                    onClick={handleNavigate}
                  >
                    <span className="fullscreen-menu__index">{item.index}</span>
                    <span>{item.to === "/login" && user ? "My Account" : item.label}</span>
                  </Link>
                )}
              </li>
            );
          })}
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

