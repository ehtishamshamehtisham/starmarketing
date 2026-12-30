import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { getRouteSeo } from "../src/utils/seoSchemas.js";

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

const brands = readJson("src/data/brands.json").brands;
const reviewsData = readJson("src/data/reviews.json");
const siteConfig = readJson("src/data/siteConfig.json");
const baseUrl = String(siteConfig.brand.website || "https://starmarketinghyd.com").replace(/\/+$/, "");

const routes = [
  "/",
  "/collections",
  "/products",
  "/brands",
  ...collections.map((c) => `/collections/${c.slug}`),
  ...products.map((p) => `/products/${p.slug}`),
  ...brands.map((b) => `/brands/${b.slug}`),
  "/about",
  "/gallery",
  "/contact",
  "/project",
  "/faq",
  "/privacy-policy",
  "/terms-and-conditions",
  "/refund-cancellation"
];

const template = fs.readFileSync(path.join(distDir, "index.html"), "utf8");
let ssrEntryPath = path.join(ssrDir, "entry-server.js");
if (!fs.existsSync(ssrEntryPath)) {
  const assetsDir = path.join(ssrDir, "assets");
  const candidate = fs.existsSync(assetsDir)
    ? fs.readdirSync(assetsDir).find((f) => /^entry-server.*\.js$/.test(f))
    : null;
  if (candidate) ssrEntryPath = path.join(assetsDir, candidate);
}
const { render } = await import(pathToFileURL(ssrEntryPath).href);

const escapeAttr = (value) => String(value || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const escapeText = (value) => String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

for (const route of routes) {
  const appHtml = render(route);
  const meta = getRouteSeo({
    pathname: route,
    siteConfig,
    collections,
    products,
    brands,
    reviewsData
  });

  const escapedDesc = escapeAttr(meta.description);
  const escapedTitle = escapeAttr(meta.title);
  const escapedImg = escapeAttr(meta.ogImage);

  const headTags = [
    `<link rel="canonical" href="${escapeAttr(meta.canonical)}" />`,
    `<meta property="og:type" content="${escapeAttr(meta.ogType || "website")}" />`,
    `<meta property="og:site_name" content="Star Marketing" />`,
    `<meta property="og:locale" content="en_IN" />`,
    `<meta property="og:title" content="${escapedTitle}" />`,
    `<meta property="og:description" content="${escapedDesc}" />`,
    `<meta property="og:url" content="${escapeAttr(meta.canonical)}" />`,
    `<meta property="og:image" content="${escapedImg}" />`,
    `<meta property="og:image:secure_url" content="${escapedImg}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${escapedTitle}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapedTitle}" />`,
    `<meta name="twitter:description" content="${escapedDesc}" />`,
    `<meta name="twitter:image" content="${escapedImg}" />`,
    meta.noindex ? `<meta name="robots" content="noindex, nofollow" />` : "",
    meta.jsonLd
      ? `<script id="seo-jsonld" type="application/ld+json">${JSON.stringify(meta.jsonLd)}</script>`
      : ""
  ]
    .filter(Boolean)
    .join("\n    ");

  let html = template
    .replace(/<title>.*?<\/title>/, `<title>${escapeText(meta.title)}</title>`)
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
  .replace(/<title>.*?<\/title>/, "<title>404 | Star Marketing Hyderabad</title>")
  .replace("<!--app-head-->", `<meta name="robots" content="noindex, nofollow" />`)
  .replace("<!--app-html-->", render("/404-not-found"));
fs.writeFileSync(path.join(distDir, "404.html"), notFoundHtml, "utf8");

// Generate dynamic sitemap.xml (excluding noindex routes)
const todayIso = new Date().toISOString().split("T")[0];
const indexableRoutes = routes.filter(
  (r) =>
    !getRouteSeo({
      pathname: r,
      siteConfig,
      collections,
      products,
      brands
    }).noindex
);

function getSitemapEntryMeta(route) {
  if (route === "/") return { changefreq: "weekly", priority: "1.0" };
  if (route === "/collections" || route === "/products" || route === "/brands") {
    return { changefreq: "weekly", priority: "0.9" };
  }
  if (route.startsWith("/collections/") || route.startsWith("/products/") || route.startsWith("/brands/")) {
    return { changefreq: "weekly", priority: "0.8" };
  }
  if (route === "/privacy-policy" || route === "/terms-and-conditions" || route === "/refund-cancellation") {
    return { changefreq: "yearly", priority: "0.3" };
  }
  return { changefreq: "monthly", priority: "0.7" };
}

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexableRoutes
  .map((r) => {
    const { changefreq, priority } = getSitemapEntryMeta(r);
    return `  <url>
    <loc>${baseUrl}${r === "/" ? "/" : r}</loc>
    <lastmod>${todayIso}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
  })
  .join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemap, "utf8");

// Generate robots.txt
const robots = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /account
Disallow: /login
Disallow: /signup

User-agent: GPTBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
# LLMs & Answer Engines guide: ${baseUrl}/llms.txt
`;
fs.writeFileSync(path.join(distDir, "robots.txt"), robots, "utf8");

// Generate noindex SPA shell pages for client-only routes so direct visits/refreshes don't 404 on static hosting
const appShellRoutes = [
  { route: "/admin", title: "Admin — Star Marketing" },
  { route: "/login", title: "Login — Star Marketing" },
  { route: "/signup", title: "Sign Up — Star Marketing" },
  { route: "/account", title: "Account — Star Marketing" }
];

for (const { route, title } of appShellRoutes) {
  let shellHtml = template.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeText(title)}</title>`);
  shellHtml = shellHtml.replace(
    "<!--app-head-->",
    `<meta name="robots" content="noindex, nofollow" />\n    <link rel="canonical" href="${escapeAttr(`${baseUrl}${route}`)}" />`
  );
  shellHtml = shellHtml.replace("<!--app-html-->", "");
  const outPath = path.join(distDir, route.slice(1), "index.html");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, shellHtml, "utf8");
}

// Clean up temporary SSR directory
fs.rmSync(ssrDir, { recursive: true, force: true, maxRetries: 6, retryDelay: 250 });

console.log(`Prerendered ${routes.length} static routes + 404.html + sitemap.xml + robots.txt`);
