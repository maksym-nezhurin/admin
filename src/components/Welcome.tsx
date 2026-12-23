import { Text, Title, Stack } from '@mantine/core';

import { useAuth } from '../contexts/AuthContext';
import { useTypedTranslation } from '../i18n';

const greetingKeyByRoleName: Record<string, string> = {
    SUPER_ADMIN: 'common.to_superadmin',
    ADMIN: 'common.to_admin',
    SCRAPPER: 'common.to_scrapper',
    MANAGER: 'common.to_manager',
    USER: 'common.to_user',
};

export const Welcome = () => {
    const { userInfo, roleLevel } = useAuth();  
    const { t } = useTypedTranslation();
    // Display only: the greeting names the highest role; access comes from usePermissions().
    const key = roleLevel ? greetingKeyByRoleName[roleLevel.name] ?? 'common.to_guest' : 'common.to_guest';

    return userInfo && roleLevel ? (
        <Stack>
            <Title order={2} mb={16}>{t('common.welcome')} <b>{userInfo?.firstName} {userInfo?.lastName && userInfo.lastName}</b> {t(key as any)}</Title>
            <Text mb={16}>{t('common.nav_hint')}</Text>
        </Stack>
    ) : null;
}