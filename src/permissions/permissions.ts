/**
 * What the signed-in admin may do (ADR-002 §5, §7). The admin app shows and hides
 * pages, menu items and buttons from these codes, never from role names or levels.
 * The server still decides: a call made anyway is refused with 403.
 *
 * Source: GET /v1/auth/me/permissions.
 */
export type AdminPermission =
  | 'admin.user.read'
  | 'admin.user.verify'
  | 'admin.user.suspend'
  | 'admin.user.role.assign'
  | 'admin.org.read'
  | 'admin.org.verify'
  | 'admin.org.suspend'
  | 'admin.order.read'
  | 'admin.listing.moderate'
  | 'admin.review.moderate'
  | 'admin.history.moderate'
  | 'admin.catalog.moderate'
  | 'admin.flag.manage';

export type PermissionSummary = {
  userId?: string;
  owner: string[];
  /** countryCodes [] means every market. */
  admin: { permission: string; countryCodes: string[] }[];
  organizations: { organizationId: string; role: string; permissions: string[] }[];
};

export const EMPTY_SUMMARY: PermissionSummary = { owner: [], admin: [], organizations: [] };

/** Accepts the bare summary or a { data } envelope. */
export function summaryFrom(payload: unknown): PermissionSummary {
  const body =
    payload && typeof payload === 'object' && 'data' in payload
      ? (payload as { data: unknown }).data
      : payload;
  const s = body as Partial<PermissionSummary> | null;
  return {
    userId: s?.userId,
    owner: Array.isArray(s?.owner) ? s!.owner : [],
    admin: Array.isArray(s?.admin) ? s!.admin : [],
    organizations: Array.isArray(s?.organizations) ? s!.organizations : [],
  };
}

/** 'all', the list of markets, or null when the code isn't held at all. */
export function countriesFor(
  summary: PermissionSummary,
  permission: AdminPermission,
): 'all' | string[] | null {
  const entry = summary.admin.find((a) => a.permission === permission);
  if (!entry) return null;
  return entry.countryCodes.length === 0 ? 'all' : entry.countryCodes;
}

/**
 * Whether the admin holds `permission`; with `countryCode`, in that market. A row with
 * no market (null) is only for every-market admins, the same rule as the server.
 */
export function can(
  summary: PermissionSummary,
  permission: AdminPermission,
  countryCode?: string | null,
): boolean {
  const countries = countriesFor(summary, permission);
  if (countries === null) return false;
  if (countries === 'all' || countryCode === undefined) return true;
  if (!countryCode) return false;
  return countries.includes(countryCode.trim().toUpperCase());
}

/** Any staff permission at all: the admin app is for staff. */
export function isStaff(summary: PermissionSummary): boolean {
  return summary.admin.length > 0;
}

/** Every market the admin acts in, across codes: 'all', or a sorted list. */
export function adminMarkets(summary: PermissionSummary): 'all' | string[] {
  if (summary.admin.some((a) => a.countryCodes.length === 0)) return 'all';
  return [...new Set(summary.admin.flatMap((a) => a.countryCodes))].sort();
}

/**
 * What each page needs. `staff` is any admin code; `signedIn` is any signed-in user.
 * Changing who sees a page means changing this table.
 */
export type PageAccess = AdminPermission | 'staff' | 'signedIn';

export const PAGE_ACCESS = {
  dashboard: 'signedIn',
  profile: 'signedIn',
  settings: 'signedIn',
  announcements: 'staff',
  scrapper: 'admin.catalog.moderate',
  users: 'admin.user.read',
  demoAccounts: 'admin.user.read',
  admin: 'admin.org.read',
  catalogModeration: 'admin.catalog.moderate',
  serviceHistoryModeration: 'admin.history.moderate',
  audit: 'admin.flag.manage',
  system: 'admin.flag.manage',
} as const satisfies Record<string, PageAccess>;

export function allows(summary: PermissionSummary, access: PageAccess, signedIn: boolean): boolean {
  if (access === 'signedIn') return signedIn;
  if (access === 'staff') return isStaff(summary);
  return can(summary, access);
}
