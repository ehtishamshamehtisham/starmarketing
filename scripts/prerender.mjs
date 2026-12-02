import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist");
const ssrDir = path.join(rootDir, "dist-ssr");

const readJson = (relPath) =>
  JSON.parse(fs.readFileSync(path.join(rootDir, relPath), "utf8").replace(/^\uFEFF/, ""));

const collections = readJson("src/data/collections.json").collections.filter(
  (c) => c.status === "published"
);

const products = readJson("src/data/products.json").products.filter(
  (p) => p.status === "published"
);

const siteConfig = readJson("src/data/siteConfig.json");

const routes = [
  "/",
  "/collections",
  "/products",
  "/brands",
  ...collections.map((c) => `/collections/${c.slug}`),
  ...products.map((p) => `/products/${p.slug}`),
  "/about",
  "/gallery",
  "/contact",
  "/privacy-policy"
];

const template = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
const { render } = await import(pathToFileURL(path.join(ssrDir, "entry-server.js")).href);

function getMeta(route) {
  const base = siteConfig.brand.website.replace(/\/$/, "");
  const canonical = `${base}${route === "/" ? "/" : route}`;

  if (route === "/") {
    return {
      title: "STAR MARKETING — Elevate the Everyday",
      description: siteConfig.brand.subline,
      canonical,
      noindex: false
    };
  }
  if (route === "/collections") {
    return {
      title: "Collections | STAR MARKETING",
      description: "Explore curated electrical collections from Star Marketing.",
      canonical,
      noindex: false
    };
  }
  if (route === "/products") {
    return {
      title: "Products | STAR MARKETING",
      description: "Browse curated ceiling fans, tube lights, decorative lighting, and home appliances from Star Marketing.",
      canonical,
      noindex: false
    };
  }
  if (route === "/brands") {
    return {
      title: "Partner Brands | STAR MARKETING",
      description: "Explore leading electrical brands brought to you by Star Marketing.",
      canonical,
      noindex: false
    };
  }
  if (route.startsWith("/collections/")) {
    const slug = route.replace("/collections/", "");
    const col = collections.find((c) => c.slug === slug);
    return {
      title: `${col?.title || "Collection"} | STAR MARKETING`,
      description: col?.description || siteConfig.brand.subline,
      canonical,
      noindex: Boolean(col?.isPlaceholder)
    };
  }
  if (route.startsWith("/products/")) {
    const slug = route.replace("/products/", "");
    const prod = products.find((p) => p.slug === slug);
    return {
      title: prod?.seo?.title || `${prod?.name || "Product"} | STAR MARKETING`,
      description: prod?.seo?.description || prod?.tagline || siteConfig.brand.subline,
      canonical,
      noindex: Boolean(prod?.isPlaceholder)
    };
  }
  if (route === "/about") {
    return {
      title: "About | STAR MARKETING",
      description: siteConfig.business.description,
      canonical,
      noindex: false
    };
  }
  if (route === "/gallery") {
    return {
      title: "Gallery | STAR MARKETING",
      description: "Visual gallery of Star Marketing electrical appliances and lighting.",
      canonical,
      noindex: false
    };
  }
  if (route === "/contact") {
    return {
      title: "Contact & Enquiries | STAR MARKETING",
      description: "Submit an enquiry for Star Marketing electrical appliances and lighting.",
      canonical,
      noindex: false
    };
  }
  return {
    title: "Privacy Policy | STAR MARKETING",
    description: "Privacy notice for Star Marketing.",
    canonical,
    noindex: false
  };
}

for (const route of routes) {
  const appHtml = render(route);
  const meta = getMeta(route);
  const escapedDesc = meta.description.replace(/"/g, "&quot;");
  const headTags = [
    `<link rel="canonical" href="${meta.canonical}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${meta.title.replace(/"/g, "&quot;")}" />`,
    `<meta property="og:description" content="${escapedDesc}" />`,
    `<meta property="og:url" content="${meta.canonical}" />`,
    meta.noindex ? `<meta name="robots" content="noindex, nofollow" />` : ""
  ]
    .filter(Boolean)
    .join("\n    ");

  let html = template
    .replace(/<title>.*?<\/title>/, `<title>${meta.title}</title>`)
    .replace(
      /<meta\s+name="description"[\s\S]*?\/>/,
      `<meta name="description" content="${escapedDesc}" />`
    )
    .replace("<!--app-head-->", headTags)
    .replace("<!--app-html-->", appHtml);

  const outPath =
    route === "/"
      ? path.join(distDir, "index.html")
      : path.join(distDir, route.slice(1), "index.html");

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, "utf8");
}

// Branded 404 fallback page
const notFoundHtml = template
  .replace(/<title>.*?<\/title>/, "<title>404 | STAR MARKETING</title>")
  .replace("<!--app-head-->", `<meta name="robots" content="noindex, nofollow" />`)
  .replace("<!--app-html-->", render("/404-not-found"));
fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf8");

// Generate sitemap.xml (excluding placeholder routes)
const indexableRoutes = routes.filter((r) => !getMeta(r).noindex);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexableRoutes
  .map((r) => `  <url><loc>${siteConfig.brand.website.replace(/\/$/, "")}${r}</loc></url>`)
  .join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemap, "utf8");

// Generate robots.txt
const robots = `User-agent: *
Allow: /
Sitemap: ${siteConfig.brand.website.replace(/\/$/, "")}/sitemap.xml
`;
fs.writeFileSync(path.join(distDir, "robots.txt"), robots, "utf8");

// Clean up temporary SSR directory
fs.rmSync(ssrDir, { recursive: true, force: true, maxRetries: 6, retryDelay: 250 });

console.log(`Prerendered ${routes.length} static routes + 404.html + sitemap.xml + robots.txt`);

