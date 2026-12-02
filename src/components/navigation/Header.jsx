import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Button from "../common/Button";
import FullscreenMenu from "./FullscreenMenu";
import NavbarSearch from "./NavbarSearch";

const LIGHT_TOP_ROUTES = [
  "/brands",
  "/about",
  "/contact",
  "/admin",
  "/privacy-policy",
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const triggerRef = useRef(null);

  const startsOnLight = LIGHT_TOP_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
  const isIvoryBar = scrolled || startsOnLight;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  return (
    <>
      <header className={`site-header ${isIvoryBar ? "is-ivory" : "is-transparent"}`}>
        <div className="ds-container site-header__inner">
          <Link to="/" className="wordmark" aria-label="Star Marketing Home">
            <img
              src="/images/brand/star-marketing-mark.jpg"
              alt=""
              className="wordmark__mark"
              width="38"
              height="38"
              aria-hidden="true"
            />
            <span className="wordmark__text">STAR MARKETING</span>
          </Link>

          <nav className="desktop-nav" aria-label="Primary Navigation">
            <Link to="/" className={`desktop-nav__link ${pathname === "/" ? "is-active" : ""}`}>
              Home
            </Link>
            <Link
              to="/brands"
              className={`desktop-nav__link ${pathname.startsWith("/brands") ? "is-active" : ""}`}
            >
              Our Brands
            </Link>
            <Link to="/about" className={`desktop-nav__link ${pathname === "/about" ? "is-active" : ""}`}>
              About
            </Link>
            <Link to="/gallery" className={`desktop-nav__link ${pathname === "/gallery" ? "is-active" : ""}`}>
              Gallery
            </Link>
            <Link to="/contact" className={`desktop-nav__link ${pathname === "/contact" ? "is-active" : ""}`}>
              Contact
            </Link>
          </nav>

          <div className="header-actions">
            <NavbarSearch isIvoryBar={isIvoryBar} />

            <Button to="/products" compact arrow={null} className="header-enquire-desktop header-enquire-solid">
              Products
            </Button>

            {/* Hamburger icon shown on tablets & mobile devices */}
            <button
              ref={triggerRef}
              type="button"
              className="mobile-hamburger"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="fullscreen-menu"
              aria-label="Open navigation menu"
            >
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <FullscreenMenu
        isOpen={menuOpen}
        onClose={() => {
          setMenuOpen(false);
          triggerRef.current?.focus();
        }}
      />
    </>
  );
}
