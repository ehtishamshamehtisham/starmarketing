import { Link } from "react-router-dom";

export default function BrandLogoItem({ brand, className = "", clickable = true }) {
  const hasAuthenticLogo = Boolean(brand.logo && !brand.isLogoPlaceholder);
  const logoClasses = [
    "brand-showcase-item__logo",
    brand.blendMultiply ? "brand-showcase-item__logo--multiply" : "",
    brand.outlineContrast ? "brand-showcase-item__logo--contrast" : "",
    brand.invertForLight ? "brand-showcase-item__logo--invert" : ""
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <div className="brand-showcase-item__stage">
        {hasAuthenticLogo ? (
          <img
            src={brand.logo}
            alt={`${brand.name} official logo`}
            className={logoClasses}
            width="160"
            height="48"
            loading="lazy"
          />
        ) : (
          <div className="brand-showcase-item__placeholder" aria-label={`${brand.name} temporary logo placeholder`}>
            <span className="brand-showcase-item__placeholder-mark">{brand.name}</span>
            <span className="brand-showcase-item__placeholder-tag">Temporary Logo Placeholder</span>
          </div>
        )}
      </div>

      <span className="brand-showcase-item__name">{brand.name}</span>
      <span className="brand-showcase-item__line" aria-hidden="true" />
    </>
  );

  if (!clickable) {
    return (
      <div className={`brand-showcase-item brand-showcase-item--static ${className}`}>
        {content}
      </div>
    );
  }

  return (
    <Link
      to={`/brands/${brand.slug}`}
      className={`brand-showcase-item ${className}`}
      aria-label={`View ${brand.name} details and products`}
    >
      {content}
    </Link>
  );
}
