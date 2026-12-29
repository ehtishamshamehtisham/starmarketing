import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest, isApiConfigured } from "../utils/apiClient";

const LIKES_GUEST_KEY = "starmarketing_liked_v1";
const LIKES_USER_PREFIX = "starmarketing_liked_user_";
const RECENTLY_VIEWED_KEY = "starmarketing_recently_viewed_v1";
const AUTH_USERS_KEY = "starmarketing_users_v1";
const AUTH_SESSION_KEY = "starmarketing_session_v1";
const AUTH_TOKEN_KEY = "starmarketing_token_v1";

function getLikesStorageKey(userId) {
  return userId ? `${LIKES_USER_PREFIX}${userId}` : LIKES_GUEST_KEY;
}

const UserEngagementContext = createContext(null);

function readJsonStorage(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function UserEngagementProvider({ children }) {
  const [user, setUser] = useState(() => {
    const session = readJsonStorage(AUTH_SESSION_KEY, null);
    return session && typeof session === "object" ? session : null;
  });

  const [likedIds, setLikedIds] = useState(() => {
    const session = readJsonStorage(AUTH_SESSION_KEY, null);
    const key = getLikesStorageKey(session?.id);
    const saved = readJsonStorage(key, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [recentlyViewedIds, setRecentlyViewedIds] = useState([]);

  useEffect(() => {
    const savedRecent = readJsonStorage(RECENTLY_VIEWED_KEY, []);
    if (Array.isArray(savedRecent) && savedRecent.length) {
      setRecentlyViewedIds(savedRecent.slice(0, 6));
    }
  }, []);

  const [token, setToken] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return window.localStorage.getItem(AUTH_TOKEN_KEY) || "";
    } catch {
      return "";
    }
  });

  useEffect(() => {
    try {
      const key = getLikesStorageKey(user?.id);
      window.localStorage.setItem(key, JSON.stringify(likedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [likedIds, user?.id]);

  useEffect(() => {
    if (!isApiConfigured() || !token) return undefined;
    let active = true;
    apiRequest("/api/auth/me", { token }).then((res) => {
      if (!active) return;
      if (res.ok && res.data?.user) {
        setUser(res.data.user);
        if (Array.isArray(res.data.likedIds)) {
          setLikedIds(res.data.likedIds);
        }
        try {
          window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(res.data.user));
        } catch {
          // Ignore storage error
        }
      } else if (res.status === 401) {
        setUser(null);
        setToken("");
        try {
          window.localStorage.removeItem(AUTH_SESSION_KEY);
          window.localStorage.removeItem(AUTH_TOKEN_KEY);
        } catch {
          // Ignore
        }
      }
    });
    return () => {
      active = false;
    };
  }, [token]);

  const toggleLike = useCallback(
    async (productId) => {
      if (!productId) return;
      setLikedIds((prev) =>
        prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
      );

      if (isApiConfigured() && token) {
        const res = await apiRequest("/api/likes/toggle", {
          method: "POST",
          token,
          body: { productId }
        });
        if (res.ok && Array.isArray(res.data?.likedIds)) {
          setLikedIds(res.data.likedIds);
        }
      }
    },
    [token]
  );

  const isLiked = useCallback((productId) => likedIds.includes(productId), [likedIds]);

  const trackProductView = useCallback((productId) => {
    if (!productId || typeof window === "undefined") return;
    setRecentlyViewedIds((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)].slice(0, 6);
      try {
        window.localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  const registerAccount = useCallback(async ({ name, phone, email, buyerType, city, password }) => {
    const cleanName = String(name || "").trim().slice(0, 80);
    const cleanPhone = String(phone || "").replace(/\D/g, "").slice(-10);
    const cleanEmail = String(email || "").trim().toLowerCase().slice(0, 120);
    const cleanBuyerType = String(buyerType || "Homeowner").trim().slice(0, 40);
    const cleanCity = String(city || "").trim().slice(0, 80);
    const cleanPassword = String(password || "");

    if (!cleanName) return { ok: false, error: "Please enter your full name." };
    if (cleanPhone.length < 10) return { ok: false, error: "Please enter a valid 10-digit phone number." };
    if (!cleanEmail.includes("@")) return { ok: false, error: "Please enter a valid email address." };
    if (cleanPassword.length < 6) return { ok: false, error: "Password must be at least 6 characters." };

    if (isApiConfigured()) {
      const res = await apiRequest("/api/auth/signup", {
        method: "POST",
        body: {
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
          buyerType: cleanBuyerType,
          city: cleanCity,
          password: cleanPassword
        }
      });
      if (!res.ok) return { ok: false, error: res.error || "Could not create account." };
      const { user: apiUser, token: apiToken } = res.data;
      try {
        window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(apiUser));
        window.localStorage.setItem(AUTH_TOKEN_KEY, apiToken);
      } catch {
        // Ignore storage error
      }
      setUser(apiUser);
      setToken(apiToken);
      return { ok: true };
    }

    const users = readJsonStorage(AUTH_USERS_KEY, []);
    const list = Array.isArray(users) ? users : [];
    const exists = list.some((u) => u.phone === cleanPhone || u.email === cleanEmail);
    if (exists) {
      return { ok: false, error: "An account with this phone number or email already exists. Please login." };
    }

    const newAccount = {
      id: `user-${Date.now()}`,
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      buyerType: cleanBuyerType,
      city: cleanCity,
      password: cleanPassword,
      createdAt: new Date().toISOString()
    };

    try {
      window.localStorage.setItem(AUTH_USERS_KEY, JSON.stringify([...list, newAccount]));
      const sessionUser = {
        id: newAccount.id,
        name: newAccount.name,
        phone: newAccount.phone,
        email: newAccount.email,
        buyerType: newAccount.buyerType,
        city: newAccount.city
      };
      window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sessionUser));
      setUser(sessionUser);
      const userLikes = readJsonStorage(getLikesStorageKey(sessionUser.id), []);
      setLikedIds(Array.isArray(userLikes) ? userLikes : []);
    } catch {
      return { ok: false, error: "Could not save account in this browser." };
    }

    return { ok: true };
  }, []);

  const loginAccount = useCallback(async ({ identifier, password }) => {
    const cleanId = String(identifier || "").trim().toLowerCase();
    const digitsId = cleanId.replace(/\D/g, "").slice(-10);
    const cleanPassword = String(password || "");

    if (!cleanId || !cleanPassword) {
      return { ok: false, error: "Please enter your phone/email and password." };
    }

    if (isApiConfigured()) {
      const res = await apiRequest("/api/auth/login", {
        method: "POST",
        body: { identifier: cleanId, password: cleanPassword }
      });
      if (!res.ok) return { ok: false, error: res.error || "Invalid phone/email or password." };
      const { user: apiUser, token: apiToken, likedIds: apiLikes } = res.data;
      try {
        window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(apiUser));
        window.localStorage.setItem(AUTH_TOKEN_KEY, apiToken);
      } catch {
        // Ignore storage error
      }
      setUser(apiUser);
      setToken(apiToken);
      if (Array.isArray(apiLikes)) setLikedIds(apiLikes);
      return { ok: true };
    }

    const users = readJsonStorage(AUTH_USERS_KEY, []);
    const list = Array.isArray(users) ? users : [];
    const matched = list.find(
      (u) => (u.email === cleanId || (digitsId.length >= 10 && u.phone === digitsId)) && u.password === cleanPassword
    );

    if (!matched) {
      return { ok: false, error: "Invalid phone/email or password." };
    }

    const sessionUser = {
      id: matched.id,
      name: matched.name,
      phone: matched.phone,
      email: matched.email,
      buyerType: matched.buyerType,
      city: matched.city
    };

    try {
      window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(sessionUser));
    } catch {
      // Ignore storage error
    }
    setUser(sessionUser);
    const userLikes = readJsonStorage(getLikesStorageKey(sessionUser.id), []);
    setLikedIds(Array.isArray(userLikes) ? userLikes : []);
    return { ok: true };
  }, []);

  const updateProfile = useCallback(
    async ({ name, phone, email, buyerType, city }) => {
      if (!user?.id) {
        return { ok: false, error: "You must be signed in to update your profile." };
      }

      const cleanName = String(name || "").trim().slice(0, 80);
      const cleanPhone = String(phone || "").replace(/\D/g, "").slice(-10);
      const cleanEmail = String(email || "").trim().toLowerCase().slice(0, 120);
      const cleanBuyerType = String(buyerType || "Homeowner").trim().slice(0, 40);
      const cleanCity = String(city || "").trim().slice(0, 80);

      if (!cleanName) return { ok: false, error: "Please enter your full name." };
      if (cleanPhone.length < 10) return { ok: false, error: "Please enter a valid 10-digit phone number." };
      if (!cleanEmail.includes("@") || !cleanEmail.includes(".")) {
        return { ok: false, error: "Please enter a valid email address." };
      }

      const updatedSessionUser = {
        id: user.id,
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        buyerType: cleanBuyerType,
        city: cleanCity
      };

      if (isApiConfigured() && token) {
        const res = await apiRequest("/api/auth/profile", {
          method: "PUT",
          token,
          body: {
            name: cleanName,
            phone: cleanPhone,
            email: cleanEmail,
            buyerType: cleanBuyerType,
            city: cleanCity
          }
        });
        if (res.ok && res.data?.user) {
          try {
            window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(res.data.user));
          } catch {
            // Ignore storage error
          }
          setUser(res.data.user);
          return { ok: true };
        }
        if (!res.ok && res.status && res.status !== 404) {
          return { ok: false, error: res.error || "Could not update profile." };
        }
      }

      const users = readJsonStorage(AUTH_USERS_KEY, []);
      const list = Array.isArray(users) ? users : [];
      const duplicate = list.some(
        (u) => u.id !== user.id && (u.phone === cleanPhone || u.email === cleanEmail)
      );
      if (duplicate) {
        return { ok: false, error: "Another account already uses this phone number or email." };
      }

      const nextList = list.map((u) =>
        u.id === user.id
          ? {
              ...u,
              name: cleanName,
              phone: cleanPhone,
              email: cleanEmail,
              buyerType: cleanBuyerType,
              city: cleanCity
            }
          : u
      );

      try {
        window.localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(nextList));
        window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(updatedSessionUser));
      } catch {
        return { ok: false, error: "Could not save profile changes in this browser." };
      }

      setUser(updatedSessionUser);
      return { ok: true };
    },
    [user, token]
  );

  const logoutAccount = useCallback(() => {
    try {
      window.localStorage.removeItem(AUTH_SESSION_KEY);
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    } catch {
      // Ignore storage error
    }
    setUser(null);
    setToken("");
    const guestLikes = readJsonStorage(LIKES_GUEST_KEY, []);
    setLikedIds(Array.isArray(guestLikes) ? guestLikes : []);
  }, []);

  return (
    <UserEngagementContext.Provider
      value={{
        likedIds,
        likeCount: likedIds.length,
        toggleLike,
        isLiked,
        recentlyViewedIds,
        trackProductView,
        user,
        token,
        registerAccount,
        loginAccount,
        updateProfile,
        logoutAccount
      }}
    >
      {children}
    </UserEngagementContext.Provider>
  );
}

export function useUserEngagement() {
  const ctx = useContext(UserEngagementContext);
  if (!ctx) {
    throw new Error("useUserEngagement must be used inside UserEngagementProvider");
  }
  return ctx;
}
