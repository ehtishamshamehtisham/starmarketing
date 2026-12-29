import { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import { useSiteContent } from "../context/SiteContentContext";
import { useUserEngagement } from "../context/UserEngagementContext";
import { getBrandsForProduct } from "../utils/brandCatalog";

const BUYER_TYPES = [
  "Homeowner",
  "Electrician / Contractor",
  "Architect / Interior Designer",
  "Commercial / Builder",
  "Retailer / Wholesale"
];

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return "SM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Account() {
  const navigate = useNavigate();
  const { content } = useSiteContent();
  const {
    user,
    likedIds,
    likeCount,
    toggleLike,
    recentlyViewedIds,
    updateProfile,
    logoutAccount
  } = useUserEngagement();

  const [activeTab, setActiveTab] = useState("overview");
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    email: "",
    buyerType: "Homeowner",
    city: ""
  });
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        phone: user.phone || "",
        email: user.email || "",
        buyerType: user.buyerType || "Homeowner",
        city: user.city || ""
      });
    }
  }, [user]);

  const publishedProducts = useMemo(
    () => (content.products || []).filter((p) => p && p.status === "published"),
    [content.products]
  );
  const brandsList = content.brands || [];

  const savedProducts = useMemo(
    () =>
      likedIds
        .map((id) => publishedProducts.find((p) => p.id === id))
        .filter(Boolean),
    [likedIds, publishedProducts]
  );

  const recentProducts = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => publishedProducts.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 6),
    [recentlyViewedIds, publishedProducts]
  );

  const whatsappDigits =
    String(content.contactInfo?.whatsapp || "918055164447").replace(/\D/g, "") || "918055164447";

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const initials = getInitials(user.name);

  const handleStartEdit = () => {
    setProfileForm({
      name: user.name || "",
      phone: user.phone || "",
      email: user.email || "",
      buyerType: user.buyerType || "Homeowner",
      city: user.city || ""
    });
    setProfileError("");
    setProfileSuccess("");
    setIsEditingProfile(true);
  };

  const handleCancelEdit = () => {
    setProfileForm({
      name: user.name || "",
      phone: user.phone || "",
      email: user.email || "",
      buyerType: user.buyerType || "Homeowner",
      city: user.city || ""
    });
    setProfileError("");
    setIsEditingProfile(false);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");
    setSavingProfile(true);
    const res = await updateProfile(profileForm);
    setSavingProfile(false);
    if (!res.ok) {
      setProfileError(res.error || "Could not update profile.");
      return;
    }
    setIsEditingProfile(false);
    setProfileSuccess("Profile updated.");
  };

  const handleSignOut = () => {
    logoutAccount();
    navigate("/login", { replace: true });
  };

  const renderWishlistRow = (product) => {
    const brandNames =
      getBrandsForProduct(product, brandsList)
        .slice(0, 2)
        .map((b) => b.name)
        .join(", ") || product.manufacturer;

    const waUrl = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
      `Hello Star Marketing, I am interested in ${product.name}. Please share model options and availability.`
    )}`;

    return (
      <article key={product.id} className="acct-item">
        <Link
          to={`/products/${product.slug}`}
          className="acct-item__media"
          aria-label={`View ${product.name}`}
        >
          <img src={product.images.hero} alt={product.name} loading="lazy" />
        </Link>

        <div className="acct-item__info">
          <span className="acct-item__cat">{product.categoryLabel}</span>
          <h3 className="acct-item__title">
            <Link to={`/products/${product.slug}`}>{product.name}</Link>
          </h3>
          {brandNames ? <p className="acct-item__brand">{brandNames}</p> : null}
        </div>

        <div className="acct-item__actions">
          <Link to={`/products/${product.slug}`} className="acct-btn acct-btn--dark">
            View Product
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="acct-btn acct-btn--outline"
          >
            WhatsApp Enquiry
          </a>
          <button
            type="button"
            className="acct-link-remove"
            onClick={() => toggleLike(product.id)}
            aria-label={`Remove ${product.name} from wishlist`}
          >
            Remove
          </button>
        </div>
      </article>
    );
  };

  const navItems = [
    { id: "overview", label: "Overview" },
    { id: "profile", label: "My Profile" },
    { id: "wishlist", label: "My Wishlist", count: likeCount },
    { id: "recent", label: "Recently Viewed", count: recentProducts.length },
    { id: "support", label: "Contact Support" }
  ];

  return (
    <PageTransition>
      <section className="acct-page">
        <div className="ds-container">
          <div className="acct-shell">
            <aside className="acct-sidebar" aria-label="Account navigation">
              <div className="acct-sidebar__brand">
                <img
                  src="/images/brand/star-marketing-mark.jpg"
                  alt="Star Marketing"
                  width="26"
                  height="26"
                />
                <span>STAR MARKETING</span>
              </div>

              <div className="acct-sidebar__identity">
                <div className="acct-initials" aria-hidden="true">
                  {initials}
                </div>
                <div className="acct-sidebar__who">
                  <div className="acct-sidebar__name">{user.name}</div>
                  <div className="acct-sidebar__sub">+91 {user.phone}</div>
                </div>
              </div>

              <nav className="acct-nav" aria-label="Account sections">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`acct-nav__item ${activeTab === item.id ? "is-active" : ""}`}
                    onClick={() => setActiveTab(item.id)}
                  >
                    <span>{item.label}</span>
                    {typeof item.count === "number" ? (
                      <span className="acct-nav__count">{item.count}</span>
                    ) : null}
                  </button>
                ))}
                <button
                  type="button"
                  className="acct-nav__item acct-nav__item--signout"
                  onClick={handleSignOut}
                >
                  <span>Sign Out</span>
                </button>
              </nav>
            </aside>

            <main className="acct-main">
              <header className="acct-header">
                <span className="acct-header__kicker">MY ACCOUNT</span>
                <h1 className="acct-header__title">Welcome back, {user.name}</h1>
                <p className="acct-header__subtitle">
                  Manage your account information and saved electrical products.
                </p>
              </header>

              {activeTab === "overview" ? (
                <div className="acct-stack">
                  <section className="acct-section" aria-label="Account summary">
                    <div className="acct-section__head">
                      <h2 className="acct-section__title">Account Overview</h2>
                      <button
                        type="button"
                        className="acct-text-action"
                        onClick={() => {
                          setActiveTab("profile");
                          handleStartEdit();
                        }}
                      >
                        Edit Profile
                      </button>
                    </div>

                    <dl className="acct-ledger">
                      <div className="acct-ledger__cell">
                        <dt>Contact Information</dt>
                        <dd>+91 {user.phone}</dd>
                        <dd className="acct-ledger__muted">{user.email}</dd>
                      </div>
                      <div className="acct-ledger__cell">
                        <dt>Customer Type</dt>
                        <dd>{user.buyerType || "Homeowner"}</dd>
                      </div>
                      <div className="acct-ledger__cell">
                        <dt>City / Area</dt>
                        <dd>{user.city || "Hyderabad"}</dd>
                      </div>
                      <div className="acct-ledger__cell">
                        <dt>Saved Products</dt>
                        <dd>
                          <button
                            type="button"
                            className="acct-ledger__link"
                            onClick={() => setActiveTab("wishlist")}
                          >
                            {likeCount} {likeCount === 1 ? "item" : "items"}
                          </button>
                        </dd>
                      </div>
                      <div className="acct-ledger__cell">
                        <dt>Recently Viewed</dt>
                        <dd>
                          <button
                            type="button"
                            className="acct-ledger__link"
                            onClick={() => setActiveTab("recent")}
                          >
                            {recentProducts.length}{" "}
                            {recentProducts.length === 1 ? "product" : "products"}
                          </button>
                        </dd>
                      </div>
                    </dl>
                  </section>

                  <section className="acct-section" aria-label="Saved products">
                    <div className="acct-section__head">
                      <h2 className="acct-section__title">Saved Products</h2>
                      <Link to="/products" className="acct-text-action">
                        Browse Catalogue
                      </Link>
                    </div>

                    {savedProducts.length > 0 ? (
                      <div className="acct-list">{savedProducts.map(renderWishlistRow)}</div>
                    ) : (
                      <div className="acct-empty">
                        <p>No saved products yet. Save items while browsing to compare or enquire later.</p>
                        <Link to="/products" className="acct-btn acct-btn--dark">
                          Explore Products
                        </Link>
                      </div>
                    )}
                  </section>
                </div>
              ) : null}

              {activeTab === "profile" ? (
                <section className="acct-section" aria-label="My Profile">
                  <div className="acct-section__head">
                    <div>
                      <h2 className="acct-section__title">My Profile</h2>
                      <p className="acct-section__desc">
                        Keep your contact details and customer category up to date.
                      </p>
                    </div>
                    {!isEditingProfile ? (
                      <button
                        type="button"
                        className="acct-btn acct-btn--outline"
                        onClick={handleStartEdit}
                      >
                        Edit Profile
                      </button>
                    ) : null}
                  </div>

                  {profileError ? (
                    <div className="acct-notice acct-notice--error">{profileError}</div>
                  ) : null}
                  {profileSuccess ? (
                    <div className="acct-notice acct-notice--success">{profileSuccess}</div>
                  ) : null}

                  {isEditingProfile ? (
                    <form className="acct-form" onSubmit={handleSaveProfile} noValidate>
                      <div className="acct-form__grid">
                        <div className="acct-field">
                          <label htmlFor="acct-name">Full Name *</label>
                          <input
                            id="acct-name"
                            type="text"
                            required
                            maxLength={80}
                            value={profileForm.name}
                            onChange={(e) =>
                              setProfileForm((p) => ({ ...p, name: e.target.value }))
                            }
                          />
                        </div>

                        <div className="acct-field">
                          <label htmlFor="acct-phone">Phone Number *</label>
                          <input
                            id="acct-phone"
                            type="tel"
                            required
                            maxLength={15}
                            value={profileForm.phone}
                            onChange={(e) =>
                              setProfileForm((p) => ({ ...p, phone: e.target.value }))
                            }
                          />
                        </div>

                        <div className="acct-field">
                          <label htmlFor="acct-email">Email Address *</label>
                          <input
                            id="acct-email"
                            type="email"
                            required
                            maxLength={120}
                            value={profileForm.email}
                            onChange={(e) =>
                              setProfileForm((p) => ({ ...p, email: e.target.value }))
                            }
                          />
                        </div>

                        <div className="acct-field">
                          <label htmlFor="acct-type">Customer Type</label>
                          <select
                            id="acct-type"
                            value={profileForm.buyerType}
                            onChange={(e) =>
                              setProfileForm((p) => ({ ...p, buyerType: e.target.value }))
                            }
                          >
                            {BUYER_TYPES.map((type) => (
                              <option key={type} value={type}>
                                {type}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="acct-field acct-field--full">
                          <label htmlFor="acct-city">City / Area</label>
                          <input
                            id="acct-city"
                            type="text"
                            maxLength={80}
                            placeholder="e.g. Koti, Banjara Hills, Hyderabad"
                            value={profileForm.city}
                            onChange={(e) =>
                              setProfileForm((p) => ({ ...p, city: e.target.value }))
                            }
                          />
                        </div>
                      </div>

                      <div className="acct-form__actions">
                        <button
                          type="submit"
                          className="acct-btn acct-btn--dark"
                          disabled={savingProfile}
                        >
                          {savingProfile ? "Saving..." : "Save Changes"}
                        </button>
                        <button
                          type="button"
                          className="acct-btn acct-btn--outline"
                          onClick={handleCancelEdit}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <dl className="acct-spec-table">
                      <div className="acct-spec-table__row">
                        <dt>Full Name</dt>
                        <dd>{user.name}</dd>
                      </div>
                      <div className="acct-spec-table__row">
                        <dt>Phone Number</dt>
                        <dd>+91 {user.phone}</dd>
                      </div>
                      <div className="acct-spec-table__row">
                        <dt>Email Address</dt>
                        <dd>{user.email}</dd>
                      </div>
                      <div className="acct-spec-table__row">
                        <dt>Customer Type</dt>
                        <dd>{user.buyerType || "Homeowner"}</dd>
                      </div>
                      <div className="acct-spec-table__row">
                        <dt>City / Area</dt>
                        <dd>{user.city || "Not specified"}</dd>
                      </div>
                    </dl>
                  )}
                </section>
              ) : null}

              {activeTab === "wishlist" ? (
                <section className="acct-section" aria-label="My Wishlist">
                  <div className="acct-section__head">
                    <div>
                      <h2 className="acct-section__title">My Wishlist ({likeCount})</h2>
                      <p className="acct-section__desc">
                        Saved items stay synchronised with your navbar wishlist.
                      </p>
                    </div>
                    <Link to="/products" className="acct-text-action">
                      Add Products
                    </Link>
                  </div>

                  {savedProducts.length > 0 ? (
                    <div className="acct-list">{savedProducts.map(renderWishlistRow)}</div>
                  ) : (
                    <div className="acct-empty">
                      <p>Your wishlist is currently empty.</p>
                      <Link to="/products" className="acct-btn acct-btn--dark">
                        Browse Products
                      </Link>
                    </div>
                  )}
                </section>
              ) : null}

              {activeTab === "recent" ? (
                <section className="acct-section" aria-label="Recently Viewed Products">
                  <div className="acct-section__head">
                    <div>
                      <h2 className="acct-section__title">Recently Viewed</h2>
                      <p className="acct-section__desc">
                        Your latest six products explored across the catalogue.
                      </p>
                    </div>
                    <Link to="/products" className="acct-text-action">
                      All Products
                    </Link>
                  </div>

                  {recentProducts.length > 0 ? (
                    <div className="acct-recent-grid">
                      {recentProducts.map((product) => {
                        const brandNames =
                          getBrandsForProduct(product, brandsList)
                            .slice(0, 2)
                            .map((b) => b.name)
                            .join(", ") || product.manufacturer;

                        return (
                          <article key={product.id} className="acct-recent-card">
                            <Link
                              to={`/products/${product.slug}`}
                              className="acct-recent-card__media"
                              aria-label={`View ${product.name}`}
                            >
                              <img src={product.images.hero} alt={product.name} loading="lazy" />
                            </Link>
                            <div className="acct-recent-card__body">
                              <span className="acct-item__cat">{product.categoryLabel}</span>
                              <h3 className="acct-recent-card__title">
                                <Link to={`/products/${product.slug}`}>{product.name}</Link>
                              </h3>
                              {brandNames ? (
                                <p className="acct-item__brand">{brandNames}</p>
                              ) : null}
                              <Link
                                to={`/products/${product.slug}`}
                                className="acct-text-action"
                              >
                                View Details →
                              </Link>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="acct-empty">
                      <p>You have not viewed any products yet.</p>
                      <Link to="/products" className="acct-btn acct-btn--dark">
                        Explore Catalogue
                      </Link>
                    </div>
                  )}
                </section>
              ) : null}

              {activeTab === "support" ? (
                <section className="acct-section" aria-label="Contact Support">
                  <div className="acct-section__head">
                    <div>
                      <h2 className="acct-section__title">Contact Support</h2>
                      <p className="acct-section__desc">
                        Connect with Star Marketing for product availability, sizing, and showroom assistance.
                      </p>
                    </div>
                  </div>

                  <dl className="acct-spec-table">
                    <div className="acct-spec-table__row">
                      <dt>Showroom Address</dt>
                      <dd>Star Marketing, Troop Bazaar, Koti, Hyderabad, Telangana 500001</dd>
                    </div>
                    <div className="acct-spec-table__row">
                      <dt>Direct WhatsApp</dt>
                      <dd>Message our showroom desk for genuine brand models and stock updates.</dd>
                    </div>
                  </dl>

                  <div className="acct-form__actions">
                    <a
                      href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                        `Hello Star Marketing, I am ${user.name} (+91 ${user.phone}) and would like assistance with electrical products.`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="acct-btn acct-btn--dark"
                    >
                      Message on WhatsApp
                    </a>
                    <Link to="/contact" className="acct-btn acct-btn--outline">
                      Visit Contact Page
                    </Link>
                  </div>
                </section>
              ) : null}
            </main>
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
