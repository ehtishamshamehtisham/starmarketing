import siteConfig from "../../data/siteConfig.json";

export default function SocialLinks({ showLabels = false, compact = false, className = "" }) {
  const { social } = siteConfig;

  const links = [
    social.instagram
      ? {
          id: "instagram",
          label: "Instagram",
          href: social.instagram,
          icon: (
            <svg viewBox="0 0 24 24" width={compact ? 16 : 18} height={compact ? 16 : 18} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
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
            <svg viewBox="0 0 24 24" width={compact ? 16 : 18} height={compact ? 16 : 18} fill="currentColor" aria-hidden="true">
              <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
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
            <svg viewBox="0 0 24 24" width={compact ? 16 : 18} height={compact ? 16 : 18} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          )
        }
      : null
  ].filter(Boolean);

  if (!links.length) return null;

  return (
    <div className={`social-links ${compact ? "social-links--compact" : ""} ${className}`}>
      {links.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          className="social-link-item"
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
