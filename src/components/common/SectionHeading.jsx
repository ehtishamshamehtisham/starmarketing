export default function SectionHeading({ as: Tag = "h2", variant = "section", children, className = "" }) {
  const map = {
    hero: "type-hero",
    section: "type-section",
    collection: "type-collection",
    product: "type-product"
  };
  return <Tag className={`${map[variant] || "type-section"} ${className}`}>{children}</Tag>;
}

