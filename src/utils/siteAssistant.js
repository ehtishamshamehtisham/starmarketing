import collectionsData from "../data/collections.json";

const SYNONYMS = {
  fan: ["ceiling", "bldc", "table", "pedestal", "wall", "exhaust", "ventilation", "airflow", "regulator", "capacitor"],
  fans: ["ceiling", "bldc", "table", "pedestal", "wall", "exhaust", "ventilation", "airflow"],
  bldc: ["ceiling", "energy", "remote", "fan", "quiet"],
  light: ["led", "tube", "batten", "downlight", "pendant", "chandelier", "strip", "flood", "street", "luminaire"],
  lighting: ["led", "tube", "batten", "downlight", "pendant", "chandelier", "strip", "flood", "street", "luminaire"],
  lights: ["led", "tube", "batten", "downlight", "pendant", "chandelier", "strip", "flood", "street"],
  bulb: ["led", "downlight", "batten", "light"],
  tube: ["linear", "batten", "led", "luminaire"],
  switch: ["modular", "socket", "usb", "plate", "regulator", "mcb", "mccb", "isolator", "distribution"],
  switches: ["modular", "socket", "usb", "plate", "regulator", "mcb", "mccb", "isolator", "distribution"],
  socket: ["usb", "modular", "extension", "spike"],
  appliance: ["cooler", "geyser", "heater", "kettle", "cooker", "stabilizer", "purifier"],
  appliances: ["cooler", "geyser", "heater", "kettle", "cooker", "stabilizer", "purifier"],
  cooker: ["rice", "electric", "kitchen", "appliance"],
  rice: ["cooker", "electric", "kitchen"],
  geyser: ["water", "heater", "storage"],
  heater: ["geyser", "room", "warm", "winter"],
  cooler: ["air", "desert", "cooling"],
  stabilizer: ["voltage", "ac", "refrigerator", "tv"],
  breaker: ["mcb", "mccb", "isolator", "distribution", "board", "protection"],
  bell: ["door", "chime", "ding"],
  extension: ["spike", "guard", "board", "power"],
};

const STOP_WORDS = new Set([
  "a", "an", "the", "is", "are", "was", "were", "do", "does", "did", "you", "your", "we", "our",
  "i", "me", "my", "in", "on", "at", "for", "to", "of", "with", "about", "what", "which", "where",
  "when", "how", "can", "could", "would", "show", "tell", "have", "has", "give", "find", "any",
  "some", "this", "that", "please", "pls", "me", "us", "hi", "hello", "hey", "star", "marketing",
]);

function normalizeText(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(query) {
  const words = normalizeText(query)
    .split(" ")
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
  const expanded = new Set(words);
  words.forEach((word) => {
    const syns = SYNONYMS[word];
    if (syns) syns.forEach((s) => expanded.add(s));
  });
  return { rawWords: words, expandedWords: Array.from(expanded) };
}

function formatWaHref(whatsapp, text) {
  const digits = String(whatsapp || "918055164447").replace(/\D+/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function getWelcomeMessage(content) {
  const totalProducts = (content?.products || []).filter((p) => p.status === "published").length;
  const totalBrands = (content?.brands || []).length;
  return {
    id: "welcome",
    role: "assistant",
    text: `Hi! Welcome to Star Marketing.\nI can help you find ceiling fans, lights, switches, or appliances (${totalProducts} products across ${totalBrands} brands), or share our Hyderabad showroom address and prices.`,
    suggestions: [
      "Ceiling Fans",
      "LED Lights",
      "Modular Switches",
      "Which brands do you have?",
      "Showroom Address",
    ],
  };
}

function scoreProduct(product, rawWords, expandedWords) {
  const haystackName = normalizeText(product.name);
  const haystackCat = normalizeText(`${product.categoryLabel} ${product.category}`);
  const haystackBody = normalizeText(
    `${product.tagline} ${product.description} ${product.manufacturer} ${(product.features || [])
      .map((f) => `${f.title} ${f.detail}`)
      .join(" ")} ${(product.finishes || []).map((f) => f.name).join(" ")}`
  );

  let score = 0;
  for (const w of rawWords) {
    if (haystackName.includes(w)) score += 10;
    if (haystackCat.includes(w)) score += 6;
    if (haystackBody.includes(w)) score += 3;
  }
  for (const w of expandedWords) {
    if (!rawWords.includes(w)) {
      if (haystackName.includes(w)) score += 3;
      if (haystackCat.includes(w)) score += 2;
      if (haystackBody.includes(w)) score += 1;
    }
  }
  return score;
}

export function answerSiteQuestion(rawQuery, content) {
  const normalized = normalizeText(rawQuery);
  const { rawWords, expandedWords } = tokenize(rawQuery);

  const products = (content?.products || []).filter((p) => p.status === "published");
  const brands = content?.brands || [];
  const contact = content?.contactInfo || {};
  const about = content?.aboutPage || {};
  const profile = content?.homeProfile || {};
  const businessName = contact.businessName || "Star Marketing";

  if (!normalized) {
    return getWelcomeMessage(content);
  }

  // 1. Greeting
  if (/^(hi|hello|hey|namaste|salam|good morning|good afternoon|good evening)\b/.test(normalized) && rawWords.length <= 2) {
    return {
      role: "assistant",
      text: `Hello! Welcome to ${businessName}. How can I help you explore our ceiling fans, LED lighting, modular switches, home appliances, or showroom services today?`,
      suggestions: [
        "Show Ceiling Fans",
        "Which brands do you sell?",
        "Showroom address",
        "Get a price quote",
      ],
    };
  }

  // 2. Contact / Location / Hours / Phone / Map / WhatsApp
  const asksLocationOrContact = /\b(address|location|where|visit|koti|troop bazaar|hyderabad|map|directions|phone|call|number|whatsapp|email|mail|hours|timing|timings|open|contact)\b/.test(
    normalized
  );
  if (asksLocationOrContact && rawWords.length <= 6) {
    const details = [
      contact.address ? `Address: ${contact.address}` : null,
      contact.phone ? `Phone: ${contact.phone}` : null,
      contact.email ? `Email: ${contact.email}` : null,
      contact.hours ? `Hours: ${contact.hours}` : null,
    ]
      .filter(Boolean)
      .join("\n");

    return {
      role: "assistant",
      text: `You can visit or contact ${businessName} anytime:\n${details}`,
      actions: [
        {
          label: "Chat on WhatsApp ↗",
          href: formatWaHref(contact.whatsapp, `Hello ${businessName}, I would like to enquire about your products.`),
          external: true,
        },
        { label: "Open Contact Page", to: "/contact" },
        contact.googleMapsLink
          ? { label: "View Google Map ↗", href: contact.googleMapsLink, external: true }
          : null,
      ].filter(Boolean),
      suggestions: ["Explore Products", "Our Partner Brands", "About Star Marketing"],
    };
  }

  // 3. About / Owner / Company Info
  if (/\b(about|owner|founder|quader|siddiqui|who are you|company|story|philosophy)\b/.test(normalized)) {
    const ownerLine = profile.ownerName || about.founderName || "M.A. Quader Siddiqui";
    return {
      role: "assistant",
      text: `${businessName} is led by ${ownerLine} in Troop Bazaar, Koti, Hyderabad. ${about.description || profile.paragraph1 || ""}`,
      actions: [
        { label: "Read About Page", to: "/about" },
        { label: "Visit Contact Page", to: "/contact" },
      ],
      suggestions: ["Our Partner Brands", "Show Ceiling Fans", "Showroom Address"],
    };
  }

  // 4. Pricing / Quotes / Bulk / Discount / Delivery
  if (/\b(price|prices|cost|rate|rates|mrp|quote|discount|wholesale|bulk|buy|order|delivery|shipping)\b/.test(normalized)) {
    return {
      role: "assistant",
      text: `Showroom pricing depends on the exact brand, wattage, finish, and order quantity. For instant wholesale, architect, or retail pricing from ${businessName}, connect directly on WhatsApp or send an enquiry form—our team replies promptly.`,
      actions: [
        {
          label: "Ask Price on WhatsApp ↗",
          href: formatWaHref(
            contact.whatsapp,
            `Hello ${businessName}, please share pricing details for: ${rawQuery}`
          ),
          external: true,
        },
        { label: "Submit Enquiry Form", to: "/contact" },
      ],
      suggestions: ["BLDC Ceiling Fans", "LED Lighting", "Partner Brands"],
    };
  }

  // 5. Warranty / Guarantee / Service
  if (/\b(warranty|guarantee|service|repair|replacement|support)\b/.test(normalized)) {
    return {
      role: "assistant",
      text: `Every brand and appliance supplied through ${businessName} carries official manufacturer warranty support, assisted locally through our Koti, Hyderabad showroom.`,
      actions: [{ label: "Contact Support", to: "/contact" }],
      suggestions: ["Browse Products", "Showroom Address", "Partner Brands"],
    };
  }

  // 6. Gallery / Photos / Showroom look
  if (/\b(gallery|photo|photos|images|pictures|showcase|interior|interiors)\b/.test(normalized)) {
    return {
      role: "assistant",
      text: "Explore full-scale product frames, recessed tube lighting, decorative chandeliers, and interior installations in our Visual Archive Gallery.",
      actions: [{ label: "Open Gallery Page", to: "/gallery" }],
      suggestions: ["Explore Products", "Decorative Chandelier", "Partner Brands"],
    };
  }

  // 7. Specific Brand Match
  const matchedBrand = brands.find((b) => {
    const bName = normalizeText(b.name);
    const bSlug = normalizeText(b.slug);
    return (
      normalized.includes(bName) ||
      (bSlug && normalized.includes(bSlug)) ||
      rawWords.some((w) => w.length >= 2 && (bName === w || bSlug === w))
    );
  });

  if (matchedBrand) {
    const brandProducts = products.filter(
      (p) =>
        (p.brandIds || []).includes(matchedBrand.id) ||
        normalizeText(p.manufacturer) === normalizeText(matchedBrand.name)
    );
    const cards = brandProducts.slice(0, 3).map((p) => ({
      title: p.name,
      subtitle: `${p.categoryLabel} · ${p.tagline}`,
      image: p.images?.hero || "",
      to: `/products/${p.slug}`,
    }));

    return {
      role: "assistant",
      text: `${matchedBrand.name}: ${matchedBrand.summary || "Authorized partner brand at Star Marketing."}${
        matchedBrand.categories?.length
          ? ` Categories: ${matchedBrand.categories.join(", ")}.`
          : ""
      }${brandProducts.length ? ` We currently list ${brandProducts.length} matching item(s) below:` : ""}`,
      cards,
      actions: [
        { label: `Open ${matchedBrand.name} Page`, to: `/brands/${matchedBrand.slug}` },
        { label: `Filter Products by ${matchedBrand.name}`, to: `/products?brand=${matchedBrand.slug}` },
      ],
      suggestions: ["All Partner Brands", "Ask Price on WhatsApp", "Explore Products"],
    };
  }

  // 8. General Brands Directory Question
  if (/\b(brand|brands|company|companies|manufacturer|manufacturers|authorized)\b/.test(normalized)) {
    const sampleNames = brands.slice(0, 12).map((b) => b.name).join(", ");
    const remaining = Math.max(0, brands.length - 12);
    return {
      role: "assistant",
      text: `${businessName} brings together ${brands.length} leading electrical & appliance brands including ${sampleNames}${
        remaining ? `, and ${remaining} more` : ""
      }. Click any brand page to browse its dedicated lineup.`,
      cards: brands.slice(0, 3).map((b) => ({
        title: b.name,
        subtitle: (b.categories || []).slice(0, 3).join(" · "),
        image: b.lineupImage || b.logo || "",
        to: `/brands/${b.slug}`,
      })),
      actions: [{ label: "View All Partner Brands", to: "/brands" }],
      suggestions: ["Atomberg products", "Havells products", "Crompton products", "Explore All Products"],
    };
  }

  // 9. Product & Category Search
  const ranked = products
    .map((product) => ({
      product,
      score: scoreProduct(product, rawWords, expandedWords),
    }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);

  if (ranked.length > 0) {
    const topMatches = ranked.slice(0, 3).map((r) => r.product);
    return {
      role: "assistant",
      text: `I found ${ranked.length} matching product${ranked.length > 1 ? "s" : ""} in our showcase. Select any item below to open its full specifications and finishes:`,
      cards: topMatches.map((p) => ({
        title: p.name,
        subtitle: `${p.categoryLabel} · ${p.tagline}`,
        image: p.images?.hero || "",
        to: `/products/${p.slug}`,
      })),
      actions: [
        { label: "Browse Full Product Catalog", to: "/products" },
        {
          label: "Enquire on WhatsApp ↗",
          href: formatWaHref(
            contact.whatsapp,
            `Hello ${businessName}, I am interested in ${topMatches[0].name}.`
          ),
          external: true,
        },
      ],
      suggestions: ["Showroom Address", "Partner Brands", "Warranty & Support"],
    };
  }

  // 10. Collections overview query
  if (/\b(collection|collections|categories|category|sell|offer|stock|available)\b/.test(normalized)) {
    const categories = collectionsData.collections
      .filter((c) => c.status === "published")
      .map((c) => c.title)
      .join(", ");
    return {
      role: "assistant",
      text: `Our showroom curates products across ${categories}, plus switches, accessories, electrical protection (MCBs, distribution boards), and household appliances across ${brands.length} brands.`,
      actions: [
        { label: "Browse All Products", to: "/products" },
        { label: "View Partner Brands", to: "/brands" },
      ],
      suggestions: ["BLDC Ceiling Fans", "LED Lighting", "Modular Switches", "Showroom Address"],
    };
  }

  // 11. Site-scope fallback for off-topic or unrecognized questions
  return {
    role: "assistant",
    text: `I'm the ${businessName} website assistant, so I can help specifically with our products (fans, lighting, modular switches, appliances), partner brands, specifications, and Koti Hyderabad showroom details. Try choosing a topic below or message our team directly!`,
    actions: [
      { label: "Browse Products", to: "/products" },
      { label: "Open Contact Form", to: "/contact" },
      {
        label: "Ask Team on WhatsApp ↗",
        href: formatWaHref(contact.whatsapp, `Hello ${businessName}, I have a question: ${rawQuery}`),
        external: true,
      },
    ],
    suggestions: [
      "BLDC & Ceiling Fans",
      "LED & Decorative Lights",
      "Partner Brands",
      "Showroom Address & Hours",
    ],
  };
}
