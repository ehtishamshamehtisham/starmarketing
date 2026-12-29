import { useLocation } from "react-router-dom";
import Header from "../navigation/Header";
import Footer from "./Footer";
import SiteChatbot from "../common/SiteChatbot";
import ScrollToTopButton from "../common/ScrollToTopButton";
import FloatingWhatsAppButton from "../common/FloatingWhatsAppButton";
import CookieConsent from "../common/CookieConsent";

export default function PageLayout({ children }) {
  const { pathname } = useLocation();
  const isAuthPage = pathname === "/login" || pathname === "/signup";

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
      <SiteChatbot />
      <CookieConsent />
    </>
  );
}

