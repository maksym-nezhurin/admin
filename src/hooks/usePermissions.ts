import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/auth';
import {
  EMPTY_SUMMARY,
  adminMarkets,
  allows,
  can,
  countriesFor,
  isStaff,
  type AdminPermission,
  type PageAccess,
} from '../permissions/permissions';

/**
 * The signed-in admin's permissions from GET /v1/auth/me/permissions, cached per user.
 * Until it loads, everything is hidden (`loading` says so).
 */
export function usePermissions() {
  const { userInfo } = useAuth();
  const userId = userInfo?.id;
  const query = useQuery({
    queryKey: ['me-permissions', userId],
    queryFn: () => authService.getMyPermissions(),
    enabled: !!userId,
    staleTime: 60_000,
  });
  const summary = query.data ?? EMPTY_SUMMARY;
  const signedIn = !!userId;
  return {
    summary,
    loading: signedIn && query.isLoading,
    can: (permission: AdminPermission, countryCode?: string | null) =>
      can(summary, permission, countryCode),
    allows: (access: PageAccess) => allows(summary, access, signedIn),
    countriesFor: (permission: AdminPermission) => countriesFor(summary, permission),
    isStaff: isStaff(summary),
    markets: adminMarkets(summary),
  };
}
