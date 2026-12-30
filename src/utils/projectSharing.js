export const PROJECT_ROOMS = [
  "Living Room",
  "Bedroom",
  "Kitchen",
  "Dining Room",
  "Bathroom",
  "Balcony / Outdoor",
  "Office",
  "Whole Home",
  "Other",
  "Unassigned"
];

const ROOM_TO_CODE = {
  "Living Room": "lr",
  Bedroom: "br",
  Kitchen: "kt",
  "Dining Room": "dr",
  Bathroom: "ba",
  "Balcony / Outdoor": "bo",
  Office: "of",
  "Whole Home": "wh",
  Other: "ot",
  Unassigned: "un"
};

const CODE_TO_ROOM = Object.fromEntries(
  Object.entries(ROOM_TO_CODE).map(([room, code]) => [code, room])
);

const MAX_SHARE_URL_LENGTH = 1800;
const MAX_PROJECT_ITEMS = 80;
const MAX_QTY = 999;

export function normalizeRoomName(room) {
  if (typeof room !== "string") return "Unassigned";
  const trimmed = room.trim();
  if (PROJECT_ROOMS.includes(trimmed)) return trimmed;
  if (CODE_TO_ROOM[trimmed]) return CODE_TO_ROOM[trimmed];
  return "Unassigned";
}

export function sanitizeQuantity(qty) {
  const num = Number(qty);
  if (!Number.isFinite(num)) return 1;
  return Math.min(MAX_QTY, Math.max(1, Math.round(num)));
}

export function sanitizeProjectName(name) {
  const clean = String(name || "").replace(/\s+/g, " ").trim().slice(0, 80);
  return clean || "My Home Project";
}

function toBase64Url(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(encoded) {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Encodes a project into a compact, versioned share URL (/project?p=...).
 * Returns { ok: true, url } or { ok: false, tooLong: true } if it exceeds safe URL length.
 */
export function buildShareableProjectUrl(project, origin = "") {
  const baseOrigin =
    origin || (typeof window !== "undefined" ? window.location.origin : "https://starmarketinghyd.com");
  const items = Array.isArray(project?.items) ? project.items : [];
  if (items.length === 0) {
    return { ok: false, empty: true, url: "" };
  }

  const payload = {
    v: 1,
    n: sanitizeProjectName(project.name),
    i: items.slice(0, MAX_PROJECT_ITEMS).map((item) => [
      String(item.productId || "").slice(0, 80),
      ROOM_TO_CODE[normalizeRoomName(item.room)] || "un",
      sanitizeQuantity(item.qty)
    ])
  };

  try {
    const token = toBase64Url(JSON.stringify(payload));
    const url = `${baseOrigin}/project?p=${token}`;
    if (url.length > MAX_SHARE_URL_LENGTH) {
      return { ok: false, tooLong: true, url: "" };
    }
    return { ok: true, url };
  } catch {
    return { ok: false, tooLong: true, url: "" };
  }
}

/**
 * Parses and validates a shared project token from ?p=...
 * Never throws; returns { ok: true, project } or { ok: false, error }.
 */
export function parseSharedProjectToken(token) {
  if (!token || typeof token !== "string") {
    return { ok: false, error: "No shared project data found." };
  }
  if (token.length > 2500 || !/^[A-Za-z0-9\-_]+$/.test(token)) {
    return { ok: false, error: "This shared project link appears malformed or incomplete." };
  }

  try {
    const rawJson = fromBase64Url(token);
    const parsed = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== "object" || parsed.v !== 1 || !Array.isArray(parsed.i)) {
      return { ok: false, error: "This shared project link uses an unsupported or outdated format." };
    }
    if (parsed.i.length === 0 || parsed.i.length > MAX_PROJECT_ITEMS) {
      return { ok: false, error: "This shared project link has an invalid number of items." };
    }

    const mergedMap = new Map();
    for (const row of parsed.i) {
      if (!Array.isArray(row) || row.length < 3) {
        return { ok: false, error: "Some items in this shared project link are corrupted." };
      }
      const productId = typeof row[0] === "string" ? row[0].trim().slice(0, 80) : "";
      if (!productId || !/^[a-zA-Z0-9_-]+$/.test(productId)) {
        return { ok: false, error: "This shared project link contains invalid product IDs." };
      }
      const room = normalizeRoomName(row[1]);
      const qtyNum = Number(row[2]);
      if (!Number.isFinite(qtyNum) || qtyNum < 1 || qtyNum > MAX_QTY) {
        return { ok: false, error: "This shared project link contains unreasonable quantities." };
      }
      const qty = Math.round(qtyNum);
      const key = `${productId}::${room}`;
      if (mergedMap.has(key)) {
        const existing = mergedMap.get(key);
        existing.qty = Math.min(MAX_QTY, existing.qty + qty);
      } else {
        mergedMap.set(key, { productId, room, qty });
      }
    }

    return {
      ok: true,
      project: {
        name: sanitizeProjectName(parsed.n),
        items: Array.from(mergedMap.values())
      }
    };
  } catch {
    return { ok: false, error: "Could not read this shared project link. It may be corrupted." };
  }
}

/**
 * Formats a clean, plain-text WhatsApp quotation message grouped by room.
 */
export function buildProjectQuotationMessage({ projectName, groupedRooms, shareUrl }) {
  const lines = [
    "Hello Star Marketing,",
    "",
    "I would like to request a quotation for my home project.",
    "",
    `Project: ${sanitizeProjectName(projectName)}`,
    ""
  ];

  for (const group of groupedRooms) {
    lines.push(group.room.toUpperCase());
    group.entries.forEach((entry, index) => {
      const label = entry.product ? entry.product.name : `Product (${entry.productId})`;
      lines.push(`${index + 1}. ${label} — Qty: ${entry.qty}`);
    });
    lines.push("");
  }

  lines.push("Please help me with product availability, suitable options, and a quotation.");
  if (shareUrl) {
    lines.push("");
    lines.push(`Project link: ${shareUrl}`);
  }
  lines.push("");
  lines.push("Thank you.");

  return lines.join("\n");
}
