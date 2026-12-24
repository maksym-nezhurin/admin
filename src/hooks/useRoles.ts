import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/auth';

interface RoleOption {
  value: string;
  label: string;
  level: number;
  description?: string;
}

/**
 * Role management for the Users page: listing roles and granting or removing them.
 * What the signed-in admin may do comes from usePermissions(), never from roles here.
 */
export const useRoles = () => {
  const { roles } = useAuth();

  // Отримати опції для селекту ролей
  const getRoleOptions = (): RoleOption[] => {
    return (roles || []).map((role: any) => ({
      // Використовуємо ім'я ролі як value, щоб відправляти його на бекенд
      value: role.name,
      label: role.name,
      level: role.level || 0,
      description: role.description,
    }));
  };

  // Отримати доступні ролі для призначення
  const getAvailableRoles = async () => {
    try {
      const allRoles = await authService.getAllRoles();
      return allRoles.map((role: any) => ({
        // value = name, оскільки бекенд очікує масив ролей за ім'ям
        value: role.name,
        label: role.name,
        level: role.level || 0,
        description: role.description,
      }));
    } catch (error) {
      console.error('Failed to fetch roles:', error);
      return [];
    }
  };

  /**
   * Set a user's roles (role names). Throws on failure, so the page can show why, for
   * example a 403 when the admin may not change this user's roles.
   */
  const assignRole = async (userId: string, roleNames: string[]) => {
    await authService.setUserRoles(userId, roleNames);
  };

  /** Remove one role by name: the user keeps the rest. Throws on failure. */
  const removeRole = async (
    userId: string,
    currentRoles: readonly string[],
    roleName: string,
  ) => {
    await authService.setUserRoles(
      userId,
      currentRoles.filter((name) => name !== roleName),
    );
  };

  return {
    // Дані
    roles: roles || [],
    
    // UI опції
    getRoleOptions,
    getAvailableRoles,
    
    // Управління ролями
    assignRole,
    removeRole,
  };
};
