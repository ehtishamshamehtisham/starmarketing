import Header from "../navigation/Header";
import Footer from "./Footer";
import ScrollProgress from "../common/ScrollProgress";
import SiteChatbot from "../common/SiteChatbot";
import ScrollToTopButton from "../common/ScrollToTopButton";

export default function PageLayout({ children }) {
  return (
    <>
      <ScrollProgress />
      <Header />
      <main>{children}</main>
      <Footer />
      <ScrollToTopButton />
      <SiteChatbot />
    </>
  );
}

