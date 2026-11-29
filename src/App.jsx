import { useLocation } from "react-router-dom";
import SmoothScroll from "./components/animations/SmoothScroll";
import PageLayout from "./components/layout/PageLayout";
import AppRoutes from "./router/routes";
import { useRouteMeta } from "./utils/seo";

export default function App() {
  const { pathname } = useLocation();
  useRouteMeta(pathname);

  return (
    <>
      <SmoothScroll />
      <PageLayout>
        <AppRoutes />
      </PageLayout>
    </>
  );
}

