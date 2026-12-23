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

  // Призначити ролі користувачу (масив імен ролей)
  const assignRole = async (userId: string, roles: string[]) => {
    try {
      await authService.assignRolesToUser(userId, roles);
      return true;
    } catch (error) {
      console.error('Failed to assign role:', error);
      return false;
    }
  };

  // Видалити роль у користувача
  const removeRole = async (userId: string, roleId: string) => {
    try {
      await authService.removeRoleFromUser(userId, roleId);
      return true;
    } catch (error) {
      console.error('Failed to remove role:', error);
      return false;
    }
  };

  // Отримати повні права доступу користувача
  const getUserPermissions = async (userId: string, countryCode?: string) => {
    try {
      return await authService.getUserPermissions(userId, countryCode);
    } catch (error) {
      console.error('Failed to get user permissions:', error);
      return null;
    }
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
    getUserPermissions,
  };
};
