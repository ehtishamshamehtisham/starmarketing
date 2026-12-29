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
  if (product.specifications?.currentRating) specParts.push(`Rating: ${product.specifications.currentRating}`);
  if (product.specifications?.capacity) specParts.push(`Capacity: ${product.specifications.capacity}`);
  if (product.specifications?.dimensions) specParts.push(`Dimensions: ${product.specifications.dimensions}`);
  if (product.specifications?.colorTemp) specParts.push(`Color Temp: ${product.specifications.colorTemp}`);
  if (product.specifications?.protection) specParts.push(`Protection: ${product.specifications.protection}`);
  if (product.specifications?.mounting) specParts.push(`Mounting: ${product.specifications.mounting}`);
  if (product.specifications?.material) specParts.push(`Material: ${product.specifications.material}`);
  if (product.specifications?.voltage) specParts.push(`Voltage: ${product.specifications.voltage}`);
  if (product.specifications?.speed) specParts.push(`Speed Controls: ${product.specifications.speed}`);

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
    },
    {
      id: `${product.slug}-bulk`,
      question: `Do you supply ${product.name} for wholesale, contractor, or bulk project orders?`,
      answer: `Yes. Star Marketing supplies both single-piece home purchases and bulk project quantities of ${product.name.toLowerCase()} across Hyderabad and Telangana with GST billing.`
    },
    {
      id: `${product.slug}-guidance`,
      question: `Can your team help choose the right ${product.name} wattage, size, or model?`,
      answer: `Yes. Our showroom specialists compare wattage, sizing, finishes, and brand models with you to match your room or project requirements before you order.`
    }
  ];
}

export function getAboutFaqs(siteConfig, brands = []) {
  const brandCount = brands.length || 16;
  return [
    {
      id: "about-location",
      question: "Where is Star Marketing located in Hyderabad?",
      answer: `Star Marketing is located at ${siteConfig.contact.address}, in the Troop Bazaar electrical market area of Koti, Hyderabad.`
    },
    {
      id: "about-founder",
      question: "Who founded Star Marketing and who assists with showroom enquiries?",
      answer:
        "Star Marketing is led by Founder M.A. Quader Siddiqui and our showroom team, providing direct guidance on ceiling fan selection, architectural lighting tones, modular switches, switchgear, and home appliances."
    },
    {
      id: "about-brands-supplied",
      question: "Which electrical and appliance brands does Star Marketing carry?",
      answer: `We supply genuine products across ${brandCount} partner brands including Atomberg, Crompton, Havells, Anchor, Goldmedal, GM, Penta, Orient, Usha, Luminous, Wipro, V-Guard, Philips, Prestige, Unichef, and Eleenova.`
    },
    {
      id: "about-project-supply",
      question: "Does Star Marketing serve both homeowners and wholesale / project buyers?",
      answer:
        "Yes. We assist individual residential homeowners alongside interior designers, architects, electrical contractors, and bulk project buyers across Hyderabad and Telangana."
    }
  ];
}

export function getBrandFaqs(brand, brandProducts = [], siteConfig) {
  const names = brandProducts.map((p) => p.name).filter(Boolean);
  const categoriesText = (brand.categories || []).join(", ") || "electrical appliances and lighting";
  return [
    {
      id: `${brand.slug}-products`,
      question: `What ${brand.name} products are available at Star Marketing Hyderabad?`,
      answer: names.length
        ? `At our Troop Bazaar, Koti showroom in Hyderabad, we supply ${brand.name} across ${categoriesText}, including ${names.slice(0, 8).join(", ")}${names.length > 8 ? ", and additional electrical lines" : ""}.`
        : `Star Marketing carries ${brand.name} across ${categoriesText} at our Troop Bazaar, Koti, Hyderabad showroom.`
    },
    {
      id: `${brand.slug}-warranty`,
      question: `Are ${brand.name} products at Star Marketing covered by official brand warranty?`,
      answer: `Yes. All ${brand.name} appliances and electrical fittings supplied by Star Marketing are sourced through authentic channels with applicable official manufacturer warranty support.`
    },
    {
      id: `${brand.slug}-enquiry`,
      question: `How can I check live ${brand.name} stock and pricing in Hyderabad?`,
      answer: `Call or WhatsApp ${siteConfig.contact.phone}, email ${siteConfig.contact.email}, or visit us at ${siteConfig.contact.address} for current model availability and pricing.`
    }
  ];
}
