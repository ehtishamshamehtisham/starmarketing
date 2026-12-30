import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import Eyebrow from "../components/common/Eyebrow";
import SectionHeading from "../components/common/SectionHeading";
import Button from "../components/common/Button";
import { useSiteContent } from "../context/SiteContentContext";
import { useProjectBuilder } from "../context/ProjectBuilderContext";
import {
  PROJECT_ROOMS,
  buildProjectQuotationMessage,
  buildShareableProjectUrl,
  parseSharedProjectToken,
  sanitizeProjectName
} from "../utils/projectSharing";

export default function Project() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { content } = useSiteContent();
  const {
    project,
    itemCount,
    totalQuantity,
    setProjectName,
    commitProjectName,
    updateItemQty,
    removeFromProject,
    moveItemRoom,
    clearProject,
    importSharedProject,
    addToProject
  } = useProjectBuilder();

  const [confirmClear, setConfirmClear] = useState(false);
  const [shareStatus, setShareStatus] = useState("");
  const [waStatus, setWaStatus] = useState("");
  const [waConfigError, setWaConfigError] = useState(false);
  const [sharedPrompt, setSharedPrompt] = useState(null);
  const [sharedError, setSharedError] = useState("");

  const publishedProducts = useMemo(
    () => (content.products || []).filter((p) => p && p.status === "published"),
    [content.products]
  );

  // Handle ?p=... shared project URL on direct load or navigation
  useEffect(() => {
    const token = searchParams.get("p");
    if (!token) return;

    const result = parseSharedProjectToken(token);
    if (!result.ok) {
      setSharedError(result.error || "Invalid shared project link.");
      setSharedPrompt(null);
      return;
    }

    setSharedError("");
    if (project.items.length === 0) {
      importSharedProject(result.project);
      setShareStatus(`Loaded shared project "${result.project.name}".`);
      const next = new URLSearchParams(searchParams);
      next.delete("p");
      setSearchParams(next, { replace: true });
    } else {
      setSharedPrompt(result.project);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  useEffect(() => {
    if (!shareStatus) return undefined;
    const t = window.setTimeout(() => setShareStatus(""), 3500);
    return () => window.clearTimeout(t);
  }, [shareStatus]);

  useEffect(() => {
    if (!waStatus) return undefined;
    const t = window.setTimeout(() => setWaStatus(""), 4500);
    return () => window.clearTimeout(t);
  }, [waStatus]);

  // Resolve live product details from catalogue (single source of truth)
  const resolvedItems = useMemo(() => {
    return project.items.map((entry) => {
      const product = publishedProducts.find((p) => p.id === entry.productId) || null;
      return {
        ...entry,
        product
      };
    });
  }, [project.items, publishedProducts]);

  // Group items by room in canonical PROJECT_ROOMS order
  const groupedRooms = useMemo(() => {
    const byRoom = new Map();
    for (const room of PROJECT_ROOMS) {
      byRoom.set(room, []);
    }
    for (const entry of resolvedItems) {
      const bucket = byRoom.get(entry.room) || byRoom.get("Unassigned");
      bucket.push(entry);
    }
    return Array.from(byRoom.entries())
      .filter(([, entries]) => entries.length > 0)
      .map(([room, entries]) => ({
        room,
        entries,
        roomQty: entries.reduce((sum, e) => sum + e.qty, 0)
      }));
  }, [resolvedItems]);

  const shareResult = useMemo(() => buildShareableProjectUrl(project), [project]);
  const quotationMessage = useMemo(
    () =>
      buildProjectQuotationMessage({
        projectName: project.name,
        groupedRooms,
        shareUrl: shareResult.ok ? shareResult.url : ""
      }),
    [project.name, groupedRooms, shareResult]
  );

  const rawWhatsapp = String(content.contactInfo?.whatsapp || "").replace(/\D+/g, "");
  const hasValidWhatsapp = rawWhatsapp.length >= 10;

  const copyText = async (text, successMsg) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        setShareStatus(successMsg);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      setShareStatus(successMsg);
      return true;
    } catch {
      setShareStatus("Could not copy automatically. Please copy from the browser address bar.");
      return false;
    }
  };

  const handleCopyProjectLink = () => {
    if (shareResult.ok) {
      copyText(shareResult.url, "Shareable project link copied.");
    } else if (shareResult.tooLong) {
      copyText(
        quotationMessage,
        "Project is too large for a short URL — copied full text summary instead."
      );
    }
  };

  const handleNativeShare = async () => {
    if (!shareResult.ok) {
      handleCopyProjectLink();
      return;
    }
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: `${sanitizeProjectName(project.name)} — Star Marketing`,
          text: `Electrical & lighting project list (${itemCount} items, Qty ${totalQuantity})`,
          url: shareResult.url
        });
        setShareStatus("Project shared.");
        return;
      } catch (err) {
        if (err?.name === "AbortError") return;
      }
    }
    copyText(shareResult.url, "Native share unavailable — project link copied.");
  };

  const handleShareOnWhatsApp = () => {
    const shareText = shareResult.ok
      ? `${sanitizeProjectName(project.name)} (${itemCount} items, Total Qty: ${totalQuantity})\n${shareResult.url}`
      : quotationMessage;
    const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleRequestQuotation = () => {
    setWaConfigError(false);
    if (!hasValidWhatsapp) {
      setWaConfigError(true);
      setWaStatus("");
      return;
    }
    const url = `https://wa.me/${rawWhatsapp}?text=${encodeURIComponent(quotationMessage)}`;
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (opened) {
      setWaStatus("Opening WhatsApp with your organised project quotation.");
    } else {
      window.location.href = url;
      setWaStatus("Redirecting to WhatsApp with your project quotation.");
    }
  };

  const handleReplaceWithShared = () => {
    if (!sharedPrompt) return;
    importSharedProject(sharedPrompt);
    setSharedPrompt(null);
    const next = new URLSearchParams(searchParams);
    next.delete("p");
    setSearchParams(next, { replace: true });
    setShareStatus(`Replaced current project with "${sharedPrompt.name}".`);
  };

  const handleMergeShared = () => {
    if (!sharedPrompt) return;
    for (const item of sharedPrompt.items) {
      const prod = publishedProducts.find((p) => p.id === item.productId);
      addToProject(item.productId, item.room, item.qty, prod?.name || "");
    }
    setSharedPrompt(null);
    const next = new URLSearchParams(searchParams);
    next.delete("p");
    setSearchParams(next, { replace: true });
    setShareStatus(`Merged ${sharedPrompt.items.length} shared items into your project.`);
  };

  const handleDismissShared = () => {
    setSharedPrompt(null);
    setSharedError("");
    const next = new URLSearchParams(searchParams);
    next.delete("p");
    setSearchParams(next, { replace: true });
  };

  return (
    <PageTransition>
      {/* 01 · Editorial Header (Dark Obsidian) */}
      <section className="ds-section section--dark project-hero-section">
        <div className="ds-container project-hero-grid">
          <div>
            <Eyebrow>HOME &amp; RENOVATION PLANNER</Eyebrow>
            <SectionHeading as="h1" variant="collection" className="project-hero-title">
              PROJECT BUILDER.
            </SectionHeading>
            <p className="type-body project-hero-lead">
              Organise ceiling fans, lighting, switches, switchgear, and appliances by room, then
              send one clear quotation enquiry to Star Marketing on WhatsApp.
            </p>
          </div>

          <div className="project-name-card">
            <label htmlFor="project-name-input" className="project-name-card__label">
              Project Name
            </label>
            <input
              id="project-name-input"
              type="text"
              className="project-name-card__input"
              value={project.name}
              onChange={(e) => setProjectName(e.target.value)}
              onBlur={(e) => commitProjectName(e.target.value)}
              placeholder="My Home Project"
              maxLength={80}
            />
            <div className="project-name-card__stats">
              <div>
                <span className="project-stat-value">{itemCount}</span>
                <span className="project-stat-label">Line Item{itemCount === 1 ? "" : "s"}</span>
              </div>
              <div>
                <span className="project-stat-value">{totalQuantity}</span>
                <span className="project-stat-label">Total Qty</span>
              </div>
              <div>
                <span className="project-stat-value">{groupedRooms.length}</span>
                <span className="project-stat-label">Room{groupedRooms.length === 1 ? "" : "s"}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · Shared URL Notices */}
      {sharedError || sharedPrompt ? (
        <section className="project-notice-band" aria-live="polite">
          <div className="ds-container">
            {sharedError ? (
              <div className="project-notice project-notice--error" role="alert">
                <div>
                  <strong>Could not load shared project link</strong>
                  <p>{sharedError}</p>
                </div>
                <button type="button" className="project-btn-outline" onClick={handleDismissShared}>
                  Dismiss
                </button>
              </div>
            ) : null}

            {sharedPrompt ? (
              <div className="project-notice project-notice--info">
                <div>
                  <strong>Shared Project Found: &ldquo;{sharedPrompt.name}&rdquo;</strong>
                  <p>
                    Contains {sharedPrompt.items.length} item(s). Choose whether to merge into your
                    existing project or replace it.
                  </p>
                </div>
                <div className="project-notice__actions">
                  <button type="button" className="project-btn-solid" onClick={handleMergeShared}>
                    Merge Items
                  </button>
                  <button
                    type="button"
                    className="project-btn-outline"
                    onClick={handleReplaceWithShared}
                  >
                    Replace Current
                  </button>
                  <button type="button" className="project-btn-text" onClick={handleDismissShared}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* 03 · Main Workspace (Warm White) */}
      <section className="ds-section section--light section--white project-workspace-section">
        <div className="ds-container">
          {itemCount === 0 ? (
            <div className="project-empty-state">
              <Eyebrow>START YOUR PROJECT</Eyebrow>
              <SectionHeading variant="section" style={{ marginTop: "12px", marginBottom: "14px" }}>
                Your Project List Is Empty.
              </SectionHeading>
              <p className="type-body" style={{ maxWidth: "560px", margin: "0 auto 28px" }}>
                Browse our electrical, lighting, and home-appliance catalog and tap{" "}
                <strong>Add to Project</strong> on any item. Group products by room, set quantities,
                and request a single WhatsApp quotation—no sign-in required.
              </p>
              <div className="project-empty-steps">
                <div className="project-empty-step">
                  <span>01</span>
                  <strong>Select Products</strong>
                  <p>Add fans, lights, switches, or switchgear from any product card or detail page.</p>
                </div>
                <div className="project-empty-step">
                  <span>02</span>
                  <strong>Organise by Room</strong>
                  <p>Assign rooms and adjust quantities for Living Room, Bedroom, Kitchen, and more.</p>
                </div>
                <div className="project-empty-step">
                  <span>03</span>
                  <strong>Send on WhatsApp</strong>
                  <p>Request one structured quotation directly from our Troop Bazaar showroom team.</p>
                </div>
              </div>
              <div style={{ marginTop: "28px" }}>
                <Button to="/products" arrow="↗">
                  Explore Products
                </Button>
              </div>
            </div>
          ) : (
            <div className="project-layout">
              {/* Left Column: Room Groups */}
              <div className="project-rooms-col">
                <div className="project-toolbar">
                  <Link to="/products" className="project-btn-outline">
                    + Add More Products
                  </Link>
                  {!confirmClear ? (
                    <button
                      type="button"
                      className="project-btn-text project-btn-danger-text"
                      onClick={() => setConfirmClear(true)}
                    >
                      Clear Project
                    </button>
                  ) : (
                    <div className="project-clear-confirm" role="alert">
                      <span>Clear all {itemCount} items?</span>
                      <button
                        type="button"
                        className="project-btn-danger"
                        onClick={() => {
                          clearProject();
                          setConfirmClear(false);
                        }}
                      >
                        Yes, Clear All
                      </button>
                      <button
                        type="button"
                        className="project-btn-outline"
                        onClick={() => setConfirmClear(false)}
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                </div>

                {groupedRooms.map((group) => (
                  <div key={group.room} className="project-room-group">
                    <div className="project-room-group__head">
                      <div>
                        <h2 className="project-room-group__title">{group.room}</h2>
                        <span className="project-room-group__meta">
                          {group.entries.length} product{group.entries.length === 1 ? "" : "s"} · Qty{" "}
                          {group.roomQty}
                        </span>
                      </div>
                    </div>

                    <div className="project-items-list">
                      {group.entries.map((entry) => {
                        const prod = entry.product;
                        return (
                          <article
                            key={`${entry.productId}::${entry.room}`}
                            className="project-item-card"
                          >
                            <div className="project-item-card__media ratio-4x5">
                              {prod?.images?.hero ? (
                                <Link to={`/products/${prod.slug}`} aria-label={`View ${prod.name}`}>
                                  <img
                                    src={prod.images.hero}
                                    alt={prod.name}
                                    className="cover-img"
                                    width="120"
                                    height="150"
                                    loading="lazy"
                                  />
                                </Link>
                              ) : (
                                <div className="project-item-card__missing-img">Unavailable</div>
                              )}
                            </div>

                            <div className="project-item-card__body">
                              <div className="project-item-card__top">
                                <div>
                                  <div className="project-item-card__cat">
                                    {prod ? prod.categoryLabel : "Removed Item"}
                                  </div>
                                  <h3 className="project-item-card__title">
                                    {prod ? (
                                      <Link to={`/products/${prod.slug}`}>{prod.name}</Link>
                                    ) : (
                                      `Product no longer listed (${entry.productId})`
                                    )}
                                  </h3>
                                  {prod?.tagline ? (
                                    <p className="project-item-card__desc">{prod.tagline}</p>
                                  ) : null}
                                </div>

                                <button
                                  type="button"
                                  className="project-item-remove"
                                  onClick={() => removeFromProject(entry.productId, entry.room)}
                                  aria-label={`Remove ${prod ? prod.name : entry.productId} from ${entry.room}`}
                                >
                                  Remove
                                </button>
                              </div>

                              <div className="project-item-card__controls">
                                <label className="project-room-select-wrap">
                                  <span>Room</span>
                                  <select
                                    className="project-room-select"
                                    value={entry.room}
                                    onChange={(e) =>
                                      moveItemRoom(entry.productId, entry.room, e.target.value)
                                    }
                                    aria-label={`Move ${prod ? prod.name : entry.productId} to room`}
                                  >
                                    {PROJECT_ROOMS.map((roomName) => (
                                      <option key={roomName} value={roomName}>
                                        {roomName}
                                      </option>
                                    ))}
                                  </select>
                                </label>

                                <div
                                  className="project-qty-stepper"
                                  role="group"
                                  aria-label={`Quantity for ${prod ? prod.name : entry.productId}`}
                                >
                                  <button
                                    type="button"
                                    className="project-qty-btn"
                                    onClick={() =>
                                      updateItemQty(entry.productId, entry.room, entry.qty - 1)
                                    }
                                    aria-label={`Decrease quantity for ${prod ? prod.name : entry.productId}`}
                                  >
                                    −
                                  </button>
                                  <span className="project-qty-val">{entry.qty}</span>
                                  <button
                                    type="button"
                                    className="project-qty-btn"
                                    onClick={() =>
                                      updateItemQty(entry.productId, entry.room, entry.qty + 1)
                                    }
                                    aria-label={`Increase quantity for ${prod ? prod.name : entry.productId}`}
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Right Column: Quotation Summary & Share */}
              <aside className="project-summary-col" aria-label="Quotation Summary">
                <div className="project-summary-card">
                  <div className="project-summary-card__eyebrow">QUOTATION SUMMARY</div>
                  <h2 className="project-summary-card__title">
                    {sanitizeProjectName(project.name)}
                  </h2>

                  <div className="project-summary-counts">
                    <div>
                      <span>Rooms</span>
                      <strong>{groupedRooms.length}</strong>
                    </div>
                    <div>
                      <span>Products</span>
                      <strong>{itemCount}</strong>
                    </div>
                    <div>
                      <span>Total Qty</span>
                      <strong>{totalQuantity}</strong>
                    </div>
                  </div>

                  <ul className="project-summary-rooms">
                    {groupedRooms.map((g) => (
                      <li key={g.room}>
                        <span>{g.room}</span>
                        <span>
                          {g.entries.length} item{g.entries.length === 1 ? "" : "s"} · Qty {g.roomQty}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    className="project-wa-cta"
                    onClick={handleRequestQuotation}
                  >
                    Request Project Quotation ↗
                  </button>

                  {waStatus ? (
                    <p className="project-status-msg" role="status">
                      {waStatus}
                    </p>
                  ) : null}

                  {waConfigError ? (
                    <div className="project-config-error" role="alert">
                      <p>
                        WhatsApp business number is not configured. Copy the formatted quotation
                        message below and send it via our Contact page.
                      </p>
                      <button
                        type="button"
                        className="project-btn-outline"
                        onClick={() =>
                          copyText(quotationMessage, "Quotation message copied to clipboard.")
                        }
                      >
                        Copy Quotation Message
                      </button>
                    </div>
                  ) : null}

                  <div className="project-share-box">
                    <div className="project-share-box__title">Save or Share Project</div>
                    <div className="project-share-actions">
                      <button
                        type="button"
                        className="project-btn-outline"
                        onClick={handleCopyProjectLink}
                      >
                        {shareResult.tooLong ? "Copy Summary" : "Copy Project Link"}
                      </button>
                      <button
                        type="button"
                        className="project-btn-outline"
                        onClick={handleNativeShare}
                      >
                        Share Project
                      </button>
                      <button
                        type="button"
                        className="project-btn-outline"
                        onClick={handleShareOnWhatsApp}
                      >
                        Share on WhatsApp
                      </button>
                    </div>
                    {shareResult.tooLong ? (
                      <p className="project-share-note">
                        This project is too large for a short URL, so Copy &amp; WhatsApp will share
                        the formatted text summary instead.
                      </p>
                    ) : null}
                    {shareStatus ? (
                      <p className="project-status-msg" role="status">
                        {shareStatus}
                      </p>
                    ) : null}
                  </div>
                </div>
              </aside>
            </div>
          )}
        </div>
      </section>

      {/* Mobile Compact Bottom Bar */}
      {itemCount > 0 ? (
        <div className="project-mobile-bar" role="region" aria-label="Project quotation quick action">
          <div className="project-mobile-bar__info">
            <strong>{totalQuantity} Qty</strong>
            <span>
              {itemCount} item{itemCount === 1 ? "" : "s"} · {groupedRooms.length} room
              {groupedRooms.length === 1 ? "" : "s"}
            </span>
          </div>
          <button
            type="button"
            className="project-mobile-bar__cta"
            onClick={handleRequestQuotation}
          >
            Request Quotation ↗
          </button>
        </div>
      ) : null}
    </PageTransition>
  );
}
