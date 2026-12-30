import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NavLink, Group, Text, Badge, Tooltip, useMantineTheme } from '@mantine/core';
import { useTypedTranslation, type TranslationKey } from '../i18n';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import { PAGE_ACCESS, type PageAccess } from '../permissions/permissions';
import { 
  IconChevronRight, 
  IconHome,
  IconFileText,
  IconTools,
  IconShield,
  IconServer,
  IconActivity,
  IconUser,
  IconSettings,
  IconBell,
  IconUsers,
  IconUserCheck,
  IconClipboard,
  IconChartBar,
  IconHistory
} from '@tabler/icons-react';

import { useMediaQuery } from '@mantine/hooks';

/**
 * 🎯 Просунута навігація з розкривними розділами
 */

// Типи для пунктів меню
interface MenuItem {
  label: TranslationKey;
  path?: string;
  icon?: React.ReactNode;
  access?: PageAccess;
  badge?: string;
  description?: TranslationKey;
  /** Shown when the label key isn't in the i18n package yet. */
  fallback?: string;
  isNew?: boolean;
  isPopular?: boolean;
  disabled?: boolean;
}

// Типи для розділів меню
interface MenuSection {
  label: TranslationKey;
  icon?: React.ReactNode;
  badge?: string;
  defaultOpen?: boolean;
  description?: TranslationKey;
  items: MenuItem[];
  color?: string;
}

// Конфігурація меню з просунутими можливостями
const MENU_SECTIONS: MenuSection[] = [
  {
    label: 'menu.sections.main.label',
    icon: <IconHome size={16} />,
    defaultOpen: true,
    description: 'menu.sections.main.description',
    items: [
      { 
        label: 'menu.sections.main.items.dashboard.label', 
        path: '', 
        access: PAGE_ACCESS.dashboard,
        description: 'menu.sections.main.items.dashboard.tooltip',
        icon: <IconActivity size={14} />
      },
      { 
        label: 'menu.sections.main.items.profile.label', 
        path: 'profile', 
        access: PAGE_ACCESS.profile,
        description: 'menu.sections.main.items.profile.tooltip',
        icon: <IconUser size={14} />
      },
      { 
        label: 'menu.sections.main.items.settings.label', 
        path: 'settings', 
        access: PAGE_ACCESS.settings,
        description: 'menu.sections.main.items.settings.tooltip',
        icon: <IconSettings size={14} />
      },
    ]
  },
  {
    label: 'menu.sections.content.label',
    icon: <IconFileText size={16} />,
    description: 'menu.sections.content.description',
    color: '#51cf66',
    items: [
      { 
        label: 'menu.sections.content.items.announcements.label', 
        path: 'announcements', 
        access: PAGE_ACCESS.announcements,
        description: 'menu.sections.content.items.announcements.tooltip',
        icon: <IconBell size={14} />,
        disabled: true,
        isNew: true
      },
    ]
  },
  {
    label: 'menu.sections.tools.label',
    icon: <IconTools size={16} />,
    badge: 'PRO',
    description: 'menu.sections.tools.description',
    items: [
      { 
        label: 'menu.sections.tools.items.scrapper.label', 
        path: 'scrapper', 
        access: PAGE_ACCESS.scrapper,
        description: 'menu.sections.tools.items.scrapper.tooltip',
        isPopular: true
      },
    ]
  },
  {
    label: 'menu.sections.admin.label',
    icon: <IconShield size={16} />,
    badge: 'ADMIN',
    description: 'menu.sections.admin.description',
    items: [
      { 
        label: 'menu.sections.admin.items.users.label', 
        path: 'users', 
        access: PAGE_ACCESS.users,
        description: 'menu.sections.admin.items.users.tooltip',
        icon: <IconUsers size={14} />,
        isPopular: true
      },
 {
        // Not in the i18n package yet: `fallback` shows meanwhile (AUT-92).
        label: 'menu.sections.admin.items.demo_accounts.label' as TranslationKey,
        fallback: 'Demo accounts',
        path: 'demo-accounts',
        access: PAGE_ACCESS.demoAccounts,
        icon: <IconUserCheck size={14} />,
        isNew: true,
      },
      { 
        label: 'menu.sections.admin.items.admin.label', 
        path: 'admin',
        access: PAGE_ACCESS.admin,
        description: 'menu.sections.admin.items.admin.tooltip',
        icon: <IconClipboard size={14} />,
        isNew: true
      },
      { 
        label: 'menu.sections.admin.items.audit.label', 
        path: 'audit', 
        access: PAGE_ACCESS.audit,
        description: 'menu.sections.admin.items.audit.tooltip',
        icon: <IconChartBar size={14} />
      },
      { 
        label: 'menu.sections.admin.items.history_moderation.label', 
        path: 'service-history-moderation', 
        access: PAGE_ACCESS.serviceHistoryModeration,
        description: 'menu.sections.admin.items.history_moderation.tooltip',
        icon: <IconHistory size={14} />,
        isNew: true
      },
    ]
  },
  {
    label: 'menu.sections.system.label',
    icon: <IconServer size={16} />,
    badge: 'SUPER',
    description: 'menu.sections.system.description',
    color: '#ff922b',
    items: [
      { 
        label: 'menu.sections.system.items.system_settings.label', 
        path: 'system', 
        access: PAGE_ACCESS.system,
        description: 'menu.sections.system.items.system_settings.tooltip'
      },
      { 
        label: 'menu.sections.system.items.logs.label', 
        path: 'system/logs', 
        access: PAGE_ACCESS.system,
        disabled: true,
        description: 'menu.sections.system.items.logs.tooltip'
      },
      { 
        label: 'menu.sections.system.items.monitoring.label', 
        path: 'system/monitoring', 
        access: PAGE_ACCESS.system,
        disabled: true,
        description: 'menu.sections.system.items.monitoring.tooltip',
        isNew: true
      },
    ]
  }
];

/**
 * Компонент для окремого пункту меню з просунутими можливостями
 */
const AdvancedMenuItemComponent: React.FC<{
  item: MenuItem;
  isActive: boolean;
  isMobile: boolean;
}> = ({ item, isActive, isMobile }) => {
  const { t } = useTypedTranslation();
  const theme = useMantineTheme();
  
  const isDark = theme.colorScheme === 'dark';
  // Round 20: active = gold label (dark) / green label with gold-ink icon (light), gold bar + wash.
  const activeColor = isDark ? theme.colors.gold[3] : theme.colors.brand[9];
  const activeIconColor = isDark ? theme.colors.gold[3] : theme.colors.gold[8];
  const textColor = isDark ? '#B9D9C8' : '#3D4540';
  const iconColor = isDark ? '#8FAE9E' : '#5A635D';
  
  return (
    <Tooltip 
      label={item.description ? t(item.description) : ''}
      position={isMobile ? 'bottom' : 'right'}
      withArrow 
      disabled={!item.description}
    >
      <NavLink
        label={
          <Group position="apart" align="center">
            <Group align="center" spacing={8}>
              {item.icon && <span style={{ color: isActive ? activeIconColor : iconColor, display: 'flex', alignItems: 'center' }}>{item.icon}</span>}
              <Text 
                size="sm" 
                fw={isActive ? 700 : 500}
                c={isActive ? activeColor : textColor}
                style={{ lineHeight: '1.4' }}
              >
                {t(item.label, item.fallback ? { defaultValue: item.fallback } : undefined)}
              </Text>
              {item.isNew && (
                <Badge size="xs" color="green" variant="light">
                  NEW
                </Badge>
              )}
              {item.isPopular && (
                <Badge size="xs" color="orange" variant="light">
                  HOT
                </Badge>
              )}
            </Group>
            {item.badge && (
              <Badge size="xs" color="brand" variant="light">
                {item.badge}
              </Badge>
            )}
          </Group>
        }
        component={Link}
        to={item.path === '' ? '/dashboard' : item.path!}
        active={isActive}
        pl={20}
        disabled={item.disabled}
        style={{
          borderLeft: isActive ? `3px solid ${theme.colors.gold[5]}` : '3px solid transparent',
          borderRadius: isActive ? '0 10px 10px 0' : 10,
          backgroundColor: 'transparent',
          backgroundImage: isActive
            ? `linear-gradient(90deg, rgba(216,178,76,${isDark ? 0.16 : 0.18}), rgba(216,178,76,0) 85%)`
            : 'none',
          boxShadow: isActive ? '-4px 0 12px -4px rgba(216,178,76,.6)' : 'none',
          transition: 'all 0.2s ease',
        }}
      />
    </Tooltip>
  );
};

/**
 * Просунутий компонент для розділу меню
 */
const AdvancedMenuSectionComponent: React.FC<{
  section: MenuSection;
  isActive: (path: string) => boolean;
}> = ({ section, isActive }) => {
  const permissions = usePermissions();
  const { t } = useTypedTranslation();
  const theme = useMantineTheme();
  const [opened, setOpened] = useState(section.defaultOpen || false);
  const [isHovered, setIsHovered] = useState(false);

  // Theme-aware colors
  const isDark = theme.colorScheme === 'dark';
  const borderColor = isDark ? theme.colors.dark[4] : '#ECEDE8';
  const hoverBg = isDark ? theme.colors.dark[6] : '#FAF8F2';
  const activeBg = isDark ? theme.colors.dark[7] : '#F4F2EC';
  const textColor = isDark ? theme.colors.gray[0] : '#3D4540';
  const mutedColor = isDark ? theme.colors.gray[4] : '#5A635D';
  const iconColor = isDark ? mutedColor : '#5A635D';

  // Перевірити, чи є активні підпункти в цьому розділі
  const hasActiveItem = section.items.some(item => 
    item.path && isActive(item.path)
  );

  // Автоматично розкривати, якщо є активні пункти
  useEffect(() => {
    if (hasActiveItem && !opened) {
      setOpened(true);
    }
  }, [hasActiveItem, opened]);

  // Only the items the admin's permissions allow (PAGE_ACCESS); a section with none is hidden.
  const availableItems = section.items.filter(
    (item) => !item.access || permissions.allows(item.access),
  );

  // Hooks must be called before any conditional returns
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (permissions.loading || availableItems.length === 0) return null;

  return (
    <div style={{ marginBottom: 4 }}>
      {/* Заголовок розділу з просунутим дизайном */}
      <div
        onClick={() => setOpened(!opened)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          padding: '12px 16px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: `1px solid ${borderColor}`,
          backgroundColor: hasActiveItem ? activeBg : (isHovered ? hoverBg : 'transparent'),
          transition: 'all 0.2s ease',
          borderLeft: hasActiveItem ? `3px solid ${section.color || (isDark ? theme.colors.gold[5] : theme.colors.brand[6])}` : '3px solid transparent',
        }}
      >
        <Group align="center">
          <span style={{ color: section.color || iconColor, display: 'flex', alignItems: 'center' }}>{section.icon}</span>
          <div>
            <Group align="center" spacing={8}>
              <Text 
                fw={hasActiveItem ? 600 : 500} 
                size="sm"
                c={hasActiveItem ? (section.color || (isDark ? theme.colors.gold[5] : theme.colors.brand[6])) : textColor}
                style={{ lineHeight: '1.4' }}
              >
                {t(section.label)}
              </Text>
              {section.badge && (
                <Badge size="xs" color={section.color || (isDark ? 'blue' : 'blue')} variant="light">
                  {section.badge}
                </Badge>
              )}
            </Group>
            {section.description && (
              <Text size="xs" c={mutedColor} mt={2}>
                { isMobile ? null : t(section.description)}
              </Text>
            )}
          </div>
        </Group>
        
        <Group>
          {/* Іконка розкриття справа */}
          <div style={{ 
            transition: 'transform 0.2s ease',
            transform: opened ? 'rotate(90deg)' : 'rotate(0deg)'
          }}>
            <IconChevronRight size={16} color={iconColor} />
          </div>
        </Group>
      </div>

      {/* Підпункти з анімацією */}
      <div 
        style={{
          maxHeight: opened ? '500px' : '0',
          overflow: 'hidden',
          transition: 'max-height 0.3s ease',
          backgroundColor: isDark ? theme.colors.dark[8] : '#FAF8F2',
        }}
      >
        {availableItems.map((item) => (
          <AdvancedMenuItemComponent
            isMobile={isMobile}
            key={item.path}
            item={item}
            isActive={item.path ? isActive(item.path) : false}
          />
        ))}
      </div>
    </div>
  );
};

/**
 * Головний компонент просунутої навігації
 */
export const AdvancedCollapsibleNav: React.FC = () => {
  const location = useLocation();
  const { t } = useTypedTranslation();
  const { roleLevel } = useAuth();
  const { markets } = usePermissions();
  const theme = useMantineTheme();

  const isActive = (path: string) => {
    // Special case for Dashboard (empty path) - should match /dashboard exactly
    if (path === '') {
      return location.pathname === '/dashboard' || location.pathname === '/dashboard/';
    }
    
    return location.pathname === path || 
           location.pathname === `/${path}` ||
           location.pathname.startsWith(`/dashboard/${path}`);
  };

  // Theme-aware colors
  const isDark = theme.colorScheme === 'dark';
  const borderColor = isDark ? theme.colors.dark[4] : '#ECEDE8';
  const textColor = isDark ? theme.colors.gray[0] : '#3D4540';
  const mutedColor = isDark ? theme.colors.gray[4] : '#5A635D';

  return (
    <div style={{ height: '100vh', overflowY: 'auto', padding: '16px' }}>
      {/* Інформація про поточного користувача з просунутим дизайном */}
      {roleLevel && (
        <div 
          style={{ 
            padding: '16px',
            marginBottom: '8px',
            backgroundColor: isDark ? theme.colors.dark[8] : '#F4F2EC',
            borderRadius: '8px',
            border: `1px solid ${borderColor}`
          }}
        >
          <Group position="apart" align="center">
            <div>
              <Text size="sm" fw={600} c={textColor}>
                {t('menu.current_role')}
              </Text>
              <Text size="lg" fw={700} c={isDark ? theme.colors.gold[5] : theme.colors.brand[6]}>
                {roleLevel.name}
              </Text>
              <Text size="xs" c={mutedColor}>
                {t('menu.markets', { defaultValue: 'Markets' })}:{' '}
                {markets === 'all'
                  ? t('menu.all_markets', { defaultValue: 'all' })
                  : markets.length > 0
                    ? markets.join(', ')
                    : '—'}
              </Text>
            </div>
          </Group>
        </div>
      )}

      {/* Розділи меню з просунутими можливостями */}
      <div>
        {MENU_SECTIONS.map((section) => (
          <AdvancedMenuSectionComponent
            key={section.label}
            section={section}
            isActive={isActive}
          />
        ))}
      </div>
    </div>
  );
};
