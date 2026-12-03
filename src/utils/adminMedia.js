export function slugify(text) {
  return String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const ALLOWED_RASTER_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
  "image/gif"
]);

export function readImageFileAsDataUrl(file, maxDimension = 1280) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No file selected"));
      return;
    }

    if (file.type === "image/svg+xml" || /\.svg$/i.test(file.name || "")) {
      reject(new Error("SVG uploads are disabled for security. Please upload a PNG, JPG, or WebP image."));
      return;
    }

    if (file.type && !ALLOWED_RASTER_TYPES.has(file.type)) {
      reject(new Error("Unsupported image format. Please choose a PNG, JPG, WebP, or GIF file."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Failed to read image file"));
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(String(reader.result || ""));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
        resolve(canvas.toDataURL(mime, 0.85));
      };
      img.onerror = () => reject(new Error("Invalid image format"));
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

export function readVideoFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No video selected"));
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      reject(
        new Error(
          "Video file exceeds 4 MB for browser storage. Host the MP4/WebM file in public/videos/ or paste a direct video URL instead."
        )
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read video file"));
    reader.readAsDataURL(file);
  });
}
