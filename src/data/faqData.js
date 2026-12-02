export function getHomeFaqs(siteConfig) {
  return [
    {
      id: "brands-categories",
      question: "What electrical brands and product categories do you carry?",
      answer:
        "Star Marketing brings together leading electrical and home appliance brands including Atomberg, Crompton, Havells, Wipro, Anchor, Goldmedal, GM, Penta, Orient, Usha, Luminous, V-Guard, Philips, Prestige, Unichef, and Eleenova—spanning ceiling fans, linear & decorative lighting, modular switches, switchgear, wiring, and kitchen/home appliances."
    },
    {
      id: "warranty-authenticity",
      question: "Are all products genuine with official manufacturer warranties?",
      answer:
        "Yes. Every item we supply is sourced through authorized brand channels and carries the respective manufacturer's official warranty terms and after-sales support."
    },
    {
      id: "retail-and-bulk",
      question: "Do you cater to both individual homeowners and wholesale / project orders?",
      answer:
        "Yes. Whether you are selecting fixtures for a single home or sourcing complete electrical packages for architects, interior designers, contractors, or residential developments, our team assists with both single-piece and bulk requirements."
    },
    {
      id: "pricing-availability",
      question: "How can I check current model availability, finishes, or pricing?",
      answer: `You can submit an enquiry through our Contact page or reach us directly on Phone / WhatsApp at ${siteConfig.contact.phone} for live stock availability, finish options, and tailored quotations.`
    },
    {
      id: "sizing-guidance",
      question: "Can your team help choose the right ceiling fan size or lighting tone?",
      answer:
        "Yes. We help match blade sweep sizes, BLDC energy-efficient motors, and warm vs. neutral LED colour temperatures to each room's proportions and ceiling height."
    },
    {
      id: "showroom-visit",
      question: "Where is the Star Marketing showroom located?",
      answer: `Visit us at ${siteConfig.contact.address}. You can also email ${siteConfig.contact.email} or tap the map link on our Contact page for directions.`
    }
  ];
}

export function getCollectionFaqs(collection, collectionProducts, brandNames, siteConfig) {
  const titleLower = (collection?.title || "products").toLowerCase();
  const productNames = collectionProducts.map((p) => p.name).filter(Boolean);
  const topBrands = brandNames.length ? brandNames.slice(0, 8).join(", ") : "leading Indian electrical brands";

  return [
    {
      id: `${collection.slug}-models`,
      question: `Which ${titleLower} are available at Star Marketing in Hyderabad?`,
      answer: productNames.length
        ? `Our ${collection.title} collection in Troop Bazaar, Koti, Hyderabad includes ${productNames.join(", ")}, with multiple finishes and wattage configurations available for retail and project buyers.`
        : `Our ${collection.title} showcase features selected electrical models available through our Troop Bazaar, Koti showroom in Hyderabad.`
    },
    {
      id: `${collection.slug}-brands`,
      question: `What brands do you carry for ${titleLower}?`,
      answer: `Star Marketing supplies authentic ${titleLower} from ${topBrands}, backed by official manufacturer warranties.`
    },
    {
      id: `${collection.slug}-orders`,
      question: `Do you handle both single-home purchases and bulk ${titleLower} orders in Hyderabad?`,
      answer:
        "Yes. Homeowners, interior designers, and electrical contractors across Hyderabad and Telangana source both individual units and project quantities from our showroom."
    },
    {
      id: `${collection.slug}-enquiry`,
      question: `How can I check live stock and pricing for ${titleLower}?`,
      answer: `Call or WhatsApp ${siteConfig.contact.phone}, email ${siteConfig.contact.email}, or visit us at ${siteConfig.contact.address} for live availability and quotes.`
    }
  ];
}

export function getProductFaqs(product, availableBrands = [], siteConfig) {
  const brandList = availableBrands.map((b) => b.name).filter(Boolean);
  const brandText = brandList.length ? brandList.join(", ") : product.manufacturer || "trusted electrical brands";
  const finishNames = (product.finishes || []).map((f) => f.name).filter(Boolean);

  const specParts = [];
  if (product.specifications?.power) specParts.push(`Power: ${product.specifications.power}`);
  if (product.specifications?.motor) specParts.push(`Motor: ${product.specifications.motor}`);
  if (product.specifications?.bladeSize) specParts.push(`Blade Sweep: ${product.specifications.bladeSize}`);
  if (product.specifications?.dimensions) specParts.push(`Dimensions: ${product.specifications.dimensions}`);
  if (product.specifications?.material) specParts.push(`Material: ${product.specifications.material}`);
  if (product.specifications?.voltage) specParts.push(`Voltage: ${product.specifications.voltage}`);
  if (product.specifications?.speed) specParts.push(`Speed Settings: ${product.specifications.speed}`);

  const specSummary =
    specParts.length > 0
      ? `${specParts.join(" · ")}${finishNames.length ? `. Finishes available: ${finishNames.join(", ")}.` : "."}`
      : finishNames.length
        ? `Available finishes include ${finishNames.join(", ")}. Contact our showroom for model-specific dimensions and electrical ratings.`
        : "Multiple model capacities and finishes are stocked in our showroom; contact our team for exact model data sheets.";

  return [
    {
      id: `${product.slug}-brands`,
      question: `Which brands of ${product.name} are available at Star Marketing Hyderabad?`,
      answer: `Star Marketing offers ${product.name} across ${brandText}${
        product.modelNumber ? `, including series such as ${product.modelNumber}` : ""
      }. All units are genuine with manufacturer support.`
    },
    {
      id: `${product.slug}-specs`,
      question: `What options and build details should I expect for ${product.name}?`,
      answer: specSummary
    },
    {
      id: `${product.slug}-warranty`,
      question: `Does ${product.name} come with an official manufacturer warranty?`,
      answer:
        product.warranty?.verified && product.warranty?.duration
          ? `Yes, ${product.warranty.duration} (${product.warranty.terms || "official manufacturer warranty terms apply"}).`
          : `Yes. Every ${product.name.toLowerCase()} supplied by Star Marketing carries the official manufacturer warranty applicable to the selected brand and model.`
    },
    {
      id: `${product.slug}-buy`,
      question: `Where can I buy or enquire about ${product.name} in Hyderabad?`,
      answer: `Visit the Star Marketing showroom at ${siteConfig.contact.address}, or call / WhatsApp ${siteConfig.contact.phone} for current stock availability and pricing.`
    }
  ];
}
