import { Route } from 'react-router-dom';
import { PrivateRoute } from './PrivateRoute';
import { Can } from '../components/Can';
import { PAGE_ACCESS, type PageAccess } from '../permissions/permissions';
import { ROUTES, PAGES, LAYOUTS } from './constants';
import { AccessDenied } from '../components/Restrictions/AccessDenied';

const DEFAULT_FALLBACK = <AccessDenied />;

/**
 * A page the admin may open only with `access` (PAGE_ACCESS, ADR-002). The server
 * refuses the page's calls anyway; this keeps the admin from landing on a dead page.
 */
const PageRoute: React.FC<{
  access: PageAccess;
  children: React.ReactNode;
}> = ({ access, children }) => (
  <Can access={access} fallback={DEFAULT_FALLBACK}>
    {children}
  </Can>
);

/**
 * 🎯 Основні роути з захистом
 */
export const ProtectedCoreRoutes = (
  <Route
    path={ROUTES.DASHBOARD}
    element={
      <PrivateRoute>
        <LAYOUTS.General />
      </PrivateRoute>
    }
  >
    {/* Dashboard index page - redirects to main dashboard */}
    <Route index element={<PAGES.Dashboard />} />
    
    {/* Main dashboard route (alternative path) */}
    <Route 
      path={ROUTES.MAIN} 
      element={<PAGES.Dashboard />} 
    />
    
    {/* Pages for anyone signed in */}
    <Route 
      path={ROUTES.PROFILE} 
      element={
        <PageRoute access={PAGE_ACCESS.profile}>
          <PAGES.Profile />
        </PageRoute>
      } 
    />
    
    <Route 
      path={ROUTES.SETTINGS} 
      element={
        <PageRoute access={PAGE_ACCESS.settings}>
          <PAGES.Settings />
        </PageRoute>
      } 
    />

    <Route 
      path={ROUTES.ANNOUNCEMENTS} 
      element={
        <PageRoute access={PAGE_ACCESS.announcements}>
          <PAGES.Announcements />
        </PageRoute>
      } 
    />
    
    <Route 
      path={ROUTES.ANNOUNCEMENT_DETAIL} 
      element={
        <PageRoute access={PAGE_ACCESS.announcements}>
          <PAGES.Announcement />
        </PageRoute>
      } 
    />

    {/* Staff tools */}
    <Route 
      path={ROUTES.SCRAPPER} 
      element={
        <PageRoute access={PAGE_ACCESS.scrapper}>
          <LAYOUTS.Scrapper />
        </PageRoute>
      }
    >
      <Route index element={<PAGES.DashboardScrapper />} />
      <Route path={ROUTES.SCRAPPER_TASK} element={<PAGES.ScrapperTask />} />
    </Route>

    {/* Admin pages: each needs its permission code */}
    <Route 
      path={ROUTES.USERS} 
      element={
        <PageRoute access={PAGE_ACCESS.users}>
          <PAGES.Users />
        </PageRoute>
      } 
    />

    <Route 
      path={ROUTES.DEMO_ACCOUNTS} 
      element={
        <PageRoute access={PAGE_ACCESS.demoAccounts}>
          <PAGES.DemoAccounts />
        </PageRoute>
      } 
    />

    <Route
      path={ROUTES.ADMIN}
      element={
        <PageRoute access={PAGE_ACCESS.admin}>
          <PAGES.Admin />
        </PageRoute>
      }
    />

    <Route
      path={ROUTES.CATALOG_MODERATION}
      element={
        <PageRoute access={PAGE_ACCESS.catalogModeration}>
          <PAGES.CatalogModeration />
        </PageRoute>
      }
    />

    <Route
      path={ROUTES.SERVICE_HISTORY_MODERATION}
      element={
        <PageRoute access={PAGE_ACCESS.serviceHistoryModeration}>
          <PAGES.ServiceHistoryModeration />
        </PageRoute>
      }
    />


    <Route 
      path={ROUTES.AUDIT} 
      element={
        <PageRoute access={PAGE_ACCESS.audit}>
          <PAGES.Audit />
        </PageRoute>
      } 
    />

    <Route 
      path={ROUTES.SYSTEM} 
      element={
        <PageRoute access={PAGE_ACCESS.system}>
          <PAGES.System />
        </PageRoute>
      } 
    />

  </Route>
);
