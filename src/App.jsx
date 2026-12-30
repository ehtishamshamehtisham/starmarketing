import { useLocation } from "react-router-dom";
import SmoothScroll from "./components/animations/SmoothScroll";
import PageLayout from "./components/layout/PageLayout";
import AppRoutes from "./router/routes";
import { useRouteMeta } from "./utils/seo";
import { SiteContentProvider } from "./context/SiteContentContext";
import { UserEngagementProvider } from "./context/UserEngagementContext";
import { ProjectBuilderProvider } from "./context/ProjectBuilderContext";

export default function App() {
  const { pathname } = useLocation();
  useRouteMeta(pathname);

  return (
    <SiteContentProvider>
      <UserEngagementProvider>
        <ProjectBuilderProvider>
          <SmoothScroll />
          <PageLayout>
            <AppRoutes />
          </PageLayout>
        </ProjectBuilderProvider>
      </UserEngagementProvider>
    </SiteContentProvider>
  );
}
