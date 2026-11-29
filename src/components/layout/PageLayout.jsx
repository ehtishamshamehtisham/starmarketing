import Header from "../navigation/Header";
import Footer from "./Footer";
import ScrollProgress from "../common/ScrollProgress";

export default function PageLayout({ children }) {
  return (
    <>
      <ScrollProgress />
      <Header />
      <main>{children}</main>
      <Footer />
    </>
  );
}

