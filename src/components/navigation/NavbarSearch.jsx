import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSiteContent } from "../../context/SiteContentContext";

const QUICK_TERMS = [
  "BLDC Fan",
  "LED Batten",
  "Modular Switch",
  "Air Cooler",
  "Atomberg",
  "Havells",
];

function SearchIcon({ size = 16 }) {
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
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const rootRef = useRef(null);
  const desktopInputRef = useRef(null);
  const mobileInputRef = useRef(null);

  const products = (content.products || []).filter((p) => p.status === "published");
  const brands = content.brands || [];

  useEffect(() => {
    setDesktopOpen(false);
    setMobileOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (rootRef.current && !rootRef.current.contains(e.target)) {
        setDesktopOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") {
        setDesktopOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      const t = window.setTimeout(() => mobileInputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [mobileOpen]);

  const trimmed = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!trimmed) return { products: [], brands: [] };

    const matchedProducts = products
      .filter((p) => {
        const hay = `${p.name} ${p.categoryLabel} ${p.tagline} ${p.description} ${p.manufacturer}`.toLowerCase();
        return hay.includes(trimmed);
      })
      .slice(0, 5);

    const matchedBrands = brands
      .filter((b) => {
        const hay = `${b.name} ${b.summary} ${(b.categories || []).join(" ")}`.toLowerCase();
        return hay.includes(trimmed);
      })
      .slice(0, 3);

    return { products: matchedProducts, brands: matchedBrands };
  }, [trimmed, products, brands]);

  const submitSearch = (term) => {
    const clean = String(term ?? query).trim();
    if (!clean) return;
    setDesktopOpen(false);
    setMobileOpen(false);
    navigate(`/products?q=${encodeURIComponent(clean)}`);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    submitSearch();
  };

  const hasResults = results.products.length > 0 || results.brands.length > 0;

  const renderDropdown = (isMobile = false) => (
    <div
      className={`navbar-search-dropdown ${isMobile ? "is-mobile" : ""}`}
      role="region"
      aria-label="Search suggestions"
    >
      {!trimmed ? (
        <div className="navbar-search-section">
          <div className="navbar-search-heading">Popular Searches</div>
          <div className="navbar-search-chips">
            {QUICK_TERMS.map((term) => (
              <button
                key={term}
                type="button"
                className="navbar-search-chip"
                onClick={() => {
                  setQuery(term);
                  submitSearch(term);
                }}
              >
                {term}
              </button>
            ))}
          </div>
        </div>
      ) : hasResults ? (
        <>
          {results.brands.length > 0 ? (
            <div className="navbar-search-section">
              <div className="navbar-search-heading">Brands</div>
              {results.brands.map((brand) => (
                <Link
                  key={brand.id}
                  to={`/brands/${brand.slug}`}
                  className="navbar-search-item"
                  onClick={() => {
                    setDesktopOpen(false);
                    setMobileOpen(false);
                  }}
                >
                  <div className="navbar-search-item__badge">
                    {brand.logo ? (
                      <img src={brand.logo} alt={brand.name} />
                    ) : (
                      <span>{brand.name.slice(0, 2).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="navbar-search-item__copy">
                    <strong>{brand.name}</strong>
                    <span>{(brand.categories || []).slice(0, 3).join(" · ")}</span>
                  </div>
                  <span className="navbar-search-item__arrow" aria-hidden="true">
                    ↗
                  </span>
                </Link>
              ))}
            </div>
          ) : null}

          {results.products.length > 0 ? (
            <div className="navbar-search-section">
              <div className="navbar-search-heading">Products</div>
              {results.products.map((product) => (
                <Link
                  key={product.id}
                  to={`/products/${product.slug}`}
                  className="navbar-search-item"
                  onClick={() => {
                    setDesktopOpen(false);
                    setMobileOpen(false);
                  }}
                >
                  <img
                    src={product.images?.hero}
                    alt={product.name}
                    className="navbar-search-item__thumb"
                    loading="lazy"
                  />
                  <div className="navbar-search-item__copy">
                    <strong>{product.name}</strong>
                    <span>{product.categoryLabel}</span>
                  </div>
                  <span className="navbar-search-item__arrow" aria-hidden="true">
                    ↗
                  </span>
                </Link>
              ))}
            </div>
          ) : null}

          <button
            type="button"
            className="navbar-search-footer-btn"
            onClick={() => submitSearch()}
          >
            View all results for &ldquo;{query.trim()}&rdquo; →
          </button>
        </>
      ) : (
        <div className="navbar-search-empty">
          <span>No matching products or brands for &ldquo;{query.trim()}&rdquo;.</span>
          <button
            type="button"
            className="navbar-search-footer-btn"
            onClick={() => submitSearch()}
          >
            Search full catalog →
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={`navbar-search ${isIvoryBar ? "is-ivory" : "is-transparent"}`}
    >
      {/* Desktop Inline Search Bar */}
      <form className="navbar-search-desktop" onSubmit={handleFormSubmit} role="search">
        <span className="navbar-search-icon">
          <SearchIcon size={15} />
        </span>
        <input
          ref={desktopInputRef}
          type="search"
          className="navbar-search-input"
          value={query}
          onFocus={() => setDesktopOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setDesktopOpen(true);
          }}
          placeholder="Search products, brands..."
          aria-label="Search products and brands"
        />
        {query ? (
          <button
            type="button"
            className="navbar-search-clear"
            aria-label="Clear search"
            onClick={() => {
              setQuery("");
              desktopInputRef.current?.focus();
            }}
          >
            ×
          </button>
        ) : null}
        {desktopOpen ? renderDropdown(false) : null}
      </form>

      {/* Mobile & Tablet Search Toggle Icon */}
      <button
        type="button"
        className="navbar-search-mobile-btn"
        aria-label={mobileOpen ? "Close search" : "Search products and brands"}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((prev) => !prev)}
      >
        <SearchIcon size={19} />
      </button>

      {/* Mobile & Tablet Drop-Down Search Drawer */}
      {mobileOpen ? (
        <div className="navbar-search-drawer">
          <form className="navbar-search-drawer-form" onSubmit={handleFormSubmit} role="search">
            <span className="navbar-search-icon">
              <SearchIcon size={17} />
            </span>
            <input
              ref={mobileInputRef}
              type="search"
              className="navbar-search-drawer-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search ceiling fans, LED lights, brands..."
              aria-label="Search products and brands"
            />
            {query ? (
              <button
                type="button"
                className="navbar-search-clear"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  mobileInputRef.current?.focus();
                }}
              >
                ×
              </button>
            ) : null}
            <button type="submit" className="navbar-search-drawer-go">
              Go
            </button>
          </form>
          {renderDropdown(true)}
        </div>
      ) : null}
    </div>
  );
}
