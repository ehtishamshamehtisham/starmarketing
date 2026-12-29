import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const CONSENT_KEY = "sm_cookie_consent_v1";

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(CONSENT_KEY);
      if (!saved) {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const handleChoice = (choice) => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          CONSENT_KEY,
          JSON.stringify({ status: choice, updatedAt: new Date().toISOString() })
        );
      } catch {
        // Ignore storage errors
      }
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="cookie-consent-banner" role="dialog" aria-modal="false" aria-label="Cookie & Privacy Notice">
      <div className="cookie-consent-banner__body">
        <p className="cookie-consent-banner__text">
          We use essential browser storage to remember your wishlist, recently viewed products, and
          account session. We do not run third-party ad trackers.{" "}
          <Link to="/privacy-policy" className="cookie-consent-banner__link">
            Privacy Policy
          </Link>
        </p>
        <div className="cookie-consent-banner__actions">
          <button
            type="button"
            className="cookie-consent-banner__btn cookie-consent-banner__btn--ghost"
            onClick={() => handleChoice("essential-only")}
          >
            Essential Only
          </button>
          <button
            type="button"
            className="cookie-consent-banner__btn cookie-consent-banner__btn--primary"
            onClick={() => handleChoice("accepted")}
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
