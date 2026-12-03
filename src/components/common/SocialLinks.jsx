import { useId } from "react";
import { useSiteContent } from "../../context/SiteContentContext";
import { sanitizeSafeUrl } from "../../utils/urlSecurity";

export default function SocialLinks({ showLabels = false, compact = false, className = "" }) {
  const { content } = useSiteContent();
  const { contactInfo } = content;
  const cleanWa = String(contactInfo.whatsapp || "").replace(/\D+/g, "");
  const social = {
    instagram: sanitizeSafeUrl(contactInfo.instagram),
    facebook: sanitizeSafeUrl(contactInfo.facebook),
    whatsapp: cleanWa
      ? `https://wa.me/${cleanWa}?text=${encodeURIComponent("Hello Star Marketing, I would like to enquire about your electrical appliances and lighting.")}`
      : null
  };
  const size = compact ? 22 : 34;
  const igGradId = useId();

  const links = [
    social.instagram
      ? {
          id: "instagram",
          label: "Instagram",
          href: social.instagram,
          icon: (
            <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
              <defs>
                <radialGradient id={igGradId} cx="30%" cy="107%" r="150%">
                  <stop offset="0%" stopColor="#fdf497" />
                  <stop offset="5%" stopColor="#fdf497" />
                  <stop offset="45%" stopColor="#fd5949" />
                  <stop offset="60%" stopColor="#d6249f" />
                  <stop offset="90%" stopColor="#285AEB" />
                </radialGradient>
              </defs>
              <rect x="2" y="2" width="20" height="20" rx="5.5" fill={`url(#${igGradId})`} />
              <rect x="5.2" y="5.2" width="13.6" height="13.6" rx="3.8" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
              <circle cx="12" cy="12" r="3.4" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
              <circle cx="16.2" cy="7.8" r="1" fill="#FFFFFF" />
            </svg>
          )
        }
      : null,
    social.facebook
      ? {
          id: "facebook",
          label: "Facebook",
          href: social.facebook,
          icon: (
            <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
              <circle cx="12" cy="12" r="10.5" fill="#1877F2" />
              <path
                fill="#FFFFFF"
                d="M15.67 15.17l.47-3.04h-2.92v-1.97c0-.83.41-1.64 1.72-1.64h1.33V5.93s-1.21-.21-2.36-.21c-2.41 0-3.98 1.46-3.98 4.1v2.31H7.26v3.04h2.67v7.35a10.6 10.6 0 0 0 3.29 0v-7.35h2.45z"
              />
            </svg>
          )
        }
      : null,
    social.whatsapp
      ? {
          id: "whatsapp",
          label: "WhatsApp",
          href: social.whatsapp,
          icon: (
            <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
              <path
                fill="#25D366"
                d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2z"
              />
              <path
                fill="#FFFFFF"
                d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.6-.91-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.08 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35z"
              />
            </svg>
          )
        }
      : null
  ].filter(Boolean);

  if (!links.length) return null;

  return (
    <div className={`social-links ${compact ? "social-links--compact" : ""} ${!showLabels ? "social-links--icons-only" : ""} ${className}`}>
      {links.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`social-link-item ${!showLabels ? "social-link-item--icon" : ""}`}
          aria-label={item.label}
          title={item.label}
        >
          {item.icon}
          {showLabels ? <span className="social-link-item__label">{item.label}</span> : null}
        </a>
      ))}
    </div>
  );
}
