import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Button from "../common/Button";
import BrandLogoItem from "../brands/BrandLogoItem";
import FullscreenMenu from "./FullscreenMenu";
import NavbarSearch from "./NavbarSearch";
import { useSiteContent } from "../../context/SiteContentContext";
import { useUserEngagement } from "../../context/UserEngagementContext";
import { useProjectBuilder } from "../../context/ProjectBuilderContext";
import { buildCategoryMenuGroups } from "../../data/categoryMenu";

const LIGHT_TOP_ROUTES = [
  "/brands",
  "/about",
  "/contact",
  "/faq",
  "/login",
  "/signup",
  "/account",
  "/admin",
  "/privacy-policy",
];

const GET_IN_TOUCH_LINKS = [
  { label: "ABOUT US", to: "/about" },
  { label: "CONTACT US", to: "/contact" },
  { label: "GALLERY", to: "/gallery" },
  { label: "FAQ", to: "/faq" }
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const { pathname, search } = useLocation();
  const triggerRef = useRef(null);
  const headerRef = useRef(null);

  const startsOnLight = LIGHT_TOP_ROUTES.some((r) => pathname === r || pathname.startsWith(`${r}/`));
  const isLikedView = pathname === "/products" && new URLSearchParams(search).get("liked") === "1";
  const isIvoryBar = scrolled || startsOnLight || isLikedView || Boolean(openDropdown);
  const { content } = useSiteContent();
  const { likeCount, user } = useUserEngagement();
  const { totalQuantity: projectQty } = useProjectBuilder();
  const tickerProducts = (content.products || []).filter((p) => p.status === "published");
  const navBrands = (content.brands || []).filter((b) => b.status !== "draft");
  const categoryGroups = buildCategoryMenuGroups(tickerProducts);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    const onDocClick = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpenDropdown(null);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        className={`site-header ${isIvoryBar ? "is-ivory" : "is-transparent"} ${scrolled ? "is-scrolled" : ""}`}
        onMouseLeave={() => setOpenDropdown(null)}
      >
        {tickerProducts.length ? (
          <div className="products-ticker-bar" aria-label="Product directory marquee" aria-hidden={!scrolled}>
            <div className="products-ticker-track">
              {[0, 1].map((dupIndex) => (
                <div key={dupIndex} className="products-ticker-group" aria-hidden={dupIndex === 1}>
                  {tickerProducts.map((item) => (
                    <span key={`${dupIndex}-${item.id}`} className="products-ticker-item">
                      <Link
                        to={`/products/${item.slug}`}
                        className="products-ticker-link"
                        tabIndex={dupIndex === 1 || !scrolled ? -1 : undefined}
                      >
                        {item.name}
                      </Link>
                      <span className="products-ticker-dot" aria-hidden="true">
                        •
                      </span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        <div className="site-header__inner site-header__inner--edge">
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

            <div
              className={`nav-dropdown-wrap ${openDropdown === "category" ? "is-open" : ""}`}
              onMouseEnter={() => setOpenDropdown("category")}
            >
              <button
                type="button"
                className={`desktop-nav__link nav-dropdown-trigger ${pathname.startsWith("/collections") ? "is-active" : ""}`}
                aria-expanded={openDropdown === "category"}
                aria-controls="shop-by-category-menu"
                onClick={() => setOpenDropdown((prev) => (prev === "category" ? null : "category"))}
              >
                <span>Shop By Category</span>
                <span className="nav-chevron" aria-hidden="true">▾</span>
              </button>
            </div>

            <div
              className={`nav-dropdown-wrap ${openDropdown === "brands" ? "is-open" : ""}`}
              onMouseEnter={() => setOpenDropdown("brands")}
            >
              <button
                type="button"
                className={`desktop-nav__link nav-dropdown-trigger ${pathname.startsWith("/brands") ? "is-active" : ""}`}
                aria-expanded={openDropdown === "brands"}
                onClick={() => setOpenDropdown((prev) => (prev === "brands" ? null : "brands"))}
              >
                <span>Brands</span>
                <span className="nav-chevron" aria-hidden="true">▾</span>
              </button>
            </div>

            <div
              className={`nav-dropdown-wrap nav-dropdown-wrap--relative ${openDropdown === "touch" ? "is-open" : ""}`}
              onMouseEnter={() => setOpenDropdown("touch")}
            >
              <button
                type="button"
                className={`desktop-nav__link nav-dropdown-trigger ${
                  ["/about", "/contact", "/gallery", "/faq"].some((p) => pathname.startsWith(p)) ? "is-active" : ""
                }`}
                aria-expanded={openDropdown === "touch"}
                onClick={() => setOpenDropdown((prev) => (prev === "touch" ? null : "touch"))}
              >
                <span>Get In Touch</span>
                <span className="nav-chevron" aria-hidden="true">▾</span>
              </button>

              {openDropdown === "touch" ? (
                <div className="nav-vertical-dropdown" role="menu" aria-label="Get In Touch menu">
                  {GET_IN_TOUCH_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      className={`nav-vertical-dropdown__link ${pathname === item.to ? "is-active" : ""}`}
                      onClick={() => setOpenDropdown(null)}
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            <Link
              to="/products?best=1"
              className={`desktop-nav__link ${pathname === "/products" && search.includes("best=1") ? "is-active" : ""}`}
            >
              Best Sellers
            </Link>
          </nav>

          <div className="header-actions">
            <NavbarSearch isIvoryBar={isIvoryBar} />

            <span className="header-india-flag" title="Star Marketing · India" role="img" aria-label="India">
              <svg viewBox="0 0 24 16" width="22" height="15" aria-hidden="true">
                <rect width="24" height="5.33" y="0" fill="#FF9933" />
                <rect width="24" height="5.34" y="5.33" fill="#FFFFFF" />
                <rect width="24" height="5.33" y="10.67" fill="#138808" />
                <circle cx="12" cy="8" r="2.1" fill="none" stroke="#000080" strokeWidth="0.6" />
                <circle cx="12" cy="8" r="0.45" fill="#000080" />
              </svg>
            </span>

            <Link
              to="/products?liked=1"
              className="header-icon-btn"
              aria-label={`Liked products (${likeCount})`}
              title={`Liked products (${likeCount})`}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill={likeCount > 0 ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {likeCount > 0 ? <span className="header-like-badge">{likeCount}</span> : null}
            </Link>

            <Link
              to="/project"
              className="header-icon-btn"
              aria-label={`Project Builder (${projectQty} items)`}
              title={`Project Builder (${projectQty} items)`}
            >
              <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
              {projectQty > 0 ? <span className="header-like-badge">{projectQty}</span> : null}
            </Link>

            <Link
              to={user ? "/account" : "/login"}
              className={`header-icon-btn ${user ? "is-signed-in" : ""}`}
              aria-label={user ? `My Account (${user.name})` : "Login or Sign Up"}
              title={user ? `My Account (${user.name})` : "Login / Sign Up"}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              {user ? <span className="header-signedin-dot" aria-hidden="true" /> : null}
            </Link>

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

        {/* Shop By Category Mega Menu */}
        {openDropdown === "category" ? (
          <div
            id="shop-by-category-menu"
            className="category-mega-dropdown"
            data-lenis-prevent="true"
            role="region"
            aria-label="Shop By Category Menu"
          >
            <div className="category-mega-inner">
              <div className="category-mega-topbar">
                <span className="category-mega-topbar__title">SHOP BY CATEGORY</span>
                <Link
                  to="/collections"
                  className="category-mega-topbar__all"
                  onClick={() => setOpenDropdown(null)}
                >
                  Explore All Collections ↗
                </Link>
              </div>
              <div className="category-mega-grid">
                {categoryGroups.map((group) => (
                  <div key={group.id} className="category-mega-card">
                    <div className="category-mega-head">
                      <Link
                        to={group.to}
                        className="category-mega-title-link"
                        onClick={() => setOpenDropdown(null)}
                      >
                        {group.thumb ? (
                          <img src={group.thumb} alt="" className="category-mega-thumb" aria-hidden="true" />
                        ) : null}
                        <span className="category-mega-title">{group.title}</span>
                      </Link>
                      <Link
                        to={group.to}
                        className="category-mega-viewall"
                        onClick={() => setOpenDropdown(null)}
                      >
                        View All ↗
                      </Link>
                    </div>
                    <ul className="category-mega-links">
                      {group.items.map((item) => (
                        <li key={item.id}>
                          <Link
                            to={item.to}
                            className="category-mega-link"
                            onClick={() => setOpenDropdown(null)}
                          >
                            {item.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {/* Compact Editorial Brands Mega Dropdown */}
        {openDropdown === "brands" ? (
          <div className="brands-mega-dropdown" data-lenis-prevent="true" role="region" aria-label="All Brands Menu">
            <div className="brands-mega-editorial">
              {[
                {
                  title: "FANS & AIRFLOW",
                  ids: ["atomberg", "orient", "crompton", "usha", "luminous"]
                },
                {
                  title: "SWITCHES & WIRING",
                  ids: ["anchor", "goldmedal", "gm", "penta", "havells"]
                },
                {
                  title: "LIGHTING & APPLIANCES",
                  ids: ["philips", "wipro", "v-guard", "prestige", "unichef", "eleenova"]
                }
              ].map((group) => {
                const items = group.ids
                  .map((id) => navBrands.find((b) => b.id === id))
                  .filter(Boolean);
                return (
                  <div key={group.title} className="brands-mega-col">
                    <div className="brands-mega-col__title">{group.title}</div>
                    <div className="brands-mega-col__list">
                      {items.map((brand) => (
                        <Link
                          key={brand.id}
                          to={`/brands/${brand.slug}`}
                          className="brands-mega-row"
                          onClick={() => setOpenDropdown(null)}
                        >
                          {brand.logo && !brand.isLogoPlaceholder ? (
                            <img
                              src={brand.logo}
                              alt=""
                              className={`brands-mega-row__logo ${
                                brand.invertForLight ? "brand-showcase-item__logo--invert" : ""
                              }`.trim()}
                              aria-hidden="true"
                            />
                          ) : null}
                          <span className="brands-mega-row__name">{brand.name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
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
