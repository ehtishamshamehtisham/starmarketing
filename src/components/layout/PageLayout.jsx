import { Suspense, lazy, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Header from "../navigation/Header";
import Footer from "./Footer";
import ScrollToTopButton from "../common/ScrollToTopButton";
import FloatingWhatsAppButton from "../common/FloatingWhatsAppButton";
import CookieConsent from "../common/CookieConsent";

const SiteChatbot = lazy(() => import("../common/SiteChatbot"));

export default function PageLayout({ children }) {
  const { pathname } = useLocation();
  const isAuthPage = pathname === "/login" || pathname === "/signup";
  const [mountChatbot, setMountChatbot] = useState(false);

  useEffect(() => {
    if (isAuthPage || mountChatbot) return undefined;
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(() => setMountChatbot(true), { timeout: 1800 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = window.setTimeout(() => setMountChatbot(true), 1200);
    return () => window.clearTimeout(timer);
  }, [isAuthPage, mountChatbot]);

  if (isAuthPage) {
    return <main>{children}</main>;
  }

  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <ScrollToTopButton />
      <FloatingWhatsAppButton />
      {mountChatbot ? (
        <Suspense fallback={null}>
          <SiteChatbot />
        </Suspense>
      ) : null}
      <CookieConsent />
    </>
  );
}

