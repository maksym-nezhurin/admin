/**
 * Markets of staff roles in the role picker (ADR-002 §1). The server decides
 * (user-service role-markets.policy); this only shapes the form.
 */

/** Roles that act in chosen markets. SUPER_ADMIN covers every market; USER has none. */
export const STAFF_ROLES: readonly string[] = ['ADMIN', 'MODERATOR', 'SUPPORT'];

/** V1 markets, the same list as user-service MARKETS. */
export const MARKETS: readonly string[] = ['PL', 'SK', 'UA'];

export const isStaffRole = (name: string): boolean => STAFF_ROLES.includes(name);

/** The markets the admin may add or remove: every market, or the ones they hold. */
export function grantableMarkets(scope: 'all' | string[] | null): string[] {
  if (scope === 'all') return [...MARKETS];
  return MARKETS.filter((m) => (scope ?? []).includes(m));
}

/**
 * Markets for each selected staff role: what the user has now, and for a role they
 * don't have yet, their own country when the admin may grant it.
 */
export function initialRoleMarkets(params: {
  selectedRoles: readonly string[];
  current: Readonly<Record<string, string[]>>;
  previous: Readonly<Record<string, string[]>>;
  userCountry: string | null;
  grantable: readonly string[];
}): Record<string, string[]> {
  const result: Record<string, string[]> = {};
  for (const role of params.selectedRoles.filter(isStaffRole)) {
    const country = params.userCountry?.trim().toUpperCase();
    result[role] =
      params.previous[role] ??
      params.current[role] ??
      (country && params.grantable.includes(country) ? [country] : []);
  }
  return result;
}

/** Staff roles left without a market; the form can't be saved while there are any. */
export function rolesMissingMarkets(markets: Readonly<Record<string, string[]>>): string[] {
  return Object.entries(markets)
    .filter(([, codes]) => codes.length === 0)
    .map(([role]) => role);
}
