export const CATEGORY_MENU_ORDER = [
  { id: "ceiling-fans", title: "Ceiling Fans" },
  { id: "fans-air", title: "Fans & Ventilation" },
  { id: "led-lighting", title: "LED Lighting" },
  { id: "decorative-lighting", title: "Decorative Lighting" },
  { id: "modular-switches", title: "Modular Switches" },
  { id: "home-appliances", title: "Home Appliances" },
  { id: "electrical-accessories", title: "Wiring & Accessories" },
  { id: "switchgear", title: "Switchgear & Protection" }
];

export function buildCategoryMenuGroups(products = []) {
  const published = products.filter((p) => p && p.status === "published");
  return CATEGORY_MENU_ORDER.map((cat) => {
    const items = published.filter((p) => p.category === cat.id);
    const thumb = items[0]?.images?.hero || "";
    return {
      id: cat.id,
      title: cat.title,
      to: `/products?category=${encodeURIComponent(cat.id)}`,
      thumb,
      items: items.map((p) => ({
        id: p.id,
        name: p.name,
        to: `/products/${p.slug}`
      }))
    };
  }).filter((group) => group.items.length > 0);
}
