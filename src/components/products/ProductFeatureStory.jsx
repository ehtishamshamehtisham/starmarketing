export default function ProductFeatureStory({ graphics = [], productName = "" }) {
  if (!Array.isArray(graphics) || graphics.length === 0) {
    return null;
  }

  const hasDesktopImages = graphics.some((g) => Boolean(g.image));

  return (
    <div
      className={`product-vertical-sequence ${
        hasDesktopImages ? "" : "product-vertical-sequence--mobile-only"
      }`}
      aria-label={`${productName} Feature Highlights`}
    >
      {graphics.map((graphic, idx) => (
        <section key={graphic.id || graphic.mobileImage || graphic.image} className="product-vertical-slide">
          <picture className="product-vertical-slide__picture">
            {graphic.mobileImage ? (
              <source media="(max-width: 768px)" srcSet={graphic.mobileImage} />
            ) : null}
            <img
              src={graphic.image || graphic.mobileImage}
              alt={graphic.alt || `${productName} — ${graphic.title}`}
              className="product-vertical-slide__img"
              loading={idx === 0 ? "eager" : "lazy"}
            />
          </picture>
        </section>
      ))}
    </div>
  );
}
