import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSiteContent } from "../../context/SiteContentContext";
import { scoreFuzzyMatch } from "../../utils/fuzzySearch";
import BrandLogoItem from "../brands/BrandLogoItem";

const QUICK_TERMS = [
  { label: "BLDC Fan", type: "product", id: "bldc-ceiling-fan" },
  { label: "LED Batten", type: "product", id: "led-batten-light" },
  { label: "Modular Switch", type: "product", id: "modular-switch" },
  { label: "Mixer Grinder", type: "product", id: "mixer-grinder" },
  { label: "Atomberg", type: "brand", id: "atomberg" },
  { label: "Havells", type: "brand", id: "havells" },
  { label: "Orient", type: "brand", id: "orient" },
  { label: "Goldmedal", type: "brand", id: "goldmedal" }
];

const BEST_SELLER_IDS = [
  "bldc-ceiling-fan",
  "ceiling-fan",
  "mixer-grinder",
  "modular-switch"
];

function SearchIcon({ size = 19 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7.5" />
      <line x1="20" y1="20" x2="16.4" y2="16.4" />
    </svg>
  );
}

export default function NavbarSearch({ isIvoryBar }) {
  const { content } = useSiteContent();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const panelRef = useRef(null);
  const inputRef = useRef(null);

  const products = (content.products || []).filter((p) => p.status === "published");
  const brands = content.brands || [];

  const bestSellers = useMemo(
    () =>
      BEST_SELLER_IDS.map((id) => products.find((p) => p.id === id)).filter(Boolean),
    [products]
  );

  useEffect(() => {
    setOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    if (!open) return undefined;
    const t = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClickOutside = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onEscape);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onEscape);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, [open]);

  const trimmed = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!trimmed) return { products: [], brands: [] };

    const matchedProducts = products
      .map((p) => ({
        item: p,
        score: scoreFuzzyMatch(trimmed, [
          p.name,
          p.categoryLabel,
          p.tagline,
          p.description,
          p.manufacturer,
          p.modelNumber || ""
        ])
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((entry) => entry.item);

    const matchedBrands = brands
      .map((b) => ({
        item: b,
        score: scoreFuzzyMatch(trimmed, [
          b.name,
          b.summary || "",
          (b.categories || []).join(" ")
        ])
      }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((entry) => entry.item);

    return { products: matchedProducts, brands: matchedBrands };
  }, [trimmed, products, brands]);

  const submitSearch = (e) => {
    e.preventDefault();
    const q = query.trim();
    setOpen(false);
    navigate(q ? `/products?q=${encodeURIComponent(q)}` : "/products");
  };

  return (
    <div ref={panelRef} className={`navbar-search ${isIvoryBar ? "is-ivory" : ""}`}>
      <button
        type="button"
        className="header-icon-btn navbar-search-icon-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Search products and brands"
        aria-expanded={open}
        title="Search"
      >
        <SearchIcon size={19} />
      </button>

      {open ? (
        <div className="navbar-search-overlay" data-lenis-prevent="true" role="dialog" aria-label="Search catalog">
          <div className="navbar-search-overlay__inner">
            <form className="navbar-search-overlay__form" onSubmit={submitSearch}>
              <span className="navbar-search-overlay__icon">
                <SearchIcon size={20} />
              </span>
              <input
                ref={inputRef}
                type="text"
                className="navbar-search-overlay__input"
                placeholder="Search products, fans, switches, brands..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search products and brands"
              />
              <button
                type="button"
                className="navbar-search-overlay__close"
                aria-label="Close search"
                onClick={() => {
                  setQuery("");
                  setOpen(false);
                }}
              >
                ×
              </button>
            </form>

            <div className="navbar-search-overlay__body">
              {!trimmed ? (
                <div className="navbar-search-overlay__empty-state">
                  <p className="navbar-search-overlay__hint">Start typing to search products or brands.</p>
                  <div className="navbar-search-chips" style={{ marginBottom: bestSellers.length ? "22px" : 0 }}>
                    {QUICK_TERMS.map((term) => {
                      const matchedProd =
                        term.type === "product" ? products.find((p) => p.id === term.id) : null;
                      const matchedBrand =
                        term.type === "brand" ? brands.find((b) => b.id === term.id) : null;
                      const thumbSrc = matchedProd?.images?.hero || matchedBrand?.logo || "";
                      const isInverted = Boolean(matchedBrand?.invertForLight);

                      return (
                        <button
                          key={term.label}
                          type="button"
                          className="navbar-search-chip navbar-search-chip--media"
                          onClick={() => {
                            setQuery(term.label);
                            inputRef.current?.focus();
                          }}
                        >
                          {thumbSrc ? (
                            <img
                              src={thumbSrc}
                              alt=""
                              className={`navbar-search-chip__thumb ${
                                term.type === "brand" ? "is-brand" : ""
                              } ${isInverted ? "brand-showcase-item__logo--invert" : ""}`.trim()}
                              aria-hidden="true"
                            />
                          ) : null}
                          <span>{term.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {bestSellers.length ? (
                    <div className="navbar-search-overlay__section">
                      <div className="navbar-search-overlay__heading-row">
                        <span className="navbar-search-overlay__heading">BEST SELLERS</span>
                        <Link
                          to="/products?best=1"
                          className="navbar-search-overlay__all"
                          onClick={() => setOpen(false)}
                        >
                          View Best Sellers ↗
                        </Link>
                      </div>
                      <div className="navbar-search-cards">
                        {bestSellers.map((item) => (
                          <Link
                            key={item.id}
                            to={`/products/${item.slug}`}
                            className="navbar-search-card"
                            onClick={() => setOpen(false)}
                          >
                            <div className="navbar-search-card__media">
                              <img src={item.images.hero} alt={item.name} loading="lazy" />
                            </div>
                            <div className="navbar-search-card__title">{item.name}</div>
                            <div className="navbar-search-card__cat">{item.categoryLabel}</div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : results.products.length === 0 && results.brands.length === 0 ? (
                <div className="navbar-search-overlay__empty-state">
                  <p className="navbar-search-overlay__hint">
                    No matching products or brands found for &ldquo;{query.trim()}&rdquo;.
                  </p>
                  <Link
                    to="/products"
                    className="navbar-search-overlay__all"
                    onClick={() => setOpen(false)}
                  >
                    Browse All Products ↗
                  </Link>
                </div>
              ) : (
                <>
                  {results.products.length ? (
                    <div className="navbar-search-overlay__section">
                      <div className="navbar-search-overlay__heading-row">
                        <span className="navbar-search-overlay__heading">PRODUCTS</span>
                        <Link
                          to={`/products?q=${encodeURIComponent(query.trim())}`}
                          className="navbar-search-overlay__all"
                          onClick={() => setOpen(false)}
                        >
                          View All Results ↗
                        </Link>
                      </div>
                      <div className="navbar-search-cards">
                        {results.products.map((item) => (
                          <Link
                            key={item.id}
                            to={`/products/${item.slug}`}
                            className="navbar-search-card"
                            onClick={() => setOpen(false)}
                          >
                            <div className="navbar-search-card__media">
                              <img src={item.images.hero} alt={item.name} loading="lazy" />
                            </div>
                            <div className="navbar-search-card__title">{item.name}</div>
                            <div className="navbar-search-card__cat">{item.categoryLabel}</div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}

                  {results.brands.length ? (
                    <div className="navbar-search-overlay__section" style={{ marginTop: "22px" }}>
                      <div className="navbar-search-overlay__heading-row">
                        <span className="navbar-search-overlay__heading">BRANDS</span>
                      </div>
                      <div className="navbar-search-brand-logos">
                        {results.brands.map((brand) => (
                          <Link
                            key={brand.id}
                            to={`/brands/${brand.slug}`}
                            className="navbar-search-brand-logo-card"
                            onClick={() => setOpen(false)}
                          >
                            <BrandLogoItem brand={brand} clickable={false} />
                          </Link>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
