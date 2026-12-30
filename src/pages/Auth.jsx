import { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import PageTransition from "../components/animations/PageTransition";
import { useUserEngagement } from "../context/UserEngagementContext";

export default function Auth({ initialMode = "login" }) {
  const location = useLocation();
  const navigate = useNavigate();
  const isSignupRoute = location.pathname === "/signup" || initialMode === "signup";
  const [mode, setMode] = useState(isSignupRoute ? "signup" : "login");

  const { user, registerAccount, loginAccount } = useUserEngagement();
  const searchParams = new URLSearchParams(location.search);
  const needsLoginForProject = searchParams.get("reason") === "project";

  const getPostAuthDestination = () => {
    try {
      const raw = window.sessionStorage.getItem("starmarketing_pending_project_item_v1");
      if (raw) {
        const pending = JSON.parse(raw);
        if (pending?.returnTo) return pending.returnTo;
        return "/project";
      }
    } catch {
      // Ignore storage error
    }
    return "/account";
  };

  const [loginForm, setLoginForm] = useState({ identifier: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    name: "",
    phone: "",
    email: "",
    buyerType: "Homeowner",
    city: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [agreedToPolicy, setAgreedToPolicy] = useState(false);

  useEffect(() => {
    setMode(location.pathname === "/signup" ? "signup" : "login");
    setError("");
    setStatusMsg("");
  }, [location.pathname]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    if (!agreedToPolicy) {
      setError("Please agree to our Privacy Policy before logging in.");
      return;
    }
    const res = await loginAccount(loginForm);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(getPostAuthDestination(), { replace: true });
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setStatusMsg("");
    if (!agreedToPolicy) {
      setError("Please agree to our Privacy Policy before creating an account.");
      return;
    }
    if (signupForm.password !== signupForm.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    const res = await registerAccount(signupForm);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(getPostAuthDestination(), { replace: true });
  };

  if (user) {
    return <Navigate to="/account" replace />;
  }

  return (
    <PageTransition>
      <section className="auth-clean-page">
        <div className="auth-clean-topbar">
          <Link to="/" className="auth-clean-brand" aria-label="Star Marketing Home">
            <img
              src="/images/brand/star-marketing-mark.jpg"
              alt=""
              className="wordmark__mark"
              width="38"
              height="38"
              aria-hidden="true"
            />
            <span className="auth-clean-brand__name">STAR MARKETING</span>
          </Link>
          <Link to="/" className="auth-clean-back">
            ← Back to Website
          </Link>
        </div>

        <div className="auth-clean-center">
          <div className="auth-card auth-card--clean">
            {needsLoginForProject ? (
              <div
                role="status"
                style={{
                  marginBottom: "16px",
                  padding: "12px 14px",
                  border: "1px solid #a88a55",
                  backgroundColor: "#faf6ee",
                  color: "#4a3515",
                  fontSize: "13.5px"
                }}
              >
                Please log in or create an account first — your selected product will be added to
                your Project Builder automatically right after signing in.
              </div>
            ) : null}
            {user ? (
              <div className="auth-profile">
                <h1 className="auth-clean-title">Welcome, {user.name}</h1>
                <p className="auth-clean-subtitle">
                  Manage your saved details and liked products across Star Marketing.
                </p>

                {statusMsg ? <div className="auth-alert auth-alert--success">{statusMsg}</div> : null}

                <div className="auth-profile-grid">
                  <div className="auth-profile-item">
                    <span className="auth-profile-label">Phone Number</span>
                    <span className="auth-profile-val">+91 {user.phone}</span>
                  </div>
                  <div className="auth-profile-item">
                    <span className="auth-profile-label">Email</span>
                    <span className="auth-profile-val">{user.email}</span>
                  </div>
                  <div className="auth-profile-item">
                    <span className="auth-profile-label">Customer Type</span>
                    <span className="auth-profile-val">{user.buyerType}</span>
                  </div>
                  {user.city ? (
                    <div className="auth-profile-item">
                      <span className="auth-profile-label">City / Area</span>
                      <span className="auth-profile-val">{user.city}</span>
                    </div>
                  ) : null}
                  <div className="auth-profile-item">
                    <span className="auth-profile-label">Liked Products</span>
                    <span className="auth-profile-val">{likeCount}</span>
                  </div>
                </div>

                <div className="auth-profile-actions">
                  <Link to="/products?liked=1" className="auth-clean-primary-btn">
                    View Liked Products ({likeCount})
                  </Link>
                  <button
                    type="button"
                    className="auth-clean-secondary-btn"
                    onClick={() => {
                      logoutAccount();
                      setStatusMsg("Signed out.");
                    }}
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="auth-header">
                  <h1 className="auth-clean-title">
                    {mode === "signup" ? "Create Your Account" : "Sign In"}
                  </h1>
                  <p className="auth-clean-subtitle">
                    {mode === "signup"
                      ? "We collect only essential details needed to create your account and respond to showroom enquiries."
                      : "Login using your registered phone number or email address."}
                  </p>
                </div>

                <div className="auth-mode-switch" role="tablist" aria-label="Authentication mode">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "login"}
                    className={`auth-mode-tab ${mode === "login" ? "is-active" : ""}`}
                    onClick={() => {
                      setMode("login");
                      setError("");
                      navigate("/login", { replace: true });
                    }}
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "signup"}
                    className={`auth-mode-tab ${mode === "signup" ? "is-active" : ""}`}
                    onClick={() => {
                      setMode("signup");
                      setError("");
                      navigate("/signup", { replace: true });
                    }}
                  >
                    Sign Up
                  </button>
                </div>

                {error ? <div className="auth-alert auth-alert--error">{error}</div> : null}
                {statusMsg ? <div className="auth-alert auth-alert--success">{statusMsg}</div> : null}

                {mode === "login" ? (
                  <form className="auth-form" onSubmit={handleLoginSubmit} noValidate>
                    <div className="auth-field">
                      <label htmlFor="login-identifier">Phone Number or Email *</label>
                      <input
                        id="login-identifier"
                        type="text"
                        required
                        maxLength={120}
                        placeholder="e.g. 9885164447 or you@example.com"
                        value={loginForm.identifier}
                        onChange={(e) => setLoginForm((p) => ({ ...p, identifier: e.target.value }))}
                      />
                    </div>

                    <div className="auth-field">
                      <label htmlFor="login-password">Password *</label>
                      <input
                        id="login-password"
                        type="password"
                        required
                        maxLength={64}
                        placeholder="Enter your password"
                        value={loginForm.password}
                        onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
                      />
                    </div>

                    <label className="auth-consent-row">
                      <input
                        type="checkbox"
                        checked={agreedToPolicy}
                        onChange={(e) => setAgreedToPolicy(e.target.checked)}
                      />
                      <span>
                        I agree to Star Marketing using my data for login, enquiries &amp; support per the{" "}
                        <Link to="/privacy-policy" target="_blank" className="auth-consent-link">
                          Privacy Policy
                        </Link>{" "}
                        &amp;{" "}
                        <Link to="/terms-and-conditions" target="_blank" className="auth-consent-link">
                          Terms
                        </Link>
                        .
                      </span>
                    </label>

                    <button type="submit" className="auth-clean-primary-btn auth-submit-btn">
                      Login
                    </button>
                    <p style={{ margin: "14px 0 0", textAlign: "center", fontSize: "13.5px", color: "#555555" }}>
                      New user?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setMode("signup");
                          setError("");
                          setStatusMsg("");
                        }}
                        style={{
                          background: "none",
                          border: 0,
                          padding: 0,
                          color: "#111111",
                          fontWeight: 600,
                          textDecoration: "underline",
                          cursor: "pointer"
                        }}
                      >
                        Sign Up
                      </button>
                    </p>
                  </form>
                ) : (
                  <form className="auth-form" onSubmit={handleSignupSubmit} noValidate>
                    <div className="auth-form-grid">
                      <div className="auth-field">
                        <label htmlFor="signup-name">Full Name *</label>
                        <input
                          id="signup-name"
                          type="text"
                          required
                          maxLength={80}
                          placeholder="Your full name"
                          value={signupForm.name}
                          onChange={(e) => setSignupForm((p) => ({ ...p, name: e.target.value }))}
                        />
                      </div>

                      <div className="auth-field">
                        <label htmlFor="signup-phone">Phone Number *</label>
                        <input
                          id="signup-phone"
                          type="tel"
                          required
                          maxLength={20}
                          placeholder="10-digit mobile number"
                          value={signupForm.phone}
                          onChange={(e) => setSignupForm((p) => ({ ...p, phone: e.target.value }))}
                        />
                      </div>
                    </div>

                    <div className="auth-form-grid">
                      <div className="auth-field">
                        <label htmlFor="signup-email">Email Address *</label>
                        <input
                          id="signup-email"
                          type="email"
                          required
                          maxLength={120}
                          placeholder="you@example.com"
                          value={signupForm.email}
                          onChange={(e) => setSignupForm((p) => ({ ...p, email: e.target.value }))}
                        />
                      </div>

                      <div className="auth-field">
                        <label htmlFor="signup-buyer-type">Customer Type (Optional)</label>
                        <select
                          id="signup-buyer-type"
                          value={signupForm.buyerType}
                          onChange={(e) => setSignupForm((p) => ({ ...p, buyerType: e.target.value }))}
                        >
                          <option value="Homeowner">Homeowner</option>
                          <option value="Interior Designer">Interior Designer</option>
                          <option value="Electrical Contractor">Electrical Contractor</option>
                          <option value="Wholesale / Dealer">Wholesale / Dealer</option>
                        </select>
                      </div>
                    </div>

                    <div className="auth-field">
                      <label htmlFor="signup-city">City / Area (Optional)</label>
                      <input
                        id="signup-city"
                        type="text"
                        maxLength={80}
                        placeholder="e.g. Hyderabad, Secunderabad"
                        value={signupForm.city}
                        onChange={(e) => setSignupForm((p) => ({ ...p, city: e.target.value }))}
                      />
                    </div>

                    <div className="auth-form-grid">
                      <div className="auth-field">
                        <label htmlFor="signup-password">Password *</label>
                        <input
                          id="signup-password"
                          type="password"
                          required
                          minLength={6}
                          maxLength={64}
                          placeholder="Minimum 6 characters"
                          value={signupForm.password}
                          onChange={(e) => setSignupForm((p) => ({ ...p, password: e.target.value }))}
                        />
                      </div>

                      <div className="auth-field">
                        <label htmlFor="signup-confirm">Confirm Password *</label>
                        <input
                          id="signup-confirm"
                          type="password"
                          required
                          minLength={6}
                          maxLength={64}
                          placeholder="Re-enter password"
                          value={signupForm.confirmPassword}
                          onChange={(e) => setSignupForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                        />
                      </div>
                    </div>

                    <label className="auth-consent-row">
                      <input
                        type="checkbox"
                        checked={agreedToPolicy}
                        onChange={(e) => setAgreedToPolicy(e.target.checked)}
                      />
                      <span>
                        I agree to Star Marketing using my data for account access, enquiries &amp; support per the{" "}
                        <Link to="/privacy-policy" target="_blank" className="auth-consent-link">
                          Privacy Policy
                        </Link>{" "}
                        &amp;{" "}
                        <Link to="/terms-and-conditions" target="_blank" className="auth-consent-link">
                          Terms
                        </Link>
                        .
                      </span>
                    </label>

                    <button type="submit" className="auth-clean-primary-btn auth-submit-btn">
                      Create Account
                    </button>
                    <p style={{ margin: "14px 0 0", textAlign: "center", fontSize: "13.5px", color: "#555555" }}>
                      Already have an account?{" "}
                      <button
                        type="button"
                        onClick={() => {
                          setMode("login");
                          setError("");
                          setStatusMsg("");
                        }}
                        style={{
                          background: "none",
                          border: 0,
                          padding: 0,
                          color: "#111111",
                          fontWeight: 600,
                          textDecoration: "underline",
                          cursor: "pointer"
                        }}
                      >
                        Login
                      </button>
                    </p>
                  </form>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
