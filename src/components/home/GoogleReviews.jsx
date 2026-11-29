import { useRef, useState } from "react";
import reviewsData from "../../data/reviews.json";
import Eyebrow from "../common/Eyebrow";
import SectionHeading from "../common/SectionHeading";
import { useReducedMotion } from "../../hooks/useReducedMotion";

function ReviewCard({ item }) {
  return (
    <article className="review-card">
      <div className="review-card__top">
        <div className="review-card__stars" aria-label={`${item.rating} out of 5 stars`}>
          {Array.from({ length: item.rating }).map((_, idx) => (
            <svg key={idx} viewBox="0 0 20 20" width="14" height="14" fill="currentColor" aria-hidden="true">
              <path d="M10 1.5l2.55 5.17 5.7.83-4.12 4.02.97 5.68L10 14.52 4.9 17.2l.97-5.68L1.75 7.5l5.7-.83L10 1.5z" />
            </svg>
          ))}
        </div>
        <span className="review-card__google" aria-label="Google Review">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path fill="#111111" d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z" />
          </svg>
          <span>Google</span>
        </span>
      </div>

      <p className="review-card__quote">&ldquo;{item.quote}&rdquo;</p>

      <div className="review-card__footer">
        <div className="review-card__avatar" aria-hidden="true">
          {item.initials}
        </div>
        <div>
          <div className="review-card__author">{item.author}</div>
          <div className="review-card__cat">{item.category}</div>
        </div>
      </div>
    </article>
  );
}

function ReviewRow({ items, direction }) {
  const [offset, setOffset] = useState(0);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const rowRef = useRef(null);

  const nudge = (delta) => {
    setOffset((prev) => {
      const next = prev + delta;
      if (next > 360) return -360;
      if (next < -360) return 360;
      return next;
    });
  };

  const trackClass =
    direction === "rtl" ? "reviews-track reviews-track--rtl" : "reviews-track reviews-track--ltr";

  return (
    <div
      ref={rowRef}
      className={`reviews-row ${paused || reducedMotion ? "is-paused" : ""}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <button
        type="button"
        className="reviews-arrow reviews-arrow--prev"
        onClick={() => nudge(240)}
        aria-label="Slide reviews left"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 12H5" />
          <path d="M11 6l-6 6 6 6" />
        </svg>
      </button>

      <button
        type="button"
        className="reviews-arrow reviews-arrow--next"
        onClick={() => nudge(-240)}
        aria-label="Slide reviews right"
      >
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 12h14" />
          <path d="M13 6l6 6-6 6" />
        </svg>
      </button>

      <div
        className="reviews-nudge-wrap"
        style={{ transform: `translateX(${offset}px)` }}
      >
        <div className={trackClass}>
          {[0, 1].map((dupIndex) => (
            <div key={dupIndex} className="reviews-group" aria-hidden={dupIndex === 1}>
              {items.map((item) => (
                <ReviewCard key={`${item.id}-${dupIndex}`} item={item} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function GoogleReviews() {
  return (
    <section className="reviews-section section--charcoal" aria-label="Client Google Reviews">
      <div className="ds-container reviews-section__header">
        <div>
          <Eyebrow>Google Reviews</Eyebrow>
          <SectionHeading variant="section" style={{ marginTop: "14px" }}>
            TRUSTED IN MODERN HOMES.
          </SectionHeading>
        </div>
        <p className="type-body" style={{ fontSize: "14px" }}>
          Sample Google review showcase — ready to connect verified Google Business reviews before launch.
        </p>
      </div>

      <div className="reviews-rows-stack">
        {/* Top row moves Right -> Left */}
        <ReviewRow items={reviewsData.topRow} direction="rtl" />
        {/* Bottom row moves Left -> Right */}
        <ReviewRow items={reviewsData.bottomRow} direction="ltr" />
      </div>
    </section>
  );
}

