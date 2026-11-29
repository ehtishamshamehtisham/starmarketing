import { Link } from "react-router-dom";

export default function Button({
  to,
  href,
  onClick,
  variant = "outline",
  compact = false,
  arrow = "↗",
  children,
  className = "",
  type = "button"
}) {
  const classes = [
    "ds-btn",
    variant === "text" ? "ds-btn--text" : "ds-btn--outline",
    compact ? "ds-btn--compact" : "",
    className
  ]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      <span className="ds-btn__label">{children}</span>
      {arrow ? <span className="ds-btn__arrow" aria-hidden="true">{arrow}</span> : null}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} className={classes}>
      {content}
    </button>
  );
}

