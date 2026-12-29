import { useRef } from "react";
import reviewsData from "../../data/reviews.json";
import Eyebrow from "../common/Eyebrow";
import SectionHeading from "../common/SectionHeading";

function GoogleGIcon({ size = 20 }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.105-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.225 1.18-3.25 0-6-2.19-6.985-5.14H1.01v3.14C3.05 21.23 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.015 14.03a7.21 7.21 0 0 1 0-4.06V6.83H1.01a12 12 0 0 0 0 10.34l4.005-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.79 0 3.4.62 4.67 1.83l3.5-3.5C18.075 1.19 15.3 0 12 0 7.31 0 3.05 2.77 1.01 6.83l4.005 3.14C6 6.94 8.75 4.75 12 4.75Z"
      />
    </svg>
  );
}

function ReviewCard({ item }) {
  return (
    <article className="review-card">
      <div className="review-card__top">
        <div className="review-card__stars" role="img" aria-label={`${item.rating} out of 5 stars`}>
          {Array.from({ length: item.rating }).map((_, idx) => (
            <svg key={idx} viewBox="0 0 20 20" width="14" height="14" fill="currentColor" aria-hidden="true">
              <path d="M10 1.5l2.55 5.17 5.7.83-4.12 4.02.97 5.68L10 14.52 4.9 17.2l.97-5.68L1.75 7.5l5.7-.83L10 1.5z" />
            </svg>
          ))}
        </div>
        <span className="review-card__google" aria-label="Google Review">
          <GoogleGIcon size={16} />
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

const GOOGLE_REVIEWS_URL = "https://share.google/i1sDnzKByhjR7MQpW";

export default function GoogleReviews() {
  const scrollRef = useRef(null);
  const reviews = reviewsData.reviews || [];

  const slideBy = (delta) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: delta, behavior: "smooth" });
  };

  if (!reviews.length) return null;

  return (
    <section className="reviews-section section--charcoal" aria-label="Client Google Reviews">
      <div className="ds-container reviews-section__header">
        <div>
          <Eyebrow>Google Reviews</Eyebrow>
          <SectionHeading variant="section" style={{ marginTop: "14px" }}>
            TRUSTED IN MODERN HOMES.
          </SectionHeading>
        </div>

        <a
          href={GOOGLE_REVIEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="reviews-google-summary"
          aria-label="View Google reviews for Star Marketing"
        >
          <div className="reviews-google-summary__top">
            <GoogleGIcon size={22} />
            <span className="reviews-google-summary__brand">Google Reviews</span>
            <div className="reviews-google-summary__stars" aria-hidden="true">
              {Array.from({ length: 5 }).map((_, idx) => (
                <svg key={idx} viewBox="0 0 20 20" width="16" height="16" fill="currentColor">
                  <path d="M10 1.5l2.55 5.17 5.7.83-4.12 4.02.97 5.68L10 14.52 4.9 17.2l.97-5.68L1.75 7.5l5.7-.83L10 1.5z" />
                </svg>
              ))}
            </div>
          </div>
          <div className="reviews-google-summary__count">Verified Customer Reviews</div>
          <div className="reviews-google-summary__cta">
            View all reviews on Google <span aria-hidden="true">↗</span>
          </div>
        </a>
      </div>

      <div className="reviews-row reviews-row--single">
        <button
          type="button"
          className="reviews-arrow reviews-arrow--prev"
          onClick={() => slideBy(-380)}
          aria-label="Previous customer reviews"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5" />
            <path d="M11 6l-6 6 6 6" />
          </svg>
        </button>

        <div ref={scrollRef} className="reviews-scroll" role="region" aria-label="Verified customer testimonials">
          {reviews.map((item) => (
            <ReviewCard key={item.id} item={item} />
          ))}
        </div>

        <button
          type="button"
          className="reviews-arrow reviews-arrow--next"
          onClick={() => slideBy(380)}
          aria-label="Next customer reviews"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>

      <div className="ds-container reviews-section__footer">
        <a
          href={GOOGLE_REVIEWS_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="ds-btn ds-btn--outline"
        >
          <span className="ds-btn__label">Read Reviews on Google</span>
          <span className="ds-btn__arrow" aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}
