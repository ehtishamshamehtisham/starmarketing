import { Hono } from "hono";
import { cors } from "hono/cors";
import { sign, verify } from "hono/jwt";
import { neon } from "@neondatabase/serverless";

const app = new Hono();

const PBKDF2_ITERATIONS = 100000;

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function fromHex(hex) {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.slice(i, i + 2), 16);
  }
  return bytes;
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    keyMaterial,
    256
  );
  return `${toHex(salt)}:${toHex(derived)}`;
}

async function verifyPassword(password, storedHash) {
  const [saltHex, hashHex] = String(storedHash || "").split(":");
  if (!saltHex || !hashHex) return false;
  const salt = fromHex(saltHex);
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derived = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    keyMaterial,
    256
  );
  const actualHex = toHex(derived);
  if (actualHex.length !== hashHex.length) return false;
  let diff = 0;
  for (let i = 0; i < actualHex.length; i += 1) {
    diff |= actualHex.charCodeAt(i) ^ hashHex.charCodeAt(i);
  }
  return diff === 0;
}

function getDb(c) {
  if (!c.env.DATABASE_URL) {
    throw new Error("DATABASE_URL secret is not configured.");
  }
  return neon(c.env.DATABASE_URL);
}

async function getAuthUser(c) {
  const auth = c.req.header("Authorization") || "";
  if (!auth.startsWith("Bearer ") || !c.env.JWT_SECRET) return null;
  const token = auth.slice(7).trim();
  try {
    return await verify(token, c.env.JWT_SECRET, "HS256");
  } catch {
    return null;
  }
}

function hasAdminAccess(c, jwtUser) {
  if (jwtUser?.role === "admin") return true;
  const adminHeader = c.req.header("X-Admin-Key") || "";
  return Boolean(c.env.ADMIN_SECRET && adminHeader && adminHeader === c.env.ADMIN_SECRET);
}

app.use("/api/*", async (c, next) => {
  const allowed = String(c.env.ALLOWED_ORIGINS || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  const middleware = cors({
    origin: (origin) => {
      if (!origin) return allowed[0] || "*";
      if (allowed.includes(origin)) return origin;
      if (origin.endsWith(".pages.dev")) return origin;
      return allowed[0] || "";
    },
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "X-Admin-Key"]
  });

  return middleware(c, next);
});

app.get("/api/health", async (c) => {
  try {
    const sql = getDb(c);
    await sql`SELECT 1`;
    return c.json({ ok: true, db: "connected" });
  } catch (err) {
    return c.json({ ok: false, error: err.message }, 500);
  }
});

app.post("/api/auth/signup", async (c) => {
  try {
    const body = await c.req.json();
    const name = String(body?.name || "").trim().slice(0, 80);
    const phone = String(body?.phone || "").replace(/\D/g, "").slice(-10);
    const email = String(body?.email || "").trim().toLowerCase().slice(0, 120);
    const buyerType = String(body?.buyerType || "Homeowner").trim().slice(0, 40);
    const city = String(body?.city || "").trim().slice(0, 80);
    const password = String(body?.password || "");

    if (!name) return c.json({ ok: false, error: "Full name is required." }, 400);
    if (phone.length < 10) return c.json({ ok: false, error: "Valid 10-digit phone number is required." }, 400);
    if (!email.includes("@")) return c.json({ ok: false, error: "Valid email address is required." }, 400);
    if (password.length < 6) return c.json({ ok: false, error: "Password must be at least 6 characters." }, 400);

    const sql = getDb(c);
    const existing = await sql`SELECT id FROM users WHERE phone = ${phone} OR email = ${email} LIMIT 1`;
    if (existing.length > 0) {
      return c.json({ ok: false, error: "An account with this phone number or email already exists." }, 409);
    }

    const id = `user-${crypto.randomUUID()}`;
    const passwordHash = await hashPassword(password);

    await sql`
      INSERT INTO users (id, name, phone, email, buyer_type, city, role, password_hash)
      VALUES (${id}, ${name}, ${phone}, ${email}, ${buyerType}, ${city}, 'customer', ${passwordHash})
    `;

    const user = { id, name, phone, email, buyerType, city, role: "customer" };
    const token = await sign(
      { sub: id, role: "customer", exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30 },
      c.env.JWT_SECRET,
      "HS256"
    );

    return c.json({ ok: true, token, user, likedIds: [] }, 201);
  } catch (err) {
    return c.json({ ok: false, error: err.message || "Signup failed." }, 500);
  }
});

app.post("/api/auth/login", async (c) => {
  try {
    const body = await c.req.json();
    const rawId = String(body?.identifier || "").trim().toLowerCase();
    const phoneDigits = rawId.replace(/\D/g, "").slice(-10);
    const password = String(body?.password || "");

    if (!rawId || !password) {
      return c.json({ ok: false, error: "Phone/email and password are required." }, 400);
    }

    const sql = getDb(c);
    const rows = await sql`
      SELECT id, name, phone, email, buyer_type, city, role, password_hash
      FROM users
      WHERE email = ${rawId} OR (${phoneDigits.length >= 10} AND phone = ${phoneDigits})
      LIMIT 1
    `;

    if (!rows.length || !(await verifyPassword(password, rows[0].password_hash))) {
      return c.json({ ok: false, error: "Invalid phone/email or password." }, 401);
    }

    const row = rows[0];
    const likesRows = await sql`SELECT product_id FROM user_likes WHERE user_id = ${row.id}`;
    const likedIds = likesRows.map((r) => r.product_id);

    const user = {
      id: row.id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      buyerType: row.buyer_type,
      city: row.city,
      role: row.role
    };

    const token = await sign(
      { sub: row.id, role: row.role, exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 30 },
      c.env.JWT_SECRET,
      "HS256"
    );

    return c.json({ ok: true, token, user, likedIds });
  } catch (err) {
    return c.json({ ok: false, error: err.message || "Login failed." }, 500);
  }
});

app.get("/api/auth/me", async (c) => {
  const jwtUser = await getAuthUser(c);
  if (!jwtUser?.sub) return c.json({ ok: false, error: "Unauthorized" }, 401);

  const sql = getDb(c);
  const rows = await sql`
    SELECT id, name, phone, email, buyer_type, city, role
    FROM users
    WHERE id = ${jwtUser.sub}
    LIMIT 1
  `;
  if (!rows.length) return c.json({ ok: false, error: "User not found" }, 404);

  const likesRows = await sql`SELECT product_id FROM user_likes WHERE user_id = ${rows[0].id}`;
  const row = rows[0];
  return c.json({
    ok: true,
    user: {
      id: row.id,
      name: row.name,
      phone: row.phone,
      email: row.email,
      buyerType: row.buyer_type,
      city: row.city,
      role: row.role
    },
    likedIds: likesRows.map((r) => r.product_id)
  });
});

app.post("/api/likes/toggle", async (c) => {
  const jwtUser = await getAuthUser(c);
  if (!jwtUser?.sub) return c.json({ ok: false, error: "Unauthorized" }, 401);

  const body = await c.req.json();
  const productId = String(body?.productId || "").trim().slice(0, 80);
  if (!productId) return c.json({ ok: false, error: "productId is required" }, 400);

  const sql = getDb(c);
  const existing = await sql`
    SELECT 1 FROM user_likes WHERE user_id = ${jwtUser.sub} AND product_id = ${productId} LIMIT 1
  `;

  if (existing.length) {
    await sql`DELETE FROM user_likes WHERE user_id = ${jwtUser.sub} AND product_id = ${productId}`;
  } else {
    await sql`INSERT INTO user_likes (user_id, product_id) VALUES (${jwtUser.sub}, ${productId}) ON CONFLICT DO NOTHING`;
  }

  const likesRows = await sql`SELECT product_id FROM user_likes WHERE user_id = ${jwtUser.sub}`;
  return c.json({ ok: true, likedIds: likesRows.map((r) => r.product_id) });
});

app.post("/api/enquiries", async (c) => {
  try {
    const body = await c.req.json();
    const name = String(body?.name || "").trim().slice(0, 120);
    const phone = String(body?.phone || "").trim().slice(0, 30);
    const email = String(body?.email || "").trim().slice(0, 120);
    const category = String(body?.category || "").trim().slice(0, 120);
    const message = String(body?.message || "").trim().slice(0, 2000);
    const source = String(body?.source || "contact").trim().slice(0, 40);

    if (!name || !phone) {
      return c.json({ ok: false, error: "Name and phone number are required." }, 400);
    }

    const id = `enq-${crypto.randomUUID()}`;
    const sql = getDb(c);
    await sql`
      INSERT INTO enquiries (id, name, phone, email, category, message, source)
      VALUES (${id}, ${name}, ${phone}, ${email}, ${category}, ${message}, ${source})
    `;

    return c.json({ ok: true, id }, 201);
  } catch (err) {
    return c.json({ ok: false, error: err.message || "Could not submit enquiry." }, 500);
  }
});

app.get("/api/enquiries", async (c) => {
  const jwtUser = await getAuthUser(c);
  if (!hasAdminAccess(c, jwtUser)) return c.json({ ok: false, error: "Forbidden" }, 403);

  const sql = getDb(c);
  const rows = await sql`
    SELECT id, name, phone, email, category, message, source, status, created_at
    FROM enquiries
    ORDER BY created_at DESC
    LIMIT 200
  `;
  return c.json({ ok: true, enquiries: rows });
});

app.get("/api/content", async (c) => {
  const sql = getDb(c);
  const rows = await sql`SELECT payload, updated_at FROM site_content WHERE id = 'main' LIMIT 1`;
  if (!rows.length) return c.json({ ok: true, content: null });
  return c.json({ ok: true, content: rows[0].payload, updatedAt: rows[0].updated_at });
});

app.put("/api/content", async (c) => {
  const jwtUser = await getAuthUser(c);
  if (!hasAdminAccess(c, jwtUser)) return c.json({ ok: false, error: "Forbidden" }, 403);

  const body = await c.req.json();
  if (!body || typeof body !== "object") {
    return c.json({ ok: false, error: "Invalid content payload" }, 400);
  }

  const sql = getDb(c);
  await sql`
    INSERT INTO site_content (id, payload, updated_at)
    VALUES ('main', ${JSON.stringify(body)}::jsonb, NOW())
    ON CONFLICT (id) DO UPDATE SET payload = EXCLUDED.payload, updated_at = NOW()
  `;
  return c.json({ ok: true });
});

export default app;
