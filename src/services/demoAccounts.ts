import apiClient from '../api/apiClient';
import { authService } from './auth';

/** Demo accounts for advisors, marketing and testers (AUT-92), user-service /v1/admin/demo-accounts. */
export type DemoInviteStatus = 'none' | 'pending' | 'expired' | 'accepted';

export type DemoAccount = {
  id: string;
  username: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  countryCode: string | null;
  createdAt: string;
  lastLoginAt: string | null;
  isActive: boolean;
  demoExpiresAt: string | null;
  revoked: boolean;
  expired: boolean;
  invite: DemoInviteStatus;
};

export type DemoInvite = { url: string; expiresAt: string };

export type CreateDemoAccountInput = {
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  countryCode: string;
  /** ISO date-time, or omitted for no end date. */
  expiresAt?: string;
};

export type DemoGarageResult = { found: number; deleted: number; created: string[] };

const BASE = 'v1/admin/demo-accounts';

/** The gateway wraps bodies in { data }. */
function unwrap<T>(body: unknown): T {
  return (body && typeof body === 'object' && 'data' in body ? (body as { data: T }).data : body) as T;
}

/** The server's reason for a refusal, for the page's error line. */
export function demoApiError(error: unknown, fallback: string): string {
  const data = (error as { response?: { data?: unknown } })?.response?.data;
  const inner = unwrap<{ message?: unknown }>(data);
  const message = inner?.message;
  if (Array.isArray(message)) return message.join('; ');
  return typeof message === 'string' && message ? message : fallback;
}

export const demoAccountsService = {
  async list(): Promise<DemoAccount[]> {
    const res = await apiClient.get(BASE);
    return unwrap<DemoAccount[]>(res.data) ?? [];
  },

  async create(input: CreateDemoAccountInput): Promise<{ account: DemoAccount; invite: DemoInvite }> {
    const res = await apiClient.post(BASE, input);
    return unwrap(res.data);
  },

  /** A new one-time link; any unused one stops working. */
  async newInvite(userId: string): Promise<{ account: DemoAccount; invite: DemoInvite }> {
    const res = await apiClient.post(`${BASE}/${userId}/invite`);
    return unwrap(res.data);
  },

  async setExpiry(userId: string, expiresAt: string | null): Promise<DemoAccount> {
    const res = await apiClient.patch(`${BASE}/${userId}`, { expiresAt });
    return unwrap(res.data);
  },

  /** Fill the garage with demo cars (gateway → user-service check → car-service). */
  async fillGarage(userId: string, reset = false): Promise<DemoGarageResult> {
    const res = await apiClient.post(`${BASE}/${userId}/garage`, { reset });
    return unwrap(res.data);
  },

  /** Revoke: deactivates the account and ends its sessions at once. */
  revoke(userId: string) {
    return authService.deactivateUser(userId);
  },
};
