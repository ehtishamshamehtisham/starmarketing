import { getAboutFaqs, getBrandFaqs, getCollectionFaqs, getHomeFaqs, getProductFaqs } from "../data/faqData.js";

function toAbsUrl(baseUrl, assetPath) {
  if (!assetPath) return `${baseUrl}/images/hero-slides/electrical-essentials-hero.jpg`;
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  return `${baseUrl}${assetPath.startsWith("/") ? assetPath : `/${assetPath}`}`;
}

function buildCoreEntities(baseUrl, siteConfig, reviewsData) {
  const sameAs = [siteConfig.social?.instagram, siteConfig.social?.facebook].filter(Boolean);
  const localBusinessId = `${baseUrl}/#localbusiness`;
  const websiteId = `${baseUrl}/#website`;
  const verifiedReviews =
    reviewsData && !reviewsData.isPlaceholder && Array.isArray(reviewsData.reviews)
      ? reviewsData.reviews.map((rev) => ({
          "@type": "Review",
          author: {
            "@type": "Person",
            name: rev.author
          },
          reviewRating: {
            "@type": "Rating",
            ratingValue: rev.rating,
            bestRating: 5
          },
          reviewBody: rev.quote
        }))
      : null;

  const reviewCount = verifiedReviews ? verifiedReviews.length : 0;
  const avgRating =
    reviewCount > 0
      ? (
          reviewsData.reviews.reduce((sum, r) => sum + Number(r.rating || 5), 0) / reviewCount
        ).toFixed(1)
      : null;

  return [
    {
      "@type": ["LocalBusiness", "Store"],
      "@id": localBusinessId,
      name: "Star Marketing",
      url: baseUrl,
      logo: `${baseUrl}/images/brand/star-marketing-mark.jpg`,
      image: `${baseUrl}/images/brand/star-marketing-logo.jpg`,
      description: siteConfig.business?.description || siteConfig.brand?.subline,
      telephone: siteConfig.contact?.phone,
      email: siteConfig.contact?.email,
      priceRange: "$$",
      founder: {
        "@type": "Person",
        name: "M.A. Quader Siddiqui"
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: "Renuka Complex, Syed Jung Ln, Troop Bazaar, Koti",
        addressLocality: "Hyderabad",
        addressRegion: "Telangana",
        postalCode: "500001",
        addressCountry: "IN"
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 17.3826,
        longitude: 78.4774
      },
      hasMap: siteConfig.contact?.googleMapsLink || undefined,
      areaServed: [
        { "@type": "City", name: "Hyderabad" },
        { "@type": "City", name: "Secunderabad" },
        { "@type": "State", name: "Telangana" }
      ],
      sameAs,
      ...(verifiedReviews && verifiedReviews.length
        ? {
            review: verifiedReviews,
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: avgRating,
              bestRating: "5",
              worstRating: "1",
              reviewCount
            }
          }
        : {})
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: baseUrl,
      name: "Star Marketing",
      publisher: { "@id": localBusinessId },
      potentialAction: {
        "@type": "SearchAction",
        target: `${baseUrl}/products?q={search_term_string}`,
        "query-input": "required name=search_term_string"
      }
    }
  ];
}

function buildBreadcrumbNode(baseUrl, items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((entry, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: entry.name,
      item: `${baseUrl}${entry.path === "/" ? "/" : entry.path}`
    }))
  };
}

function buildFaqNode(faqs) {
  return {
    "@type": "FAQPage",
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer
      }
    }))
  };
}

export function getRouteSeo({
  pathname,
  siteConfig,
  collections = [],
  products = [],
  brands = [],
  reviewsData = null
}) {
  const baseUrl = String(siteConfig?.brand?.website || "https://starmarketinghyd.com").replace(/\/+$/, "");
  const clean = pathname === "/" ? "/" : String(pathname || "/").replace(/\/+$/, "");
  const canonical = `${baseUrl}${clean === "/" ? "/" : clean}`;
  const defaultImage = `${baseUrl}/images/hero-slides/star-marketing-hero-fan.jpg`;
  const coreEntities = buildCoreEntities(baseUrl, siteConfig, reviewsData);

  if (clean === "/") {
    const faqs = getHomeFaqs(siteConfig);
    return {
      title: "Star Marketing Hyderabad — Ceiling Fans, Lighting, Switches & Home Appliances",
      description:
        "Visit Star Marketing at Troop Bazaar, Koti, Hyderabad for Atomberg, Crompton, Havells, Anchor, Goldmedal, Wipro, Philips, Orient & Usha ceiling fans, LED lighting, switches, and home appliances.",
      canonical,
      ogImage: defaultImage,
      ogType: "website",
      noindex: false,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          ...coreEntities,
          {
            "@type": "WebPage",
            "@id": `${canonical}#webpage`,
            url: canonical,
            name: "Star Marketing Hyderabad — Ceiling Fans, Lighting, Switches & Home Appliances",
            isPartOf: { "@id": `${baseUrl}/#website` },
            about: { "@id": `${baseUrl}/#localbusiness` },
            speakable: {
              "@type": "SpeakableSpecification",
              cssSelector: ["h1", ".philosophy-card__heading", ".why-choose-heading"]
            }
          },
          buildFaqNode(faqs)
        ]
      }
    };
  }

  if (clean === "/collections") {
    const publishedCols = collections.filter((c) => c.status === "published");
    return {
      title: "Electrical & Appliance Collections | Star Marketing Hyderabad",
      description:
        "Browse ceiling fans, architectural linear tube lights, decorative chandeliers, and home appliances curated at Star Marketing, Koti, Hyderabad.",
      canonical,
      ogImage: defaultImage,
      ogType: "website",
      noindex: false,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          ...coreEntities,
          buildBreadcrumbNode(baseUrl, [
            { name: "Home", path: "/" },
            { name: "Collections", path: "/collections" }
          ]),
          {
            "@type": "CollectionPage",
            url: canonical,
            name: "Electrical & Appliance Collections — Star Marketing Hyderabad",
            mainEntity: {
              "@type": "ItemList",
              itemListElement: publishedCols.map((col, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: col.title,
                url: `${baseUrl}/collections/${col.slug}`
              }))
            }
          }
        ]
      }
    };
  }

  if (clean.startsWith("/collections/")) {
    const slug = clean.replace("/collections/", "");
    const col = collections.find((c) => c.slug === slug && c.status === "published");
    if (col) {
      const colProducts = products.filter((p) => {
        if (p.status !== "published") return false;
        if (Array.isArray(col.productCategories) && col.productCategories.includes(p.category)) {
          return true;
        }
        if (p.category === col.id) return true;
        return Array.isArray(col.productIds) && col.productIds.includes(p.id);
      });
      const colBrandNames = Array.from(
        new Set(
          colProducts.flatMap((p) =>
            (p.brandIds || []).map((id) => brands.find((b) => b.id === id)?.name).filter(Boolean)
          )
        )
      );
      const faqs = getCollectionFaqs(col, colProducts, colBrandNames, siteConfig);
      return {
        title: `${col.title} in Hyderabad | Star Marketing`,
        description: `${col.description} Available at Star Marketing showroom in Troop Bazaar, Koti, Hyderabad.`,
        canonical,
        ogImage: toAbsUrl(baseUrl, col.heroImage),
        ogType: "website",
        noindex: Boolean(col.isPlaceholder),
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": [
            ...coreEntities,
            buildBreadcrumbNode(baseUrl, [
              { name: "Home", path: "/" },
              { name: "Collections", path: "/collections" },
              { name: col.title, path: `/collections/${col.slug}` }
            ]),
            {
              "@type": "CollectionPage",
              url: canonical,
              name: `${col.title} — Star Marketing Hyderabad`,
              description: col.description,
              mainEntity: {
                "@type": "ItemList",
                itemListElement: colProducts.map((p, idx) => ({
                  "@type": "ListItem",
                  position: idx + 1,
                  name: p.name,
                  url: `${baseUrl}/products/${p.slug}`
                }))
              }
            },
            buildFaqNode(faqs)
          ]
        }
      };
    }
  }

  if (clean === "/products") {
    const publishedProds = products.filter((p) => p.status === "published");
    return {
      title: "Electrical Products Catalogue | Star Marketing Hyderabad",
      description:
        "Shop BLDC ceiling fans, decorative lights, LED panels & tube lights, modular switches, MCB switchgear, and kitchen appliances at Star Marketing in Hyderabad.",
      canonical,
      ogImage: defaultImage,
      ogType: "website",
      noindex: false,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          ...coreEntities,
          buildBreadcrumbNode(baseUrl, [
            { name: "Home", path: "/" },
            { name: "Products", path: "/products" }
          ]),
          {
            "@type": "CollectionPage",
            url: canonical,
            name: "Electrical & Home Appliance Catalogue — Star Marketing Hyderabad",
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: publishedProds.length,
              itemListElement: publishedProds.slice(0, 24).map((p, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: p.name,
                url: `${baseUrl}/products/${p.slug}`
              }))
            }
          }
        ]
      }
    };
  }

  if (clean.startsWith("/products/")) {
    const slug = clean.replace("/products/", "");
    const prod = products.find((p) => p.slug === slug && p.status === "published");
    if (prod) {
    const availableBrands =
        prod.brandIds && prod.brandIds.length
          ? prod.brandIds.map((id) => brands.find((b) => b.id === id)).filter(Boolean)
          : String(prod.manufacturer || "")
              .split("·")
              .map((name) => brands.find((b) => b.name.toLowerCase() === name.trim().toLowerCase()))
              .filter(Boolean);
      const matchingCol = collections.find((c) => c.id === prod.category && c.status === "published");
      const faqs = getProductFaqs(prod, availableBrands, siteConfig);
      const breadcrumbs = [
        { name: "Home", path: "/" },
        { name: "Products", path: "/products" },
        ...(matchingCol ? [{ name: matchingCol.title, path: `/collections/${matchingCol.slug}` }] : []),
        { name: prod.name, path: `/products/${prod.slug}` }
      ];

      const productNode = {
        "@type": "Product",
        name: prod.name,
        description: prod.description || prod.tagline,
        image: toAbsUrl(baseUrl, prod.images?.hero),
        category: prod.categoryLabel,
        url: canonical,
        ...(prod.modelNumber ? { model: prod.modelNumber } : {}),
        ...(availableBrands.length
          ? {
              brand: availableBrands.map((b) => ({
                "@type": "Brand",
                name: b.name
              }))
            }
          : prod.manufacturer
            ? { brand: { "@type": "Brand", name: prod.manufacturer } }
            : {}),
        seller: { "@id": `${baseUrl}/#localbusiness` }
      };

      return {
        title: `${prod.name} in Hyderabad | Star Marketing`,
        description: prod.seo?.description || `${prod.description || prod.tagline} Available at Star Marketing, Troop Bazaar, Koti, Hyderabad.`,
        canonical,
        ogImage: toAbsUrl(baseUrl, prod.images?.hero),
        ogType: "product",
        noindex: Boolean(prod.isPlaceholder),
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": [
            ...coreEntities,
            buildBreadcrumbNode(baseUrl, breadcrumbs),
            productNode,
            buildFaqNode(faqs)
          ]
        }
      };
    }
  }

  if (clean === "/brands") {
    return {
      title: "Authorised Electrical & Appliance Brands in Hyderabad | Star Marketing",
      description:
        "Discover products from Atomberg, Crompton, Havells, Anchor, Goldmedal, GM, Penta, Orient, Usha, Luminous, Wipro, V-Guard, Philips, Prestige, Unichef & Eleenova at Star Marketing Hyderabad.",
      canonical,
      ogImage: defaultImage,
      ogType: "website",
      noindex: false,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          ...coreEntities,
          buildBreadcrumbNode(baseUrl, [
            { name: "Home", path: "/" },
            { name: "Brands", path: "/brands" }
          ]),
          {
            "@type": "CollectionPage",
            url: canonical,
            name: "Partner Electrical & Appliance Brands — Star Marketing Hyderabad",
            mainEntity: {
              "@type": "ItemList",
              itemListElement: brands.map((b, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                name: b.name,
                url: `${baseUrl}/brands/${b.slug}`
              }))
            }
          }
        ]
      }
    };
  }

  if (clean.startsWith("/brands/")) {
    const slug = clean.replace("/brands/", "");
    const brand = brands.find((b) => b.slug === slug || b.id === slug);
    if (brand) {
      const brandProds = products.filter(
        (p) =>
          p.status === "published" &&
          (p.brandId === brand.id ||
            (Array.isArray(p.brandIds) && p.brandIds.includes(brand.id)) ||
            String(p.manufacturer || "")
              .toLowerCase()
              .includes(brand.name.toLowerCase()))
      );
      const brandFaqs = getBrandFaqs(brand, brandProds, siteConfig);
      return {
        title: `${brand.name} Authorised Dealer in Hyderabad | Star Marketing`,
        description: `${brand.summary} Explore ${brand.name} products and specifications at Star Marketing, Troop Bazaar, Koti, Hyderabad.`,
        canonical,
        ogImage: toAbsUrl(baseUrl, brand.logo || defaultImage),
        ogType: "website",
        noindex: false,
        jsonLd: {
          "@context": "https://schema.org",
          "@graph": [
            ...coreEntities,
            buildBreadcrumbNode(baseUrl, [
              { name: "Home", path: "/" },
              { name: "Brands", path: "/brands" },
              { name: brand.name, path: `/brands/${brand.slug}` }
            ]),
            {
              "@type": "CollectionPage",
              url: canonical,
              name: `${brand.name} Electricals & Appliances — Star Marketing Hyderabad`,
              description: brand.summary,
              about: {
                "@type": "Brand",
                name: brand.name,
                url: canonical
              }
            },
            buildFaqNode(brandFaqs)
          ]
        }
      };
    }
  }

  if (clean === "/about") {
    const aboutFaqs = getAboutFaqs(siteConfig, brands);
    return {
      title: "About Star Marketing — Troop Bazaar, Koti, Hyderabad Showroom",
      description:
        "Learn about Star Marketing, founded by M.A. Quader Siddiqui in Troop Bazaar, Koti, Hyderabad — supplying residential ceiling fans, architectural lighting, modular switches, and home appliances.",
      canonical,
      ogImage: `${baseUrl}/images/brand/founder-portrait.jpg`,
      ogType: "website",
      noindex: false,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          ...coreEntities,
          buildBreadcrumbNode(baseUrl, [
            { name: "Home", path: "/" },
            { name: "About", path: "/about" }
          ]),
          {
            "@type": "AboutPage",
            url: canonical,
            name: "About Star Marketing Hyderabad",
            mainEntity: { "@id": `${baseUrl}/#localbusiness` }
          },
          buildFaqNode(aboutFaqs)
        ]
      }
    };
  }

  if (clean === "/gallery") {
    return {
      title: "Showroom Photo & Video Gallery | Star Marketing Hyderabad",
      description:
        "Visual gallery of ceiling fans, BLDC fans, linear tube lights, chandelier lighting, modular switch plates, and home appliances showcased at Star Marketing Hyderabad.",
      canonical,
      ogImage: `${baseUrl}/images/gallery/ceiling-fan-9x16.jpg`,
      ogType: "website",
      noindex: false,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          ...coreEntities,
          buildBreadcrumbNode(baseUrl, [
            { name: "Home", path: "/" },
            { name: "Gallery", path: "/gallery" }
          ]),
          {
            "@type": "ImageGallery",
            url: canonical,
            name: "Star Marketing Showroom Gallery — Hyderabad"
          }
        ]
      }
    };
  }

  if (clean === "/contact") {
    return {
      title: "Contact & Visit Star Marketing — Troop Bazaar, Koti, Hyderabad",
      description: `Reach Star Marketing at ${siteConfig.contact.address} or call/WhatsApp ${siteConfig.contact.phone} for ceiling fan, lighting, switchgear, and home appliance enquiries in Hyderabad.`,
      canonical,
      ogImage: `${baseUrl}/images/brand/founder-portrait.jpg`,
      ogType: "website",
      noindex: false,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          ...coreEntities,
          buildBreadcrumbNode(baseUrl, [
            { name: "Home", path: "/" },
            { name: "Contact", path: "/contact" }
          ]),
          {
            "@type": "ContactPage",
            url: canonical,
            name: "Contact Star Marketing Hyderabad",
            mainEntity: { "@id": `${baseUrl}/#localbusiness` }
          }
        ]
      }
    };
  }

  if (clean === "/faq") {
    const homeFaqs = getHomeFaqs(siteConfig);
    return {
      title: "Frequently Asked Questions | Star Marketing Hyderabad",
      description:
        "Answers about genuine electrical brands, manufacturer warranties, bulk orders, delivery, and showroom enquiries at Star Marketing, Troop Bazaar, Koti, Hyderabad.",
      canonical,
      ogImage: defaultImage,
      ogType: "website",
      noindex: false,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          ...coreEntities,
          buildBreadcrumbNode(baseUrl, [
            { name: "Home", path: "/" },
            { name: "FAQ", path: "/faq" }
          ]),
          buildFaqNode(homeFaqs)
        ]
      }
    };
  }

  if (clean === "/login" || clean === "/signup" || clean === "/account") {
    return {
      title: "Customer Account | Star Marketing Hyderabad",
      description: "Manage your Star Marketing account, saved products, and showroom enquiries.",
      canonical,
      ogImage: defaultImage,
      ogType: "website",
      noindex: true,
      jsonLd: null
    };
  }

  if (clean === "/admin") {
    return {
      title: "Admin Control Panel | Star Marketing",
      description: "Live studio CMS for Star Marketing content.",
      canonical,
      ogImage: defaultImage,
      ogType: "website",
      noindex: true,
      jsonLd: null
    };
  }

  if (clean === "/privacy-policy") {
    return {
      title: "Privacy Policy | Star Marketing Hyderabad",
      description: "Privacy notice and DPDP Act compliance details for Star Marketing Hyderabad.",
      canonical,
      ogImage: defaultImage,
      ogType: "website",
      noindex: false,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          ...coreEntities,
          buildBreadcrumbNode(baseUrl, [
            { name: "Home", path: "/" },
            { name: "Privacy Policy", path: "/privacy-policy" }
          ])
        ]
      }
    };
  }

  if (clean === "/terms-and-conditions") {
    return {
      title: "Terms & Conditions | Star Marketing Hyderabad",
      description: "Terms and conditions for Star Marketing electrical showcase and showroom enquiries in Hyderabad.",
      canonical,
      ogImage: defaultImage,
      ogType: "website",
      noindex: false,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          ...coreEntities,
          buildBreadcrumbNode(baseUrl, [
            { name: "Home", path: "/" },
            { name: "Terms & Conditions", path: "/terms-and-conditions" }
          ])
        ]
      }
    };
  }

  if (clean === "/refund-cancellation") {
    return {
      title: "Refund & Cancellation Policy | Star Marketing Hyderabad",
      description: "Refund, return, exchange, and cancellation policy for Star Marketing Hyderabad.",
      canonical,
      ogImage: defaultImage,
      ogType: "website",
      noindex: false,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          ...coreEntities,
          buildBreadcrumbNode(baseUrl, [
            { name: "Home", path: "/" },
            { name: "Refund & Cancellation Policy", path: "/refund-cancellation" }
          ])
        ]
      }
    };
  }

  if (clean === "/project") {
    return {
      title: "Project Builder — Room & Quotation Planner | Star Marketing Hyderabad",
      description:
        "Organise ceiling fans, LED lighting, modular switches, switchgear, and home appliances by room and request one quotation via WhatsApp.",
      canonical,
      ogImage: defaultImage,
      ogType: "website",
      noindex: false,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          ...coreEntities,
          buildBreadcrumbNode(baseUrl, [
            { name: "Home", path: "/" },
            { name: "Project Builder", path: "/project" }
          ])
        ]
      }
    };
  }

  return {
    title: "Page Not Found | Star Marketing Hyderabad",
    description: "The requested page could not be found.",
    canonical,
    ogImage: defaultImage,
    ogType: "website",
    noindex: true,
    jsonLd: null
  };
}
