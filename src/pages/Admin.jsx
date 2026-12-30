import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useSiteContent } from "../context/SiteContentContext";
import {
  readImageFileAsDataUrl,
  readVideoFileAsDataUrl,
  slugify,
} from "../utils/adminMedia";
import { sanitizeGoogleMapsUrl, sanitizeSafeUrl } from "../utils/urlSecurity";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", hint: "Start here · All pages" },
  { id: "enquiries", label: "Messages", hint: "Customer enquiries" },
  { id: "users", label: "Users & Logins", hint: "Registered accounts" },
  { id: "landing", label: "Home Page", hint: "Hero, Video, Gallery, Profile" },
  { id: "brands", label: "Our Brands", hint: "Logos, descriptions & points" },
  { id: "products", label: "Products", hint: "Catalog, photos & brand links" },
  { id: "about", label: "About Page", hint: "Story & single portrait" },
  { id: "gallery", label: "Gallery Page", hint: "Showroom photos" },
  { id: "contact", label: "Contact & Shop", hint: "Phone, WhatsApp, address" },
  { id: "backup", label: "Backup & Reset", hint: "Save file or restore defaults" },
];

const HOME_SUBSECTIONS = [
  { id: "hero", label: "1. Top Hero Banner", desc: "Big sliding videos & photos at the top of Home" },
  { id: "philosophy", label: "2. Story Photo / Video", desc: "Middle showcase (switch to video later)" },
  { id: "gallery", label: "3. Home Photo Strip", desc: "4 gallery highlights on Home" },
  { id: "profile", label: "4. Owner Profile Card", desc: "Founder photo & intro on Home" },
];

const PRODUCT_CATEGORIES = [
  { id: "ceiling-fans", label: "Ceiling Fans" },
  { id: "fans-air", label: "Fans & Ventilation" },
  { id: "led-lighting", label: "LED Lighting" },
  { id: "decorative-lighting", label: "Decorative Lighting" },
  { id: "modular-switches", label: "Modular Switches" },
  { id: "switchgear", label: "Switchgear & Protection" },
  { id: "electrical-accessories", label: "Wiring & Accessories" },
  { id: "home-appliances", label: "Home Appliances" },
];

const GALLERY_CATEGORIES = [
  "Ceiling Fans",
  "Tube Lights",
  "LED Lighting",
  "Decorative Lighting",
  "Modular Switches",
  "Switchgear & Wiring",
  "Home Appliances",
  "Showroom Film",
  "Living Spaces",
];

function SectionTop({ title, subtitle, liveTo, liveLabel, action }) {
  return (
    <div className="admin-section-top">
      <div>
        <div className="admin-saved-badge">
          <span className="admin-saved-dot" aria-hidden="true" />
          Changes save automatically
        </div>
        <h2 className="admin-card-title">{title}</h2>
        {subtitle ? <p className="admin-section-desc">{subtitle}</p> : null}
      </div>
      <div className="admin-row-actions">
        {liveTo ? (
          <Link to={liveTo} className="admin-btn admin-btn-secondary">
            {liveLabel || "View Page"} ↗
          </Link>
        ) : null}
        {action}
      </div>
    </div>
  );
}

function Field({
  label,
  help,
  value,
  onChange,
  placeholder = "",
  multiline = false,
  rows = 3,
}) {
  return (
    <div className="admin-field">
      <label className="admin-label">{label}</label>
      {help ? <p className="admin-field-help">{help}</p> : null}
      {multiline ? (
        <textarea
          className="admin-textarea"
          rows={rows}
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      ) : (
        <input
          type="text"
          className="admin-input"
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

function SafeUrlField({
  label,
  value,
  onChange,
  validator = (val) => sanitizeSafeUrl(val),
  errorText = "Enter a valid https:// URL.",
  placeholder = "https://...",
}) {
  const [draft, setDraft] = useState(value || "");
  const [err, setErr] = useState("");

  useEffect(() => {
    setDraft(value || "");
    setErr("");
  }, [value]);

  const handleChange = (e) => {
    const raw = e.target.value;
    setDraft(raw);
    const trimmed = raw.trim();
    if (!trimmed) {
      setErr("");
      onChange("");
      return;
    }
    const safe = validator(trimmed);
    if (safe) {
      setErr("");
      onChange(safe);
    }
  };

  const handleBlur = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const safe = validator(trimmed);
    if (!safe) {
      setErr(errorText);
    } else {
      setErr("");
      setDraft(safe);
    }
  };

  return (
    <div className="admin-field">
      <label className="admin-label">{label}</label>
      <input
        type="text"
        className="admin-input"
        value={draft}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={placeholder}
      />
      {err ? <p className="admin-inline-error">{err}</p> : null}
    </div>
  );
}

function VisualMediaPicker({
  label,
  help,
  value,
  onChange,
  mediaType = "image",
  compact = false,
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [draftUrl, setDraftUrl] = useState(value?.startsWith("data:") ? "" : value || "");
  const inputRef = useRef(null);

  useEffect(() => {
    setDraftUrl(value?.startsWith("data:") ? "" : value || "");
    setError("");
  }, [value]);

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      const dataUrl =
        mediaType === "video"
          ? await readVideoFileAsDataUrl(file)
          : await readImageFileAsDataUrl(file);
      onChange(dataUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load file.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className={`admin-media-box ${compact ? "admin-media-box--compact" : ""}`}>
      <div className="admin-media-preview-slot">
        {value ? (
          mediaType === "video" ? (
            <video src={value} controls muted playsInline className="admin-media-thumb-video" />
          ) : (
            <img src={value} alt={label} className="admin-media-thumb" />
          )
        ) : (
          <div className="admin-media-empty">
            No {mediaType === "video" ? "video" : "photo"} added yet
          </div>
        )}
      </div>

      <div className="admin-media-info">
        <div className="admin-label">{label}</div>
        {help ? <p className="admin-field-help">{help}</p> : null}

        <div className="admin-media-btn-row">
          <label className="admin-btn admin-btn-primary admin-upload-btn">
            {busy
              ? "Uploading..."
              : value
              ? `Change ${mediaType === "video" ? "Video" : "Photo"}`
              : `Upload ${mediaType === "video" ? "Video" : "Photo"}`}
            <input
              ref={inputRef}
              type="file"
              accept={
                mediaType === "video"
                  ? "video/mp4,video/webm,video/ogg"
                  : "image/png,image/jpeg,image/webp,image/gif"
              }
              onChange={handleFileChange}
              hidden
            />
          </label>
          {value ? (
            <button
              type="button"
              className="admin-btn admin-btn-ghost admin-btn-sm"
              onClick={() => onChange("")}
            >
              Remove
            </button>
          ) : null}
        </div>

        <input
          type="text"
          className="admin-input admin-input-subtle"
          value={draftUrl}
          onChange={(e) => {
            const raw = e.target.value;
            setDraftUrl(raw);
            if (!raw.trim()) {
              setError("");
              onChange("");
              return;
            }
            const safe = sanitizeSafeUrl(raw, { allowDataMedia: true });
            if (safe) {
              setError("");
              onChange(safe);
            }
          }}
          onBlur={() => {
            const trimmed = draftUrl.trim();
            if (!trimmed) return;
            const safe = sanitizeSafeUrl(trimmed, { allowDataMedia: true });
            if (!safe) {
              setError("Enter a valid https:// URL or relative / path.");
            }
          }}
          placeholder={
            value?.startsWith("data:")
              ? "Uploaded from your computer (or paste a https:// URL to replace)"
              : `Or paste a https:// ${mediaType} link or /images/... path`
          }
        />

        {error ? <p className="admin-inline-error">{error}</p> : null}
      </div>
    </div>
  );
}

function OverviewTab({ content, onNavigate }) {
  const enquiries = content.enquiries || [];
  const unreadEnquiries = enquiries.filter((e) => e.status === "unread").length;
  let savedUsersCount = 0;
  let loggedInName = "";
  if (typeof window !== "undefined") {
    try {
      const rawU = window.localStorage.getItem("starmarketing_users_v1");
      const parsedU = rawU ? JSON.parse(rawU) : [];
      savedUsersCount = Array.isArray(parsedU) ? parsedU.length : 0;
      const rawS = window.localStorage.getItem("starmarketing_session_v1");
      const parsedS = rawS ? JSON.parse(rawS) : null;
      loggedInName = parsedS?.name || parsedS?.email || "";
    } catch {
      // Ignore storage error
    }
  }

  const cards = [
    {
      tab: "enquiries",
      title: "Customer Messages",
      liveTo: "/contact",
      count:
        unreadEnquiries > 0
          ? `${unreadEnquiries} New Message${unreadEnquiries > 1 ? "s" : ""} · ${enquiries.length} Total`
          : `${enquiries.length} Total Enquiries`,
      desc: "View every enquiry sent from the Contact form, see new message alerts, and reply via WhatsApp, call, or email.",
    },
    {
      tab: "users",
      title: "Users & Login Accounts",
      liveTo: "/login",
      count: loggedInName
        ? `Signed in: ${loggedInName} · ${savedUsersCount} Registered`
        : `${savedUsersCount} Registered Account${savedUsersCount === 1 ? "" : "s"}`,
      desc: "View customer Sign Up & Login details (name, phone, email, buyer type, city) and active session status.",
    },
    {
      tab: "landing",
      title: "Home Page",
      liveTo: "/",
      count: `${(content.heroSlides || []).length} Hero Slides · ${(content.homeGallery || []).length} Home Photos`,
      desc: "Change the big top hero photos, switch the middle section between photo or video, edit home gallery frames, and update the owner profile box.",
    },
    {
      tab: "brands",
      title: "Our Brands",
      liveTo: "/brands",
      count: `${(content.brands || []).length} Partner Brands`,
      desc: "Add new brands or update brand logos, short descriptions, category bullet points, and brand page banner photos.",
    },
    {
      tab: "products",
      title: "Products & Detail Pages",
      liveTo: "/products",
      count: `${(content.products || []).length} Listed Products`,
      desc: "Add new products or edit product photos, prices/taglines, descriptions, features, finishes, and choose which brands sell each item.",
    },
    {
      tab: "about",
      title: "About Page",
      liveTo: "/about",
      count: "1 Portrait Photo · Brand Story",
      desc: "Update the About page heading, story paragraphs, founder quote, and the single About portrait image.",
    },
    {
      tab: "gallery",
      title: "Gallery Page",
      liveTo: "/gallery",
      count: `${content.galleryPage?.mosaic?.length || 0} Gallery Items`,
      desc: "Add, replace, or remove showcase photos and film tiles on the Gallery page.",
    },
    {
      tab: "contact",
      title: "Contact & Shop Info",
      liveTo: "/contact",
      count: content.contactInfo?.phone || "Showroom Details",
      desc: "Update shop name, phone, WhatsApp number, email, Koti showroom address, map link, and social links everywhere at once.",
    },
  ];

  return (
    <div className="admin-stack">
      <div className="admin-welcome-card">
        <div>
          <span className="admin-saved-badge">
            <span className="admin-saved-dot" aria-hidden="true" />
            Live Studio Editor
          </span>
          <h2 className="admin-welcome-title">What would you like to update today?</h2>
          <p className="admin-section-desc">
            Pick any website page below. Everything you type or upload updates the website right
            away in this browser — no coding required. Remember to download a Backup file under{" "}
            <strong>Backup &amp; Reset</strong> when you want to save or move your changes.
          </p>
        </div>
      </div>

      <div className="admin-overview-grid">
        {cards.map((card) => (
          <div key={card.tab} className="admin-overview-card">
            <div className="admin-overview-meta">{card.count}</div>
            <h3 className="admin-overview-title">{card.title}</h3>
            <p className="admin-overview-desc">{card.desc}</p>
            <div className="admin-overview-actions">
              <button
                type="button"
                className="admin-btn admin-btn-primary"
                onClick={() => onNavigate(card.tab)}
              >
                Edit {card.title}
              </button>
              <Link to={card.liveTo} className="admin-btn admin-btn-secondary">
                View ↗
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function LandingAdminTab({ content, updateSection }) {
  const [subTab, setSubTab] = useState("hero");
  const [selectedSlide, setSelectedSlide] = useState(0);

  const slides = content.heroSlides || [];
  const safeIdx = Math.min(selectedSlide, Math.max(slides.length - 1, 0));
  const activeSlide = slides[safeIdx] || null;

  const philosophy = content.philosophy || {};
  const homeGallery = content.homeGallery || [];
  const homeProfile = content.homeProfile || {};

  const updateSlide = (idx, patch) => {
    updateSection(
      "heroSlides",
      slides.map((s, i) => (i === idx ? { ...s, ...patch } : s))
    );
  };

  const moveSlide = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= slides.length) return;
    const copy = [...slides];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    updateSection("heroSlides", copy);
    setSelectedSlide(target);
  };

  const addSlide = () => {
    const next = [
      ...slides,
      {
        id: `hero-${Date.now()}`,
        image: "/images/hero-slides/star-marketing-hero-fan.webp",
        mobileImage: "/images/hero-slides/star-marketing-hero-fan-mobile.webp",
        alt: "Star Marketing showcase",
        title: "Architectural Detail.",
        description: "Engineered for modern Hyderabad interiors.",
        objectPosition: "center center",
        mobileObjectPosition: "50% 0%",
        vignetteMode: "default",
      },
    ];
    updateSection("heroSlides", next);
    setSelectedSlide(next.length - 1);
  };

  const removeSlide = (idx) => {
    if (slides.length <= 1) return;
    updateSection(
      "heroSlides",
      slides.filter((_, i) => i !== idx)
    );
    setSelectedSlide(Math.max(0, idx - 1));
  };

  const updateGalleryItem = (idx, patch) => {
    updateSection(
      "homeGallery",
      homeGallery.map((item, i) => (i === idx ? { ...item, ...patch } : item))
    );
  };

  const addGalleryItem = () => {
    updateSection("homeGallery", [
      ...homeGallery,
      {
        id: `home-gallery-${Date.now()}`,
        title: "New Showcase Photo",
        image: "/images/gallery/ceiling-fan-9x16.webp",
      },
    ]);
  };

  const removeGalleryItem = (idx) => {
    if (homeGallery.length <= 1) return;
    updateSection(
      "homeGallery",
      homeGallery.filter((_, i) => i !== idx)
    );
  };

  return (
    <div className="admin-stack">
      <section className="admin-card">
        <SectionTop
          title="Home Page Editor"
          subtitle="Pick which part of the Home page (/) you want to change."
          liveTo="/"
          liveLabel="Open Home Page"
        />

        <div className="admin-subnav-grid">
          {HOME_SUBSECTIONS.map((sub) => (
            <button
              key={sub.id}
              type="button"
              onClick={() => setSubTab(sub.id)}
              className={`admin-subnav-btn ${subTab === sub.id ? "active" : ""}`}
            >
              <strong>{sub.label}</strong>
              <span>{sub.desc}</span>
            </button>
          ))}
        </div>

        {subTab === "hero" && (
          <div className="admin-panel-section">
            <div className="admin-panel-toolbar">
              <span className="admin-hint">
                Click any slide thumbnail below to edit its photo and headline.
              </span>
              <button type="button" className="admin-btn admin-btn-primary" onClick={addSlide}>
                + Add New Slide
              </button>
            </div>

            <div className="admin-thumb-strip">
              {slides.map((slide, idx) => {
                const hasVideo = Boolean(slide.video || slide.mobileVideo);
                return (
                <div
                  key={slide.id || idx}
                  className={`admin-thumb-card ${safeIdx === idx ? "active" : ""}`}
                >
                  <button
                    type="button"
                    className="admin-thumb-click"
                    onClick={() => setSelectedSlide(idx)}
                  >
                    <img src={slide.image} alt={slide.label || slide.title || "Hero slide"} className="admin-thumb-img" />
                    <span className="admin-thumb-label">
                      Slide {idx + 1} · {hasVideo ? "Video" : "Image"}: {slide.label || slide.title || "Untitled"}
                    </span>
                  </button>
                  <div className="admin-thumb-order">
                    <button
                      type="button"
                      className="admin-icon-btn"
                      disabled={idx === 0}
                      onClick={() => moveSlide(idx, -1)}
                      title="Move earlier"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn"
                      disabled={idx === slides.length - 1}
                      onClick={() => moveSlide(idx, 1)}
                      title="Move later"
                    >
                      →
                    </button>
                  </div>
                </div>
                );
              })}
            </div>

            {activeSlide ? (
              <div className="admin-preview-split">
                <div className="admin-live-hero-preview">
                  {activeSlide.video || activeSlide.mobileVideo ? (
                    <video
                      key={activeSlide.video || activeSlide.mobileVideo}
                      src={activeSlide.video || activeSlide.mobileVideo}
                      poster={activeSlide.image}
                      autoPlay
                      muted
                      loop
                      playsInline
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: activeSlide.objectPosition || "center center"
                      }}
                    />
                  ) : (
                    <img
                      src={activeSlide.image}
                      alt={activeSlide.alt || activeSlide.title}
                      style={{ objectPosition: activeSlide.objectPosition || "center center" }}
                    />
                  )}
                  <div className="admin-live-hero-overlay">
                    <span className="admin-preview-badge">
                      Live Preview · Slide {safeIdx + 1} ({activeSlide.video || activeSlide.mobileVideo ? "Video" : "Image"})
                    </span>
                    <h3>{activeSlide.label || activeSlide.title}</h3>
                    <p>{activeSlide.description}</p>
                  </div>
                </div>

                <div className="admin-stack-sm">
                  <Field
                    label="Big Headline"
                    help="Shown at the bottom-left of the hero photo."
                    value={activeSlide.title}
                    onChange={(v) => updateSlide(safeIdx, { title: v })}
                  />
                  <Field
                    label="Short Subtitle"
                    help="1 short line under the headline."
                    value={activeSlide.description}
                    onChange={(v) => updateSlide(safeIdx, { description: v })}
                    multiline
                    rows={2}
                  />
                  <VisualMediaPicker
                    label="Slide Photo"
                    value={activeSlide.image}
                    onChange={(v) => updateSlide(safeIdx, { image: v })}
                    mediaType="image"
                    compact
                  />
                  <VisualMediaPicker
                    label="Desktop Hero Video (MP4 / WebM, Optional)"
                    help="Plays as the hero slide video on desktop screens."
                    value={activeSlide.video || ""}
                    onChange={(v) => updateSlide(safeIdx, { video: v })}
                    mediaType="video"
                    compact
                  />
                  <VisualMediaPicker
                    label="Mobile Hero Video (MP4 / WebM, Optional)"
                    help="Plays on mobile screens; leave empty to use desktop video or poster."
                    value={activeSlide.mobileVideo || ""}
                    onChange={(v) => updateSlide(safeIdx, { mobileVideo: v })}
                    mediaType="video"
                    compact
                  />
                  <details className="admin-advanced">
                    <summary>Advanced Photo Options (Optional)</summary>
                    <div style={{ marginTop: "12px", display: "grid", gap: "12px" }}>
                      <VisualMediaPicker
                        label="Mobile & iPad Portrait Photo (3:4, Optional)"
                        help="Shown on phones and iPads; leave empty to reuse desktop photo."
                        value={activeSlide.mobileImage || ""}
                        onChange={(v) => updateSlide(safeIdx, { mobileImage: v })}
                        mediaType="image"
                        compact
                      />
                      <div className="admin-grid-2">
                      <Field
                        label="Photo Description (SEO Alt Text)"
                        value={activeSlide.alt}
                        onChange={(v) => updateSlide(safeIdx, { alt: v })}
                      />
                      <div className="admin-field">
                        <label className="admin-label">Photo Focus Position</label>
                        <select
                          className="admin-select"
                          value={activeSlide.objectPosition || "center center"}
                          onChange={(e) =>
                            updateSlide(safeIdx, { objectPosition: e.target.value })
                          }
                        >
                          <option value="center center">Center</option>
                          <option value="top center">Top</option>
                          <option value="bottom center">Bottom</option>
                          <option value="center 55%">Slightly Low</option>
                          <option value="center 65%">Lower Center</option>
                        </select>
                      </div>
                    </div>
                    </div>
                  </details>
                  {slides.length > 1 ? (
                    <div className="admin-row-end">
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger admin-btn-sm"
                        onClick={() => removeSlide(safeIdx)}
                      >
                        Delete Slide {safeIdx + 1}
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        )}

        {subTab === "philosophy" && (
          <div className="admin-panel-section">
            <div className="admin-mode-switch">
              <button
                type="button"
                className={`admin-mode-card ${philosophy.mediaType !== "video" ? "active" : ""}`}
                onClick={() => updateSection("philosophy", { ...philosophy, mediaType: "image" })}
              >
                <strong>Show Photo (Current)</strong>
                <span>Display a high-resolution interior photo on the right side.</span>
              </button>
              <button
                type="button"
                className={`admin-mode-card ${philosophy.mediaType === "video" ? "active" : ""}`}
                onClick={() => updateSection("philosophy", { ...philosophy, mediaType: "video" })}
              >
                <strong>Show Video (When Ready)</strong>
                <span>Auto-plays a muted MP4/WebM showroom clip in a loop.</span>
              </button>
            </div>

            <div className="admin-stack-sm" style={{ marginTop: "20px" }}>
              <VisualMediaPicker
                label={
                  philosophy.mediaType === "video"
                    ? "Showroom Video Clip (MP4 / WebM)"
                    : "Showroom Story Photo"
                }
                help={
                  philosophy.mediaType === "video"
                    ? "Upload a short clip under 4 MB or paste a hosted video URL."
                    : "You can switch to Video anytime using the button above."
                }
                value={philosophy.mediaUrl}
                onChange={(v) => updateSection("philosophy", { ...philosophy, mediaUrl: v })}
                mediaType={philosophy.mediaType === "video" ? "video" : "image"}
              />

              <div className="admin-grid-2">
                <Field
                  label="Big Heading — Line 1"
                  value={philosophy.headingLine1}
                  onChange={(v) => updateSection("philosophy", { ...philosophy, headingLine1: v })}
                />
                <Field
                  label="Big Heading — Line 2"
                  value={philosophy.headingLine2}
                  onChange={(v) => updateSection("philosophy", { ...philosophy, headingLine2: v })}
                />
                <Field
                  label="Big Heading — Line 3"
                  value={philosophy.headingLine3}
                  onChange={(v) => updateSection("philosophy", { ...philosophy, headingLine3: v })}
                />
                <Field
                  label="Bottom Tagline"
                  value={philosophy.tagline}
                  onChange={(v) => updateSection("philosophy", { ...philosophy, tagline: v })}
                />
                <Field
                  label="First Paragraph"
                  value={philosophy.paragraph1}
                  onChange={(v) => updateSection("philosophy", { ...philosophy, paragraph1: v })}
                  multiline
                  rows={3}
                />
                <Field
                  label="Second Paragraph"
                  value={philosophy.paragraph2}
                  onChange={(v) => updateSection("philosophy", { ...philosophy, paragraph2: v })}
                  multiline
                  rows={3}
                />
              </div>
            </div>
          </div>
        )}

        {subTab === "gallery" && (
          <div className="admin-panel-section">
            <div className="admin-panel-toolbar">
              <span className="admin-hint">
                These photos appear in the sliding gallery strip on the Home page.
              </span>
              <button type="button" className="admin-btn admin-btn-primary" onClick={addGalleryItem}>
                + Add Photo
              </button>
            </div>
            <div className="admin-photo-grid">
              {homeGallery.map((item, idx) => (
                <div key={item.id || idx} className="admin-photo-card">
                  <div className="admin-photo-card-top">
                    <img src={item.image} alt={item.title} className="admin-photo-card-img" />
                    <span className="admin-photo-index">#{idx + 1}</span>
                  </div>
                  <div className="admin-photo-card-body">
                    <Field
                      label="Photo Caption"
                      value={item.title}
                      onChange={(v) => updateGalleryItem(idx, { title: v })}
                    />
                    <VisualMediaPicker
                      label="Replace Photo"
                      value={item.image}
                      onChange={(v) => updateGalleryItem(idx, { image: v })}
                      mediaType="image"
                      compact
                    />
                    {homeGallery.length > 1 ? (
                      <button
                        type="button"
                        className="admin-btn admin-btn-danger admin-btn-sm"
                        onClick={() => removeGalleryItem(idx)}
                      >
                        Remove Photo
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {subTab === "profile" && (
          <div className="admin-panel-section">
            <div className="admin-preview-split">
              <div className="admin-profile-preview-card">
                <img
                  src={homeProfile.portraitImage}
                  alt={homeProfile.ownerName}
                  className="admin-profile-preview-img"
                />
                <div className="admin-eyebrow">{homeProfile.eyebrow}</div>
                <h3>{homeProfile.heading}</h3>
                <p>{homeProfile.paragraph1}</p>
                <div className="admin-profile-preview-name">
                  <strong>{homeProfile.ownerName}</strong>
                  <span>{homeProfile.ownerRole}</span>
                </div>
              </div>

              <div className="admin-stack-sm">
                <VisualMediaPicker
                  label="Owner / Showroom Portrait Photo"
                  value={homeProfile.portraitImage}
                  onChange={(v) =>
                    updateSection("homeProfile", { ...homeProfile, portraitImage: v })
                  }
                  mediaType="image"
                  compact
                />
                <div className="admin-grid-2">
                  <Field
                    label="Small Top Label"
                    value={homeProfile.eyebrow}
                    onChange={(v) => updateSection("homeProfile", { ...homeProfile, eyebrow: v })}
                  />
                  <Field
                    label="Main Heading"
                    value={homeProfile.heading}
                    onChange={(v) => updateSection("homeProfile", { ...homeProfile, heading: v })}
                  />
                  <Field
                    label="Owner Name"
                    value={homeProfile.ownerName}
                    onChange={(v) =>
                      updateSection("homeProfile", { ...homeProfile, ownerName: v })
                    }
                  />
                  <Field
                    label="Owner Title"
                    value={homeProfile.ownerRole}
                    onChange={(v) =>
                      updateSection("homeProfile", { ...homeProfile, ownerRole: v })
                    }
                  />
                </div>
                <Field
                  label="First Paragraph"
                  value={homeProfile.paragraph1}
                  onChange={(v) => updateSection("homeProfile", { ...homeProfile, paragraph1: v })}
                  multiline
                  rows={2}
                />
                <Field
                  label="Second Paragraph"
                  value={homeProfile.paragraph2}
                  onChange={(v) => updateSection("homeProfile", { ...homeProfile, paragraph2: v })}
                  multiline
                  rows={2}
                />
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function BrandsAdminTab({ content, updateSection }) {
  const brands = content.brands || [];
  const products = content.products || [];
  const [selectedId, setSelectedId] = useState(brands[0]?.id || "");
  const [newPoint, setNewPoint] = useState("");

  const activeBrand = brands.find((b) => b.id === selectedId) || brands[0] || null;

  const productCountByBrand = useMemo(() => {
    const counts = {};
    products.forEach((p) => {
      (p.brandIds || []).forEach((bid) => {
        counts[bid] = (counts[bid] || 0) + 1;
      });
    });
    return counts;
  }, [products]);

  const updateBrand = (brandId, patch) => {
    updateSection(
      "brands",
      brands.map((b) => (b.id === brandId ? { ...b, ...patch } : b))
    );
  };

  const addBrand = () => {
    const slug = `brand-${Date.now().toString().slice(-4)}`;
    const newBrand = {
      id: slug,
      slug,
      name: `New Brand ${brands.length + 1}`,
      logo: "",
      isLogoPlaceholder: true,
      route: `/brands/${slug}`,
      categories: ["Ceiling Fans", "LED Lighting"],
      summary: "Curated electrical solutions available at Star Marketing Hyderabad.",
      lineupImage: "/images/hero-slides/star-marketing-hero-fan.webp",
    };
    updateSection("brands", [...brands, newBrand]);
    setSelectedId(newBrand.id);
  };

  const deleteBrand = (brandId) => {
    if (brands.length <= 1) return;
    const next = brands.filter((b) => b.id !== brandId);
    updateSection("brands", next);
    setSelectedId(next[0]?.id || "");
  };

  const addCategoryPoint = () => {
    const trimmed = newPoint.trim();
    if (!trimmed || !activeBrand) return;
    const existing = activeBrand.categories || [];
    if (!existing.includes(trimmed)) {
      updateBrand(activeBrand.id, { categories: [...existing, trimmed] });
    }
    setNewPoint("");
  };

  const removeCategoryPoint = (point) => {
    if (!activeBrand) return;
    updateBrand(activeBrand.id, {
      categories: (activeBrand.categories || []).filter((c) => c !== point),
    });
  };

  return (
    <div className="admin-split">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-head">
          <span>{brands.length} Brands</span>
          <button
            type="button"
            className="admin-btn admin-btn-primary admin-btn-sm"
            onClick={addBrand}
          >
            + Add Brand
          </button>
        </div>
        <div className="admin-list">
          {brands.map((brand) => (
            <button
              key={brand.id}
              type="button"
              onClick={() => setSelectedId(brand.id)}
              className={`admin-list-card ${activeBrand?.id === brand.id ? "active" : ""}`}
            >
              <div className="admin-list-thumb">
                {brand.logo ? (
                  <img src={brand.logo} alt={brand.name} />
                ) : (
                  <span>{brand.name?.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
              <div className="admin-list-text">
                <span className="admin-list-title">{brand.name}</span>
                <span className="admin-list-sub">
                  {productCountByBrand[brand.id] || 0} linked products
                </span>
              </div>
            </button>
          ))}
        </div>
      </aside>

      <div className="admin-editor">
        {activeBrand ? (
          <section className="admin-card">
            <SectionTop
              title={activeBrand.name}
              subtitle="Edit this brand's logo, short description, category points, and brand page photo."
              liveTo={`/brands/${activeBrand.slug}`}
              liveLabel="Open Brand Page"
              action={
                brands.length > 1 ? (
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger admin-btn-sm"
                    onClick={() => deleteBrand(activeBrand.id)}
                  >
                    Delete Brand
                  </button>
                ) : null
              }
            />

            <div className="admin-brand-preview-box">
              <div className="admin-brand-preview-logo">
                {activeBrand.logo && !activeBrand.isLogoPlaceholder ? (
                  <img src={activeBrand.logo} alt={activeBrand.name} />
                ) : (
                  <strong>{activeBrand.name}</strong>
                )}
              </div>
              <div>
                <span className="admin-preview-badge">Card Preview on /brands</span>
                <p className="admin-brand-preview-desc">{activeBrand.summary}</p>
                <div className="admin-chip-row">
                  {(activeBrand.categories || []).map((pt) => (
                    <span key={pt} className="admin-chip-static">
                      {pt}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="admin-stack-sm" style={{ marginTop: "22px" }}>
              <Field
                label="Brand Name"
                value={activeBrand.name}
                onChange={(v) => updateBrand(activeBrand.id, { name: v })}
              />
              <Field
                label="Short Description"
                help="Shown below the brand logo on the Our Brands page."
                value={activeBrand.summary}
                onChange={(v) => updateBrand(activeBrand.id, { summary: v })}
                multiline
                rows={2}
              />

              <div className="admin-field">
                <label className="admin-label">Category Points (Tags)</label>
                <p className="admin-field-help">
                  Click × to remove a point, or type a new point (like &ldquo;Ceiling Fans&rdquo;)
                  and press Add.
                </p>
                <div className="admin-chip-row">
                  {(activeBrand.categories || []).map((cat) => (
                    <span key={cat} className="admin-chip-removable">
                      {cat}
                      <button
                        type="button"
                        onClick={() => removeCategoryPoint(cat)}
                        aria-label={`Remove ${cat}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <div className="admin-add-chip-row">
                  <input
                    type="text"
                    className="admin-input"
                    value={newPoint}
                    onChange={(e) => setNewPoint(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addCategoryPoint();
                      }
                    }}
                    placeholder="Type a category point e.g. LED Lights"
                  />
                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary"
                    onClick={addCategoryPoint}
                  >
                    + Add Point
                  </button>
                </div>
              </div>

              <VisualMediaPicker
                label="Brand Logo Image"
                help="Upload the company logo (PNG with transparent background looks best)."
                value={activeBrand.logo}
                onChange={(v) =>
                  updateBrand(activeBrand.id, { logo: v, isLogoPlaceholder: !v })
                }
                mediaType="image"
              />

              <VisualMediaPicker
                label="Brand Page Showcase Photo"
                help="Appears inside this brand's dedicated page (/brands/...)."
                value={activeBrand.lineupImage}
                onChange={(v) => updateBrand(activeBrand.id, { lineupImage: v })}
                mediaType="image"
              />

              <details className="admin-advanced">
                <summary>Advanced Settings (Web Address &amp; Logo Contrast)</summary>
                <div className="admin-stack-sm" style={{ marginTop: "12px" }}>
                  <Field
                    label="Page Web Link (/brands/slug)"
                    value={activeBrand.slug}
                    onChange={(v) => {
                      const clean = slugify(v) || activeBrand.id;
                      updateBrand(activeBrand.id, { slug: clean, route: `/brands/${clean}` });
                    }}
                  />
                  <div className="admin-checkbox-row">
                    <label className="admin-checkbox-label">
                      <input
                        type="checkbox"
                        checked={Boolean(activeBrand.isLogoPlaceholder || !activeBrand.logo)}
                        onChange={(e) =>
                          updateBrand(activeBrand.id, { isLogoPlaceholder: e.target.checked })
                        }
                      />
                      Show Brand Name as Text instead of Logo Image
                    </label>
                    <label className="admin-checkbox-label">
                      <input
                        type="checkbox"
                        checked={Boolean(activeBrand.invertForLight)}
                        onChange={(e) =>
                          updateBrand(activeBrand.id, { invertForLight: e.target.checked })
                        }
                      />
                      Flip White Logo to Dark on Light Cards
                    </label>
                  </div>
                </div>
              </details>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

function ProductsAdminTab({ content, updateSection }) {
  const products = content.products || [];
  const brands = content.brands || [];
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(products[0]?.id || "");

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.categoryLabel?.toLowerCase().includes(q) ||
        p.tagline?.toLowerCase().includes(q)
    );
  }, [products, query]);

  const activeProduct =
    products.find((p) => p.id === selectedId) || filteredProducts[0] || products[0] || null;

  const updateProduct = (productId, patch) => {
    updateSection(
      "products",
      products.map((p) => (p.id === productId ? { ...p, ...patch } : p))
    );
  };

  const addProduct = () => {
    const uid = Date.now().toString().slice(-5);
    const slug = `new-product-${uid}`;
    const newProduct = {
      id: slug,
      slug,
      status: "published",
      isPlaceholder: false,
      name: "New Product",
      displayName: "New Product.",
      category: "home-appliances",
      categoryLabel: "Home Appliances",
      tagline: "Quiet, dependable appliance curated at Star Marketing.",
      description:
        "Available at our Koti, Hyderabad showroom with manufacturer warranty and installation guidance.",
      manufacturer: brands[0]?.name || "Star Marketing",
      modelNumber: `SM-${uid}`,
      supportsRotation: false,
      supportsLightingModes: false,
      images: {
        hero: "/images/products/ceiling-fan.webp",
        gallery: ["/images/products/ceiling-fan.webp"],
        details: ["/images/products/ceiling-fan.webp"],
      },
      finishes: [
        {
          id: "obsidian",
          name: "Matte Black",
          color: "#1a1a1a",
          image: "/images/products/ceiling-fan.webp",
          available: true,
        },
      ],
      features: [
        {
          title: "Reliable Copper Motor / Build",
          detail: "Selected for quiet daily operation and durability.",
        },
      ],
      specifications: {
        material: "Standard build & finish",
        dimensions: "Standard Fit",
        voltage: "230V ~ 50Hz AC",
      },
      warranty: {
        duration: "2 Years",
        coverage: "Manufacturer warranty supported through Star Marketing Hyderabad.",
      },
      enquiry: {
        type: "WhatsApp / Call",
        whatsappLabel: "Inquire on WhatsApp",
        callLabel: "Call Showroom",
      },
      seo: {
        title: "New Product | Star Marketing Hyderabad",
        description: "Available at Star Marketing Hyderabad.",
      },
      brandIds: brands[0] ? [brands[0].id] : [],
    };
    updateSection("products", [newProduct, ...products]);
    setSelectedId(newProduct.id);
    setQuery("");
  };

  const deleteProduct = (productId) => {
    if (products.length <= 1) return;
    const next = products.filter((p) => p.id !== productId);
    updateSection("products", next);
    setSelectedId(next[0]?.id || "");
  };

  const toggleBrand = (product, brandId) => {
    const current = product.brandIds || [];
    const nextBrands = current.includes(brandId)
      ? current.filter((id) => id !== brandId)
      : [...current, brandId];
    updateProduct(product.id, { brandIds: nextBrands });
  };

  const updateFeature = (product, idx, patch) => {
    updateProduct(product.id, {
      features: (product.features || []).map((f, i) => (i === idx ? { ...f, ...patch } : f)),
    });
  };

  const updateFinish = (product, idx, patch) => {
    updateProduct(product.id, {
      finishes: (product.finishes || []).map((f, i) => (i === idx ? { ...f, ...patch } : f)),
    });
  };

  return (
    <div className="admin-split">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-head">
          <span>{products.length} Products</span>
          <button
            type="button"
            className="admin-btn admin-btn-primary admin-btn-sm"
            onClick={addProduct}
          >
            + New Product
          </button>
        </div>
        <div className="admin-sidebar-search">
          <input
            type="text"
            className="admin-input"
            placeholder="Search product name..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="admin-list">
          {filteredProducts.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => setSelectedId(product.id)}
              className={`admin-list-card ${activeProduct?.id === product.id ? "active" : ""}`}
            >
              <div className="admin-list-thumb">
                {product.images?.hero ? (
                  <img src={product.images.hero} alt={product.name} />
                ) : (
                  <span>PR</span>
                )}
              </div>
              <div className="admin-list-text">
                <span className="admin-list-title">{product.name}</span>
                <span className="admin-list-sub">{product.categoryLabel}</span>
              </div>
            </button>
          ))}
        </div>
      </aside>

      <div className="admin-editor">
        {activeProduct ? (
          <section className="admin-card">
            <SectionTop
              title={activeProduct.name}
              subtitle="Clicking this product on /products automatically opens its dedicated page below."
              liveTo={`/products/${activeProduct.slug}`}
              liveLabel="Open This Product Page"
              action={
                products.length > 1 ? (
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger admin-btn-sm"
                    onClick={() => deleteProduct(activeProduct.id)}
                  >
                    Delete Product
                  </button>
                ) : null
              }
            />

            <div className="admin-stack">
              <div className="admin-subcard">
                <div className="admin-step-title">Step 1 · Name, Category &amp; Description</div>
                <div className="admin-grid-2">
                  <Field
                    label="Product Name"
                    value={activeProduct.name}
                    onChange={(v) => {
                      const nextSlug = activeProduct.id.startsWith("new-product-")
                        ? slugify(v) || activeProduct.slug
                        : activeProduct.slug;
                      updateProduct(activeProduct.id, {
                        name: v,
                        displayName: v.endsWith(".") ? v : `${v}.`,
                        slug: nextSlug,
                        seo: {
                          ...(activeProduct.seo || {}),
                          title: `${v} | Star Marketing Hyderabad`,
                        },
                      });
                    }}
                  />
                  <div className="admin-field">
                    <label className="admin-label">Category</label>
                    <select
                      className="admin-select"
                      value={activeProduct.category || "home-appliances"}
                      onChange={(e) => {
                        const chosen = PRODUCT_CATEGORIES.find((c) => c.id === e.target.value);
                        updateProduct(activeProduct.id, {
                          category: e.target.value,
                          categoryLabel: chosen?.label || "Home Appliances",
                        });
                      }}
                    >
                      {PRODUCT_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <Field
                  label="Short 1-Line Subtitle"
                  help="Appears under the photo in the main Products grid."
                  value={activeProduct.tagline}
                  onChange={(v) => updateProduct(activeProduct.id, { tagline: v })}
                />
                <Field
                  label="Full Description"
                  help="Shown at the top of the product detail page when clicked."
                  value={activeProduct.description}
                  onChange={(v) =>
                    updateProduct(activeProduct.id, {
                      description: v,
                      seo: { ...(activeProduct.seo || {}), description: v },
                    })
                  }
                  multiline
                  rows={3}
                />
              </div>

              <div className="admin-subcard">
                <div className="admin-step-title">Step 2 · Main Product Photo</div>
                <VisualMediaPicker
                  label="Product Card & Detail Photo"
                  value={activeProduct.images?.hero}
                  onChange={(v) => {
                    const prevGallery = activeProduct.images?.gallery || [];
                    const nextGallery = [v, ...prevGallery.slice(1)].filter(Boolean);
                    updateProduct(activeProduct.id, {
                      images: {
                        ...(activeProduct.images || {}),
                        hero: v,
                        gallery: nextGallery.length ? nextGallery : v ? [v] : [],
                        details: v ? [v] : [],
                      },
                    });
                  }}
                  mediaType="image"
                />
              </div>

              <div className="admin-subcard">
                <div className="admin-step-title">Step 3 · Which Brands Sell This Product?</div>
                <p className="admin-field-help">
                  Tap to turn brands ON or OFF. Turning a brand ON makes this product appear on that
                  brand&apos;s page automatically.
                </p>
                <div className="admin-pill-list">
                  {brands.map((brand) => {
                    const checked = (activeProduct.brandIds || []).includes(brand.id);
                    return (
                      <button
                        key={brand.id}
                        type="button"
                        onClick={() => toggleBrand(activeProduct, brand.id)}
                        className={`admin-pill ${checked ? "active" : ""}`}
                      >
                        {checked ? "✓ " : ""}
                        {brand.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="admin-subcard">
                <div className="admin-subcard-head">
                  <div className="admin-step-title">
                    Step 4 · Key Highlights &amp; Color Finishes
                  </div>
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="admin-btn admin-btn-secondary admin-btn-sm"
                      onClick={() =>
                        updateProduct(activeProduct.id, {
                          features: [
                            ...(activeProduct.features || []),
                            { title: "New Feature", detail: "Short detail here" },
                          ],
                        })
                      }
                    >
                      + Add Feature
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn-secondary admin-btn-sm"
                      onClick={() =>
                        updateProduct(activeProduct.id, {
                          finishes: [
                            ...(activeProduct.finishes || []),
                            {
                              id: `finish-${Date.now()}`,
                              name: "Champagne Gold",
                              color: "#B49A70",
                              image: activeProduct.images?.hero || "",
                              available: true,
                            },
                          ],
                        })
                      }
                    >
                      + Add Color
                    </button>
                  </div>
                </div>

                {(activeProduct.features || []).map((feat, idx) => (
                  <div key={idx} className="admin-inline-row">
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="Feature name"
                      value={feat.title || ""}
                      onChange={(e) => updateFeature(activeProduct, idx, { title: e.target.value })}
                    />
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="Explanation"
                      value={feat.detail || ""}
                      onChange={(e) =>
                        updateFeature(activeProduct, idx, { detail: e.target.value })
                      }
                    />
                    <button
                      type="button"
                      className="admin-btn admin-btn-danger admin-btn-sm"
                      onClick={() =>
                        updateProduct(activeProduct.id, {
                          features: (activeProduct.features || []).filter((_, i) => i !== idx),
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}

                {(activeProduct.finishes || []).map((finish, idx) => (
                  <div key={finish.id || idx} className="admin-inline-row">
                    <input
                      type="text"
                      className="admin-input"
                      placeholder="Color finish name"
                      value={finish.name || ""}
                      onChange={(e) => updateFinish(activeProduct, idx, { name: e.target.value })}
                    />
                    <div className="admin-color-picker-wrap">
                      <input
                        type="color"
                        className="admin-color-input"
                        value={finish.color || "#1a1a1a"}
                        onChange={(e) =>
                          updateFinish(activeProduct, idx, { color: e.target.value })
                        }
                      />
                      <span className="admin-hint">Swatch Color</span>
                    </div>
                    <button
                      type="button"
                      className="admin-btn admin-btn-danger admin-btn-sm"
                      onClick={() =>
                        updateProduct(activeProduct.id, {
                          finishes: (activeProduct.finishes || []).filter((_, i) => i !== idx),
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>

              <details className="admin-advanced">
                <summary>Advanced Settings (Product Page Link &amp; Model Code)</summary>
                <div className="admin-grid-2" style={{ marginTop: "12px" }}>
                  <Field
                    label="Web Link (/products/slug)"
                    value={activeProduct.slug}
                    onChange={(v) =>
                      updateProduct(activeProduct.id, {
                        slug: slugify(v) || activeProduct.id,
                      })
                    }
                  />
                  <Field
                    label="Model Number"
                    value={activeProduct.modelNumber}
                    onChange={(v) => updateProduct(activeProduct.id, { modelNumber: v })}
                  />
                </div>
              </details>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}

function AboutAdminTab({ content, updateSection }) {
  const about = content.aboutPage || {};
  const updateAbout = (patch) => updateSection("aboutPage", { ...about, ...patch });

  return (
    <section className="admin-card">
      <SectionTop
        title="About Page Editor"
        subtitle="Update the About page text and the single portrait photo shown there."
        liveTo="/about"
        liveLabel="Open About Page"
      />

      <div className="admin-preview-split">
        <div className="admin-profile-preview-card">
          <img
            src={about.portraitImage}
            alt={about.founderName}
            className="admin-profile-preview-img"
          />
          <div className="admin-eyebrow">{about.eyebrow}</div>
          <h3>{about.heading}</h3>
          <p>{about.description}</p>
          {about.quote ? <blockquote className="admin-preview-quote">&ldquo;{about.quote}&rdquo;</blockquote> : null}
          <div className="admin-profile-preview-name">
            <strong>{about.founderName}</strong>
            <span>{about.founderLabel}</span>
          </div>
        </div>

        <div className="admin-stack-sm">
          <VisualMediaPicker
            label="Single About Page Portrait Photo"
            value={about.portraitImage}
            onChange={(v) => updateAbout({ portraitImage: v })}
            mediaType="image"
            compact
          />
          <Field
            label="Main Heading"
            value={about.heading}
            onChange={(v) => updateAbout({ heading: v })}
          />
          <Field
            label="Main Story Paragraph"
            value={about.description}
            onChange={(v) => updateAbout({ description: v })}
            multiline
            rows={3}
          />
          <Field
            label="Second Paragraph"
            value={about.secondaryParagraph}
            onChange={(v) => updateAbout({ secondaryParagraph: v })}
            multiline
            rows={3}
          />
          <Field
            label="Founder Quote"
            value={about.quote}
            onChange={(v) => updateAbout({ quote: v })}
            multiline
            rows={2}
          />
          <div className="admin-grid-2">
            <Field
              label="Founder Name"
              value={about.founderName}
              onChange={(v) => updateAbout({ founderName: v })}
            />
            <Field
              label="Founder Role Label"
              value={about.founderLabel}
              onChange={(v) => updateAbout({ founderLabel: v })}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

function GalleryAdminTab({ content, updateSection }) {
  const galleryPage = content.galleryPage || { mosaic: [] };
  const items = galleryPage.mosaic || [];

  const updateGroup = (nextItems) => {
    updateSection("galleryPage", { ...galleryPage, mosaic: nextItems });
  };

  const updateItem = (idx, patch) => {
    updateGroup(items.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    updateGroup([
      ...items,
      {
        id: `mosaic-${Date.now()}`,
        area: "g1",
        src: "/images/gallery/ceiling-fan-9x16.webp",
        title: "New Showroom Photo",
        category: "Ceiling Fans",
      },
    ]);
  };

  const removeItem = (idx) => {
    if (items.length <= 1) return;
    updateGroup(items.filter((_, i) => i !== idx));
  };

  return (
    <section className="admin-card">
      <SectionTop
        title="Gallery Page Editor (Photos Only)"
        subtitle="Add, replace, or remove photos in the main Gallery collage."
        liveTo="/gallery"
        liveLabel="Open Gallery Page"
        action={
          <button type="button" className="admin-btn admin-btn-primary" onClick={addItem}>
            + Add Photo
          </button>
        }
      />

      <div className="admin-photo-grid">
        {items.map((item, idx) => (
          <div key={item.id || idx} className="admin-photo-card">
            <div className="admin-photo-card-top">
              {item.mediaType === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(item.src || "") ? (
                <video
                  src={item.src}
                  muted
                  loop
                  playsInline
                  className="admin-photo-card-img"
                />
              ) : (
                <img src={item.src} alt={item.title} className="admin-photo-card-img" />
              )}
              <span className="admin-photo-index">#{idx + 1}</span>
            </div>
            <div className="admin-photo-card-body">
              <Field
                label="Photo Title"
                value={item.title}
                onChange={(v) => updateItem(idx, { title: v })}
              />
              <div className="admin-field">
                <label className="admin-label">Filter Category</label>
                <select
                  className="admin-select"
                  value={item.category || "Ceiling Fans"}
                  onChange={(e) => updateItem(idx, { category: e.target.value })}
                >
                  {GALLERY_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <VisualMediaPicker
                label={
                  item.mediaType === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(item.src || "")
                    ? "Replace Video / Media"
                    : "Replace Photo"
                }
                value={item.src}
                onChange={(v) => updateItem(idx, { src: v })}
                mediaType={
                  item.mediaType === "video" || /\.(mp4|webm|mov)(\?|$)/i.test(item.src || "")
                    ? "video"
                    : "image"
                }
                compact
              />
              {items.length > 1 ? (
                <button
                  type="button"
                  className="admin-btn admin-btn-danger admin-btn-sm"
                  onClick={() => removeItem(idx)}
                >
                  Remove Photo
                </button>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ContactAdminTab({ content, updateSection }) {
  const contact = content.contactInfo || {};
  const updateContact = (patch) => updateSection("contactInfo", { ...contact, ...patch });

  return (
    <section className="admin-card">
      <SectionTop
        title="Contact & Showroom Details"
        subtitle="Changing these updates the Contact page, Footer, and every WhatsApp / Call button across the whole website."
        liveTo="/contact"
        liveLabel="Open Contact Page"
      />

      <div className="admin-stack">
        <div className="admin-subcard">
          <div className="admin-step-title">1. Business Name &amp; Owner</div>
          <div className="admin-grid-2">
            <Field
              label="Shop / Business Name"
              value={contact.businessName}
              onChange={(v) => updateContact({ businessName: v })}
            />
            <Field
              label="Owner Name"
              value={contact.ownerName}
              onChange={(v) => updateContact({ ownerName: v })}
            />
            <Field
              label="Owner Title"
              value={contact.ownerRole}
              onChange={(v) => updateContact({ ownerRole: v })}
            />
            <Field
              label="Contact Page Headline"
              value={contact.heading}
              onChange={(v) => updateContact({ heading: v })}
            />
          </div>
          <VisualMediaPicker
            label="Owner Photo on Contact Page"
            value={contact.portraitImage}
            onChange={(v) => updateContact({ portraitImage: v })}
            mediaType="image"
            compact
          />
        </div>

        <div className="admin-subcard">
          <div className="admin-step-title">2. Phone, WhatsApp &amp; Email</div>
          <div className="admin-grid-2">
            <Field
              label="Phone Number (Displayed)"
              value={contact.phone}
              onChange={(v) => updateContact({ phone: v })}
            />
            <Field
              label="WhatsApp Number (With Country Code)"
              help="Used for all 'Enquire on WhatsApp' buttons (e.g. 918055164447)."
              value={contact.whatsapp}
              onChange={(v) => updateContact({ whatsapp: v })}
            />
            <Field
              label="Email Address"
              value={contact.email}
              onChange={(v) => updateContact({ email: v })}
            />
            <Field
              label="Showroom Hours"
              placeholder="e.g. Mon – Sat, 10:30 AM – 8:30 PM"
              value={contact.hours}
              onChange={(v) => updateContact({ hours: v })}
            />
          </div>
        </div>

        <div className="admin-subcard">
          <div className="admin-step-title">3. Address, Google Map &amp; Social Media</div>
          <Field
            label="Full Showroom Address"
            value={contact.address}
            onChange={(v) => updateContact({ address: v })}
            multiline
            rows={2}
          />
          <Field
            label="Contact Intro Message"
            value={contact.introCopy}
            onChange={(v) => updateContact({ introCopy: v })}
            multiline
            rows={2}
          />
          <div className="admin-grid-2">
            <SafeUrlField
              label="Instagram Link"
              value={contact.instagram}
              onChange={(v) => updateContact({ instagram: v })}
              errorText="Social links must begin with https://"
            />
            <SafeUrlField
              label="Facebook Link"
              value={contact.facebook}
              onChange={(v) => updateContact({ facebook: v })}
              errorText="Social links must begin with https://"
            />
          </div>
          <details className="admin-advanced">
            <summary>Map Embed &amp; Directions Links</summary>
            <div className="admin-grid-2" style={{ marginTop: "12px" }}>
              <SafeUrlField
                label="Google Maps Embed URL"
                value={contact.googleMapsUrl}
                onChange={(v) => updateContact({ googleMapsUrl: v })}
                validator={(v) => sanitizeGoogleMapsUrl(v, "")}
                errorText="Must use an https:// Google Maps URL (maps.google.com or google.com/maps)."
              />
              <SafeUrlField
                label="Google Maps Clickable Directions Link"
                value={contact.googleMapsLink}
                onChange={(v) => updateContact({ googleMapsLink: v })}
                validator={(v) => sanitizeGoogleMapsUrl(v, "")}
                errorText="Must use an https:// Google Maps URL (maps.google.com or google.com/maps)."
              />
            </div>
          </details>
        </div>
      </div>
    </section>
  );
}

function BackupAdminTab({ content, resetAllContent, importContent }) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [message, setMessage] = useState("");
  const importRef = useRef(null);

  const handleDownloadBackup = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `starmarketing-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setMessage("Backup file downloaded to your computer.");
  };

  const handleRestoreBackup = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      importContent(parsed);
      setMessage("Backup loaded successfully! Your website has been updated.");
    } catch {
      setMessage("Could not read that file. Please choose a valid Star Marketing backup (.json) file.");
    } finally {
      if (importRef.current) importRef.current.value = "";
    }
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetAllContent();
    setConfirmReset(false);
    setMessage("All pages have been restored back to the original catalog.");
  };

  return (
    <section className="admin-card">
      <SectionTop
        title="Backup & Reset"
        subtitle="Save a copy of your changes to your computer, load an earlier copy, or restore the original catalog."
      />

      {message ? <div className="admin-banner">{message}</div> : null}

      <div className="admin-backup-grid">
        <div className="admin-subcard">
          <div className="admin-step-title">1. Download a Backup Copy</div>
          <p className="admin-field-help">
            Saves all your edited text, brands, products, gallery photos, and contact info into one
            file on your computer.
          </p>
          <button
            type="button"
            className="admin-btn admin-btn-primary"
            onClick={handleDownloadBackup}
          >
            Download Backup File
          </button>
        </div>

        <div className="admin-subcard">
          <div className="admin-step-title">2. Load an Existing Backup</div>
          <p className="admin-field-help">
            Upload a previously saved backup file (.json) to restore your edits on any browser or
            device.
          </p>
          <label className="admin-btn admin-btn-secondary admin-upload-btn">
            Choose Backup File
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              onChange={handleRestoreBackup}
              hidden
            />
          </label>
        </div>

        <div className="admin-subcard">
          <div className="admin-step-title">3. Reset Everything</div>
          <p className="admin-field-help">
            Clears your custom edits and resets every page back to the default Star Marketing
            catalog.
          </p>
          <button
            type="button"
            className={`admin-btn ${confirmReset ? "admin-btn-danger" : "admin-btn-ghost"}`}
            onClick={handleReset}
            onBlur={() => setConfirmReset(false)}
          >
            {confirmReset ? "Click Again to Confirm Reset" : "Reset to Original Website"}
          </button>
        </div>
      </div>
    </section>
  );
}

function EnquiriesAdminTab({ content, updateSection }) {
  const enquiries = content.enquiries || [];
  const [filter, setFilter] = useState("all");
  const [confirmClear, setConfirmClear] = useState(false);

  const unreadCount = enquiries.filter((e) => e.status === "unread").length;
  const visible = enquiries.filter((e) => {
    if (filter === "unread") return e.status === "unread";
    if (filter === "read") return e.status === "read";
    return true;
  });

  const toggleStatus = (id) => {
    updateSection(
      "enquiries",
      enquiries.map((e) =>
        e.id === id ? { ...e, status: e.status === "unread" ? "read" : "unread" } : e
      )
    );
  };

  const markAllRead = () => {
    updateSection(
      "enquiries",
      enquiries.map((e) => ({ ...e, status: "read" }))
    );
  };

  const deleteEnquiry = (id) => {
    updateSection(
      "enquiries",
      enquiries.filter((e) => e.id !== id)
    );
  };

  const handleClearAll = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    updateSection("enquiries", []);
    setConfirmClear(false);
  };

  const formatDate = (iso) => {
    if (!iso) return "";
    try {
      return new Date(iso).toLocaleString();
    } catch {
      return iso;
    }
  };

  const whatsappDigits = (phone) => String(phone || "").replace(/\D+/g, "");

  return (
    <section className="admin-card">
      <SectionTop
        title="Customer Messages & Enquiries"
        subtitle="Submissions are stored locally in this browser's storage. Clear test or customer records on shared devices."
        liveTo="/contact"
        liveLabel="Open Contact Page"
        action={
          enquiries.length ? (
            <div className="admin-row-actions">
              {unreadCount > 0 ? (
                <button
                  type="button"
                  className="admin-btn admin-btn-secondary admin-btn-sm"
                  onClick={markAllRead}
                >
                  Mark All Read ({unreadCount})
                </button>
              ) : null}
              <button
                type="button"
                className={`admin-btn ${confirmClear ? "admin-btn-danger" : "admin-btn-ghost"} admin-btn-sm`}
                onClick={handleClearAll}
                onBlur={() => setConfirmClear(false)}
              >
                {confirmClear ? "Confirm Clear All" : "Clear All"}
              </button>
            </div>
          ) : null
        }
      />

      <div className="admin-pill-list">
        <button
          type="button"
          className={`admin-pill ${filter === "all" ? "active" : ""}`}
          onClick={() => setFilter("all")}
        >
          All Messages ({enquiries.length})
        </button>
        <button
          type="button"
          className={`admin-pill ${filter === "unread" ? "active" : ""}`}
          onClick={() => setFilter("unread")}
        >
          New / Unread ({unreadCount})
        </button>
        <button
          type="button"
          className={`admin-pill ${filter === "read" ? "active" : ""}`}
          onClick={() => setFilter("read")}
        >
          Read ({enquiries.length - unreadCount})
        </button>
      </div>

      {!visible.length ? (
        <div className="admin-inbox-empty">
          <strong>No messages to show here yet.</strong>
          <p className="admin-field-help">
            Submit a test enquiry on the Contact page — visitors will get a confirmation popup and
            their message will appear right here.
          </p>
        </div>
      ) : (
        <div className="admin-stack-sm">
          {visible.map((item) => {
            const isUnread = item.status === "unread";
            const cleanPhone = whatsappDigits(item.phone);
            const waPhone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;

            return (
              <div
                key={item.id}
                className={`admin-inbox-card ${isUnread ? "is-unread" : ""}`}
              >
                <div className="admin-inbox-head">
                  <div className="admin-inbox-sender">
                    {isUnread ? <span className="admin-inbox-new-tag">New</span> : null}
                    <strong>{item.name}</strong>
                    <span className="admin-chip-static">{item.category}</span>
                  </div>
                  <span className="admin-hint">{formatDate(item.createdAt)}</span>
                </div>

                <p className="admin-inbox-message">{item.message}</p>

                <div className="admin-inbox-meta">
                  {item.phone ? (
                    <a href={`tel:${item.phone.replace(/\s+/g, "")}`}>
                      Phone: <strong>{item.phone}</strong>
                    </a>
                  ) : null}
                  {item.email ? (
                    <a href={`mailto:${item.email}`}>
                      Email: <strong>{item.email}</strong>
                    </a>
                  ) : null}
                </div>

                <div className="admin-row-actions">
                  {waPhone ? (
                    <a
                      href={`https://wa.me/${waPhone}?text=${encodeURIComponent(
                        `Hello ${item.name}, thank you for contacting Star Marketing regarding ${item.category}.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="admin-btn admin-btn-primary admin-btn-sm"
                    >
                      Reply on WhatsApp ↗
                    </a>
                  ) : null}
                  <button
                    type="button"
                    className="admin-btn admin-btn-secondary admin-btn-sm"
                    onClick={() => toggleStatus(item.id)}
                  >
                    {isUnread ? "Mark as Read" : "Mark as Unread"}
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn-danger admin-btn-sm"
                    onClick={() => deleteEnquiry(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

function UsersAdminTab({ products = [] }) {
  const [users, setUsers] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [userProjectsMap, setUserProjectsMap] = useState({});

  const loadUsers = () => {
    if (typeof window === "undefined") return;
    try {
      const rawUsers = window.localStorage.getItem("starmarketing_users_v1");
      const parsedUsers = rawUsers ? JSON.parse(rawUsers) : [];
      setUsers(Array.isArray(parsedUsers) ? parsedUsers : []);
      const rawSession = window.localStorage.getItem("starmarketing_session_v1");
      setActiveSession(rawSession ? JSON.parse(rawSession) : null);
      const rawProjects = window.localStorage.getItem("starmarketing_user_projects_v1");
      const parsedProjects = rawProjects ? JSON.parse(rawProjects) : {};
      setUserProjectsMap(
        parsedProjects && typeof parsedProjects === "object" && !Array.isArray(parsedProjects)
          ? parsedProjects
          : {}
      );
    } catch {
      setUsers([]);
      setActiveSession(null);
      setUserProjectsMap({});
    }
  };

  const getProductName = (productId) => {
    const found = products.find((p) => p.id === productId);
    return found ? found.name : productId;
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const removeUser = (userId) => {
    const next = users.filter((u) => u.id !== userId);
    setUsers(next);
    try {
      window.localStorage.setItem("starmarketing_users_v1", JSON.stringify(next));
    } catch {
      // Ignore storage error
    }
  };

  return (
    <section className="admin-card">
      <SectionTop
        title="Users & Login Accounts"
        subtitle="Registered customer accounts from Login / Sign Up in this browser. Connect an API backend in production to sync accounts across all devices."
        liveTo="/login"
        liveLabel="Open Login Page"
        action={
          <button type="button" className="admin-btn admin-btn-secondary" onClick={loadUsers}>
            Refresh List
          </button>
        }
      />

      {activeSession ? (
        <div className="admin-subcard" style={{ marginBottom: "16px" }}>
          <div className="admin-step-title">Currently Signed In</div>
          <p className="admin-help" style={{ margin: 0 }}>
            <strong>{activeSession.name || "User"}</strong> · {activeSession.phone || "No phone"} ·{" "}
            {activeSession.email || "No email"} ({activeSession.buyerType || "Homeowner"}
            {activeSession.city ? ` · ${activeSession.city}` : ""})
          </p>
        </div>
      ) : null}

      {users.length === 0 ? (
        <div className="admin-empty-box">
          <p>No registered user accounts stored in this browser yet.</p>
        </div>
      ) : (
        <div className="admin-enquiry-list">
          {users.map((u) => (
            <div key={u.id} className="admin-enquiry-card">
              <div className="admin-enquiry-top">
                <div>
                  <span className="admin-status-pill is-read">
                    {u.buyerType || "Customer"}
                  </span>
                  <strong className="admin-enquiry-name">{u.name || "Unnamed User"}</strong>
                  <span className="admin-enquiry-date">
                    {u.createdAt ? new Date(u.createdAt).toLocaleString() : ""}
                  </span>
                </div>
              </div>
              <div className="admin-enquiry-meta">
                {u.phone ? <span>Phone: {u.phone}</span> : null}
                {u.email ? <span>Email: {u.email}</span> : null}
                {u.city ? <span>City: {u.city}</span> : null}
              </div>
              {(() => {
                const proj = userProjectsMap[u.id];
                const items = Array.isArray(proj?.items) ? proj.items : [];
                if (!items.length) {
                  return (
                    <p className="admin-help" style={{ margin: "10px 0 0" }}>
                      Project / Cart: No products added yet.
                    </p>
                  );
                }
                const totalQty = items.reduce((sum, i) => sum + (Number(i.qty) || 0), 0);
                return (
                  <div
                    style={{
                      marginTop: "12px",
                      padding: "12px",
                      background: "#faf8f5",
                      border: "1px solid rgba(17, 17, 17, 0.08)"
                    }}
                  >
                    <div style={{ fontSize: "12.5px", fontWeight: 600, marginBottom: "6px" }}>
                      Project: {proj.projectName || "My Home Project"} · {items.length} item(s) ·
                      Total Qty {totalQty}
                    </div>
                    <ul style={{ margin: 0, paddingLeft: "18px", fontSize: "13px" }}>
                      {items.map((item) => (
                        <li key={`${item.productId}::${item.room}`}>
                          <strong>{getProductName(item.productId)}</strong> ({item.room}) — Qty:{" "}
                          {item.qty}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })()}
              <div className="admin-enquiry-actions">
                <button
                  type="button"
                  className="admin-btn admin-btn-danger admin-btn-sm"
                  onClick={() => removeUser(u.id)}
                >
                  Remove Account
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default function Admin() {
  const { content, storageWarning, updateSection, resetAllContent, importContent } =
    useSiteContent();
  const [activeTab, setActiveTab] = useState("overview");
  const [isUnlocked, setIsUnlocked] = useState(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.sessionStorage.getItem("starmarketing_admin_unlocked") === "1";
    } catch {
      return false;
    }
  });
  const [passInput, setPassInput] = useState("");
  const [passError, setPassError] = useState("");
  const unreadEnquiries = (content.enquiries || []).filter((e) => e.status === "unread").length;

  const handleUnlock = (e) => {
    e.preventDefault();
    if (passInput.trim() === "sham") {
      setIsUnlocked(true);
      setPassError("");
      setPassInput("");
      try {
        window.sessionStorage.setItem("starmarketing_admin_unlocked", "1");
      } catch {
        // Ignore storage error
      }
    } else {
      setPassError("Incorrect password. Please try again.");
    }
  };

  const handleLock = () => {
    setIsUnlocked(false);
    try {
      window.sessionStorage.removeItem("starmarketing_admin_unlocked");
    } catch {
      // Ignore storage error
    }
  };

  if (!isUnlocked) {
    return (
      <div className="admin-page">
        <div className="container admin-container" style={{ maxWidth: "460px", paddingTop: "80px", paddingBottom: "80px" }}>
          <section className="admin-card">
            <span className="section-label">STAR MARKETING ADMIN</span>
            <h1 className="admin-title" style={{ fontSize: "28px", marginBottom: "8px" }}>
              Enter Admin Password
            </h1>
            <p className="admin-help" style={{ marginBottom: "18px" }}>
              This dashboard is protected. Enter your password to continue.
            </p>
            <form onSubmit={handleUnlock} className="admin-stack-sm">
              <div className="admin-field">
                <label className="admin-label" htmlFor="admin-pass-input">Password</label>
                <input
                  id="admin-pass-input"
                  type="password"
                  className="admin-input"
                  value={passInput}
                  onChange={(e) => setPassInput(e.target.value)}
                  placeholder="Enter password"
                  autoFocus
                />
              </div>
              {passError ? (
                <p style={{ color: "#b91c1c", fontSize: "13px", margin: 0 }}>{passError}</p>
              ) : null}
              <div style={{ display: "flex", gap: "10px", marginTop: "6px" }}>
                <button type="submit" className="admin-btn admin-btn-primary">
                  Unlock Admin
                </button>
                <Link to="/" className="admin-btn admin-btn-secondary">
                  Back to Home
                </Link>
              </div>
            </form>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="container admin-container">
        <header className="admin-topbar">
          <div>
            <span className="section-label">STAR MARKETING ADMIN</span>
            <h1 className="admin-title">Manage Your Website.</h1>
            <p className="admin-subtitle">
              Simple, visual controls for every page — Home, Brands, Products, About, Gallery,
              Customer Messages, and Contact.
            </p>
          </div>
          <div className="admin-topbar-actions">
            {unreadEnquiries > 0 ? (
              <button
                type="button"
                className="admin-btn admin-btn-secondary"
                onClick={() => setActiveTab("enquiries")}
              >
                New Messages ({unreadEnquiries})
              </button>
            ) : null}
            <button
              type="button"
              className="admin-btn admin-btn-secondary"
              onClick={handleLock}
            >
              Lock Admin
            </button>
            <Link to="/" className="admin-btn admin-btn-primary">
              Open Live Website ↗
            </Link>
          </div>
        </header>

        {unreadEnquiries > 0 && activeTab !== "enquiries" ? (
          <div className="admin-banner admin-banner-alert">
            <span>
              <strong>New Contact Notification:</strong> You have {unreadEnquiries} unread customer
              enquiry message{unreadEnquiries > 1 ? "s" : ""}.
            </span>
            <button
              type="button"
              className="admin-btn admin-btn-primary admin-btn-sm"
              onClick={() => setActiveTab("enquiries")}
            >
              View Messages →
            </button>
          </div>
        ) : null}

        {storageWarning ? (
          <div className="admin-banner admin-banner-warn">{storageWarning}</div>
        ) : null}

        <div className="admin-workspace">
          <nav className="admin-nav-rail" aria-label="Website Sections">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`admin-nav-item ${activeTab === item.id ? "active" : ""}`}
              >
                <div className="admin-nav-title-row">
                  <strong>{item.label}</strong>
                  {item.id === "enquiries" && unreadEnquiries > 0 ? (
                    <span className="admin-badge-count">{unreadEnquiries}</span>
                  ) : null}
                </div>
                <span>{item.hint}</span>
              </button>
            ))}
          </nav>

          <main className="admin-main">
            {activeTab === "overview" && (
              <OverviewTab content={content} onNavigate={setActiveTab} />
            )}
            {activeTab === "enquiries" && (
              <EnquiriesAdminTab content={content} updateSection={updateSection} />
            )}
            {activeTab === "landing" && (
              <LandingAdminTab content={content} updateSection={updateSection} />
            )}
            {activeTab === "brands" && (
              <BrandsAdminTab content={content} updateSection={updateSection} />
            )}
            {activeTab === "products" && (
              <ProductsAdminTab content={content} updateSection={updateSection} />
            )}
            {activeTab === "about" && (
              <AboutAdminTab content={content} updateSection={updateSection} />
            )}
            {activeTab === "gallery" && (
              <GalleryAdminTab content={content} updateSection={updateSection} />
            )}
            {activeTab === "contact" && (
              <ContactAdminTab content={content} updateSection={updateSection} />
            )}
            {activeTab === "users" && <UsersAdminTab products={content.products || []} />}
            {activeTab === "backup" && (
              <BackupAdminTab
                content={content}
                resetAllContent={resetAllContent}
                importContent={importContent}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
