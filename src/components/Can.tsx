import React from 'react';
import { usePermissions } from '../hooks/usePermissions';
import type { AdminPermission, PageAccess } from '../permissions/permissions';

type CanProps = {
  children: React.ReactNode;
  fallback?: React.ReactNode;
} & (
  | { permission: AdminPermission; countryCode?: string | null; access?: never }
  | { access: PageAccess; permission?: never; countryCode?: never }
);

/**
 * Shows `children` only when the admin may do it (ADR-002). With `countryCode`, the
 * permission must cover that market. Hidden while permissions load. This hides UI only;
 * the server refuses the call anyway.
 */
export const Can: React.FC<CanProps> = ({ children, fallback = null, ...rule }) => {
  const permissions = usePermissions();
  if (permissions.loading) return null;
  const allowed = rule.permission
    ? permissions.can(rule.permission, rule.countryCode)
    : permissions.allows(rule.access!);
  return <>{allowed ? children : fallback}</>;
};
