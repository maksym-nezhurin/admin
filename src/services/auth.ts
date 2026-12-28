import apiClient from '../api/apiClient';
import type { IRoleLevel, ISession, IUser } from '../types/auth';
import type { AuthResponse, LoginCredentials, RegisterResponse, IRegisterForm } from '../types/auth'; 
import { ROUTES } from './constant';
import type { AdminUserRow } from '../types/b2bAdmin';

/** Admin API (user-service /admin/*, behind the gateway's staff gate). */
const ADMIN = 'v1/admin';
import { summaryFrom, type PermissionSummary } from '../permissions/permissions';

/**
 * Отримати API токен
 * @param credentials - Об'єкт з username та password
 * @returns {Promise<AuthResponse>}
 */

/**
 * user-service used to send the user's passwordHash in the login response, and this app
 * stored that response in localStorage (AUT-151). Never keep it: strip it when saving,
 * and when reading a copy saved before the fix.
 */
function withoutPasswordHash<T>(response: T): T {
  const user = (response as { user?: Record<string, unknown> } | null)?.user;
  if (!user || !('passwordHash' in user)) return response;
  const { passwordHash: _dropped, ...safeUser } = user;
  void _dropped;
  return { ...response, user: safeUser } as T;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const tokenResponse = await apiClient.post<Omit<AuthResponse, 'user'>>(`/${ROUTES.AUTH}/login`, credentials);
      
      if (tokenResponse.data.access_token) {
        const fullResponse: AuthResponse = withoutPasswordHash({
          ...tokenResponse.data,
        } as AuthResponse);

        localStorage.setItem('user', JSON.stringify(fullResponse));
        localStorage.setItem('tokenTimestamp', Date.now().toString());

        return fullResponse;
      }
      
      throw new Error('No access token received');
    } catch (error) {
      console.error('❌ [authService] Error in login:', error);
      throw error;
    }
  },

  async register(credentials: IRegisterForm): Promise<RegisterResponse> {
    const res = await apiClient.post('v1/auth/register', credentials);
    
    return {
      ...res.data,
    }
  },

  async verifyToken(token: string): Promise<{ valid: boolean; user: IUser | null }> {
    try {
      const res = await apiClient.get('v1/auth/me', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      return { valid: true, user: res.data.user as IUser };
    } catch (error) {
      console.error('Token verification failed:', error);
      return {
        valid: false,
        user: null,
      };
    }
  },

  async getUserSessions(userId: string): Promise<any> {
    try {
      const res = await apiClient.get<{ sessions: ISession[] }>(`${ROUTES.AUTH}/sessions/${userId}`);
      return res.data;
    } catch (error) {
      console.error('Failed to fetch user sessions:', error);
      throw error;
    }
  },

  logout() {
    console.log('Logging out and clear!');
    
    localStorage.removeItem('user');
    localStorage.removeItem('tokenTimestamp');
  },

  getCurrentUser(): AuthResponse | null {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    const stored = JSON.parse(userStr) as AuthResponse;
    const safe = withoutPasswordHash(stored);
    if (safe !== stored) localStorage.setItem('user', JSON.stringify(safe));
    return safe;
  },

  /**
   * Оновлення токена (тільки API-запит, без роботи з localStorage)
   */
  async refreshTokenApi(refresh_token: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(`${ROUTES.AUTH}/refresh`, { refresh_token });
    if (response.data.access_token) {
      return response.data;
    }
    throw new Error('Failed to refresh token');
  },

  /**
   * Users in the admin's countries (GET /v1/admin/users). Each row's `roles` is a list
   * of role names.
   */
  async getAllUsers(): Promise<AdminUserRow[]> {
    const response = await apiClient.get(`${ADMIN}/users`);
    return response.data;
  },

  /** Replace a user's roles with `roles` (role names). Also used to remove one role. */
  async setUserRoles(
    userId: string,
    roles: string[],
    markets?: Record<string, string[]>,
  ): Promise<unknown> {
    const response = await apiClient.post(`${ADMIN}/users/${userId}/roles`, {
      roles,
      ...(markets ? { markets } : {}),
    });
    return response.data;
  },

  /** Deactivate a user (soft delete); their sessions are revoked too. */
  async deactivateUser(userId: string): Promise<unknown> {
    const response = await apiClient.delete(`${ADMIN}/users/${userId}`);
    return response.data;
  },

  /** All roles, highest first, for the role picker. */
  async getAllRoles(): Promise<IRoleLevel[]> {
    const response = await apiClient.get(`${ADMIN}/roles`);
    return response.data;
  },

  /** The signed-in user's permission codes and their markets (ADR-002). */
  async getMyPermissions(): Promise<PermissionSummary> {
    const response = await apiClient.get(`${ROUTES.AUTH}/me/permissions`);
    return summaryFrom(response.data);
  },

  /**
   * Update current user profile
   */
  async updateUserProfile(payload: {
    firstName?: string;
    lastName?: string;
    countryCode?: string;
    preferredCountries?: string[];
  }): Promise<IUser> {
    const res = await apiClient.patch('v1/auth/me', payload);
    // Backend returns the updated user object
    return res.data as IUser;
  },

  /**
   * Revoke specific session
   */
  async revokeSession(userId: string, sessionId: string): Promise<any> {
    const response = await apiClient.delete(`${ROUTES.AUTH}/sessions/${userId}/${sessionId}`);
    return response.data;
  },

  /**
   * Revoke all sessions except current
   */
  async revokeAllSessions(userId: string, exceptCurrent?: string): Promise<any> {
    const params = exceptCurrent ? { exceptCurrent } : {};
    const response = await apiClient.delete(`${ROUTES.AUTH}/sessions/${userId}/all`, { params });
    return response.data;
  },

  /** End one of a user's sessions (DELETE /v1/admin/tokens/:id). */
  async deleteRefreshToken(tokenId: string): Promise<unknown> {
    const response = await apiClient.delete(`${ADMIN}/tokens/${tokenId}`);
    return response.data;
  },
};
