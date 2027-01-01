import { useEffect, useState } from 'react';
import { Text, Title, Stack, Group, Button, MultiSelect, ActionIcon, Modal, Alert, Badge, Paper, Chip } from '@mantine/core';
import { useTypedTranslation, type TranslationKey } from '../i18n';
import { useRoles } from '../hooks/useRoles';
import { authService } from '../services/auth';
import type { AdminUserRow } from '../types/b2bAdmin';
import { IconTrash, IconUserOff, IconSettings } from '@tabler/icons-react';
import { Can } from '../components/Can';
import { usePermissions } from '../hooks/usePermissions';
import {
    MARKETS,
    grantableMarkets,
    initialRoleMarkets,
    isStaffRole,
    rolesMissingMarkets,
} from '../permissions/roleMarkets';

/** The server's reason (e.g. "Outside your countries … SK"), when it sent one. */
function serverMessage(error: unknown): string | null {
    const message = (error as { response?: { data?: { message?: unknown } } })?.response?.data?.message;
    if (Array.isArray(message)) return message.join('; ');
    return typeof message === 'string' ? message : null;
}

const UsersPage = () => {
    const { t } = useTypedTranslation();
    const [availableRoles, setAvailableRoles] = useState<any[]>([]);
    const { getAvailableRoles, assignRole, removeRole } = useRoles();
    const { can, countriesFor } = usePermissions();
    const grantable = grantableMarkets(countriesFor('admin.user.role.assign'));
    const [users, setUsers] = useState<AdminUserRow[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedUser, setSelectedUser] = useState<AdminUserRow | null>(null);
    const [roleModalOpen, setRoleModalOpen] = useState(false);
    const [selectedRoles, setSelectedRoles] = useState<string[]>([]);
    const [roleMarkets, setRoleMarkets] = useState<Record<string, string[]>>({});
    const missingMarkets = rolesMissingMarkets(roleMarkets);

    const onHandleGetAllUsers = async () => {
        try {
            setLoading(true);
            setError(null);
            const allUsers = await authService.getAllUsers();
            setUsers(allUsers);
        } catch (error) {
            console.error('Failed to fetch all users:', error);
            setError(t('users.load_error' as TranslationKey));
        } finally {
            setLoading(false);
        }
    };

    const loadAvailableRoles = async () => {
        try {
            setError(null);
            const roles = await getAvailableRoles();
            setAvailableRoles(roles);
        } catch (error) {
            console.error('Failed to load available roles:', error);
            setError(t('users.roles_load_error' as TranslationKey));
        }
    };

    const handleAssignRoles = async () => {
        if (!selectedUser || selectedRoles.length === 0) return;

        try {
            setError(null);
            if (missingMarkets.length > 0) return;
            // Role names, plus the markets of each staff role
            await assignRole(selectedUser.id, selectedRoles, roleMarkets);
        } catch (error) {
            console.error('Failed to assign roles:', error);
            const reason = serverMessage(error);
            setError(`${t('users.assign_error' as TranslationKey)}${reason ? `: ${reason}` : ''}`);
        } finally {
            await onHandleGetAllUsers(); // Refresh users list
            setRoleModalOpen(false);
            setSelectedRoles([]);
            setRoleMarkets({});
        }
    };

    const handleRemoveRole = async (user: AdminUserRow, roleName: string) => {
        try {
            setError(null);
            await removeRole(user.id, user.roles, roleName);
            await onHandleGetAllUsers(); // Refresh users list
        } catch (error) {
            console.error('Failed to remove role:', error);
            const reason = serverMessage(error);
            setError(`${t('users.remove_role_error' as TranslationKey)}${reason ? `: ${reason}` : ''}`);
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (!confirm(t('users.confirm_delete'))) return;

        try {
            setError(null);
            await authService.deactivateUser(userId); // soft delete; sessions revoked
            await onHandleGetAllUsers(); // Refresh users list
        } catch (error) {
            console.error('Failed to delete user:', error);
            setError(t('users.delete_error' as TranslationKey));
        }
    };

    const openRoleModal = (user: AdminUserRow) => {
        setSelectedUser(user);
        // Використовуємо імена ролей як value для Select
        setSelectedRoles(user.roles ?? []);
        setRoleMarkets(
            initialRoleMarkets({
                selectedRoles: user.roles ?? [],
                current: user.roleMarkets ?? {},
                previous: {},
                userCountry: user.countryCode,
                grantable,
            }),
        );
        setRoleModalOpen(true);
    };

    const changeSelectedRoles = (values: string[]) => {
        setSelectedRoles(values);
        setRoleMarkets((previous) =>
            initialRoleMarkets({
                selectedRoles: values,
                current: selectedUser?.roleMarkets ?? {},
                previous,
                userCountry: selectedUser?.countryCode ?? null,
                grantable,
            }),
        );
    };

    useEffect(() => {
        onHandleGetAllUsers();
        loadAvailableRoles();
    }, []);

    return (
        <Stack>
            <Title order={2}>{t('users.title' as TranslationKey)}</Title>

            {loading && (
                <Alert color="blue" variant="light">
                    {t('users.loading')}
                </Alert>
            )}
            {error && (
                <Alert color="red" variant="light">
                    {error}
                </Alert>
            )}

            <Can permission="admin.user.read" fallback={<Alert color="red">{t('common.error')}</Alert>}>
                {!loading && !error && users.length === 0 && (
                    <Alert color="gray" variant="light">
                        {t('users.empty' as TranslationKey)}
                    </Alert>
                )}

                <Stack>
                    {users.map((user) => (
                        <Paper key={user.id} withBorder shadow="xs" radius="md" p="md">
                            <Group position="apart" align="flex-start">
                                <Stack spacing={4}>
                                    <Text fw={600}>{user.username}</Text>
                                    <Text size="sm" c="dimmed">{user.email}</Text>
                                    <Group mt={6} spacing={6}>
                                        {user.roles?.map((roleName: string) => (
                                            <Badge
                                                key={roleName}
                                                variant="light"
                                                size="sm"
                                                rightSection={
                                                    user.canActOn && can('admin.user.role.assign', user.countryCode) && <ActionIcon
                                                        variant="subtle"
                                                        size="xs"
                                                        color="red"
                                                        onClick={() => handleRemoveRole(user, roleName)}
                                                    >
                                                        <IconUserOff size={10} />
                                                    </ActionIcon>
                                                }
                                            >
                                                {user.roleMarkets?.[roleName]?.length
                                                    ? `${roleName} · ${user.roleMarkets[roleName].join(', ')}`
                                                    : roleName}
                                            </Badge>
                                        ))}
                                    </Group>
                                </Stack>

                                {/* Кнопки дій: only on users you outrank (canActOn) */}
                                {user.canActOn && <Group>
                                    <Can permission="admin.user.role.assign" countryCode={user.countryCode}>
                                        <ActionIcon
                                            variant="light"
                                            color="brand"
                                            onClick={() => openRoleModal(user)}
                                            title={t('users.manage_roles')}
                                        >
                                            <IconSettings size={16} />
                                        </ActionIcon>
                                    </Can>

                                    <Can permission="admin.user.suspend" countryCode={user.countryCode}>
                                        <ActionIcon
                                            variant="light"
                                            color="red"
                                            onClick={() => handleDeleteUser(user.id)}
                                            title={t('users.delete_user')}
                                        >
                                            <IconTrash size={16} />
                                        </ActionIcon>
                                    </Can>
                                </Group>}
                            </Group>
                        </Paper>
                    ))}
                </Stack>
            </Can>

            {/* Модальне вікно управління ролями */}
            <Modal
                opened={roleModalOpen}
                onClose={() => setRoleModalOpen(false)}
                title={`${t('users.manage_roles')} - ${selectedUser?.username}`}
                centered
                zIndex={3001}
                size="xl"
            >
                <Stack style={{ minHeight: '300px' }}>
                    <MultiSelect 
                        label={t('users.select_roles')}
                        placeholder={t('users.choose_roles')}
                        data={availableRoles.map((role: any) => ({ 
                            value: role.value, 
                            label: role.label 
                        }))}
                        value={selectedRoles}
                        onChange={changeSelectedRoles}
                        searchable
                    />

                    {selectedRoles.filter(isStaffRole).map((role) => (
                        <Group key={role} spacing="sm">
                            <Text size="sm" fw={600} w={110}>{role}</Text>
                            <Text size="sm" c="dimmed">
                                {t('users.markets' as TranslationKey, { defaultValue: 'Markets' })}:
                            </Text>
                            <Chip.Group
                                multiple
                                value={roleMarkets[role] ?? []}
                                onChange={(codes: string[]) =>
                                    setRoleMarkets((prev) => ({ ...prev, [role]: [...codes].sort() }))
                                }
                            >
                                <Group spacing={6}>
                                    {MARKETS.map((market) => (
                                        <Chip
                                            key={market}
                                            value={market}
                                            size="xs"
                                            disabled={!grantable.includes(market)}
                                        >
                                            {market}
                                        </Chip>
                                    ))}
                                </Group>
                            </Chip.Group>
                        </Group>
                    ))}

                    {missingMarkets.length > 0 && (
                        <Text size="sm" c="red">
                            {t('users.choose_markets' as TranslationKey, {
                                defaultValue: 'Choose at least one market for {{roles}}',
                                roles: missingMarkets.join(', '),
                            })}
                        </Text>
                    )}
                    
                    <Group position="right">
                        <Button variant="light" onClick={() => setRoleModalOpen(false)}>
                            {t('common.cancel')}
                        </Button>
                        <Button onClick={handleAssignRoles} disabled={missingMarkets.length > 0}>
                            {t('users.assign_roles')}
                        </Button>
                    </Group>
                </Stack>
            </Modal>
        </Stack>
    );
};

export default UsersPage;