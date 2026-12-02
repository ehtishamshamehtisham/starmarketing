import { useState } from "react";

const SPEC_LABELS = {
  power: "Power",
  motor: "Motor",
  bladeSize: "Blade Sweep",
  dimensions: "Dimensions / Sizes",
  material: "Material & Finish",
  voltage: "Voltage",
  speed: "Speed Controls",
  currentRating: "Current & Pole Rating",
  capacity: "Capacity / Variants",
  protection: "Safety & Protection",
  mounting: "Mounting / Form Factor",
  colorTemp: "Color Temperature"
};

export default function ProductSpecs({ product, brandNames = [] }) {
  const [openSection, setOpenSection] = useState("general");

  const toggle = (key) => {
    setOpenSection((prev) => (prev === key ? null : key));
  };

  const validSpecs = Object.entries(product.specifications || {}).filter(([, val]) => Boolean(val));

  const sections = [
    {
      key: "general",
      title: "General Information",
      rows: [
        { label: "Category", value: product.categoryLabel },
        brandNames.length ? { label: "Available Brands", value: brandNames.join(", ") } : null,
        product.modelNumber ? { label: "Model Reference", value: product.modelNumber } : null,
        {
          label: "Availability",
          value: "Available at Star Marketing showroom & via direct enquiry"
        }
      ].filter(Boolean)
    },
    ...(validSpecs.length
      ? [
          {
            key: "technical",
            title: "Build & Material Details",
            rows: validSpecs.map(([k, v]) => ({
              label: SPEC_LABELS[k] || k,
              value: v
            }))
          }
        ]
      : []),
    {
      key: "warranty",
      title: "Warranty & Brand Support",
      rows: [
        {
          label: "Coverage",
          value:
            product.warranty?.verified && product.warranty?.duration
              ? `${product.warranty.duration} — ${product.warranty.terms || "Manufacturer terms apply"}`
              : "Official manufacturer warranty applies according to the chosen brand and model upon purchase."
        }
      ]
    }
  ];

  return (
    <div>
      {sections.map((sec) => {
        const isOpen = openSection === sec.key;
        return (
          <div key={sec.key} className="spec-accordion-item">
            <button
              type="button"
              className="spec-accordion-trigger"
              aria-expanded={isOpen}
              onClick={() => toggle(sec.key)}
            >
              <span>{sec.title}</span>
              <span aria-hidden="true">{isOpen ? "−" : "+"}</span>
            </button>
            <div
              className="spec-accordion-panel"
              style={{
                maxHeight: isOpen ? "420px" : "0px",
                opacity: isOpen ? 1 : 0
              }}
            >
              <div className="spec-rows">
                {sec.rows.map((row) => (
                  <div key={row.label} className="spec-row">
                    <span className="spec-row__key">{row.label}</span>
                    <span className="spec-row__val">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

