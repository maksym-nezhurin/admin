import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  Alert,
  Badge,
  Button,
  CopyButton,
  Group,
  Modal,
  Paper,
  Select,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { useTypedTranslation, type TranslationKey } from '../i18n';
import { usePermissions } from '../hooks/usePermissions';
import { grantableMarkets } from '../permissions/roleMarkets';
import {
  demoAccountsService,
  demoApiError,
  type DemoAccount,
  type DemoInvite,
} from '../services/demoAccounts';

const k = (key: string) => `demo_accounts.${key}` as TranslationKey;

/** YYYY-MM-DD (date input) → end of that day, local time, as ISO. */
function endOfDay(date: string): string | undefined {
  if (!date) return undefined;
  const [y, m, d] = date.split('-').map(Number);
  return new Date(y, m - 1, d, 23, 59, 59).toISOString();
}

function shortDate(iso: string | null): string {
  return iso ? new Date(iso).toLocaleDateString() : '—';
}

const INVITE_COLOR: Record<DemoAccount['invite'], string> = {
  none: 'gray',
  pending: 'yellow',
  expired: 'orange',
  accepted: 'green',
};

/**
 * Demo accounts for advisors, marketing and testers (AUT-92): create one, send its
 * one-time link (the person sets their own password), fill its garage with demo data,
 * set an end date, revoke. Read-only on production gateways; kept out of admin stats.
 * Runbook: docs/DEMO_ACCOUNTS.md in the monorepo.
 */
const DemoAccountsPage = () => {
  const { t } = useTypedTranslation();
  const { can, countriesFor } = usePermissions();
  const markets = grantableMarkets(countriesFor('admin.user.role.assign'));
  const canManage = markets.length > 0;

  const [accounts, setAccounts] = useState<DemoAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [invite, setInvite] = useState<{ username: string; link: DemoInvite } | null>(null);
  const [form, setForm] = useState({ username: '', email: '', firstName: '', lastName: '', countryCode: '', expires: '' });
  const [creating, setCreating] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setAccounts(await demoAccountsService.list());
      setError('');
    } catch (err) {
      setError(demoApiError(err, t(k('load_failed'), { defaultValue: 'Could not load demo accounts.' })));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  const run = async (id: string, action: () => Promise<string | void>) => {
    setBusyId(id);
    setError('');
    setNotice('');
    try {
      const message = await action();
      if (message) setNotice(message);
      await load();
    } catch (err) {
      setError(demoApiError(err, t(k('action_failed'), { defaultValue: 'That did not work.' })));
    } finally {
      setBusyId(null);
    }
  };

  const create = async (event: FormEvent) => {
    event.preventDefault();
    setCreating(true);
    setError('');
    setNotice('');
    try {
      const { account, invite: link } = await demoAccountsService.create({
        username: form.username.trim(),
        email: form.email.trim(),
        firstName: form.firstName.trim() || undefined,
        lastName: form.lastName.trim() || undefined,
        countryCode: form.countryCode || markets[0],
        expiresAt: endOfDay(form.expires),
      });
      setInvite({ username: account.username, link });
      setForm({ username: '', email: '', firstName: '', lastName: '', countryCode: '', expires: '' });
      await load();
    } catch (err) {
      setError(demoApiError(err, t(k('create_failed'), { defaultValue: 'Could not create the account.' })));
    } finally {
      setCreating(false);
    }
  };

  const fill = (account: DemoAccount, reset: boolean) =>
    run(account.id, async () => {
      const result = await demoAccountsService.fillGarage(account.id, reset);
      return t(k('garage_done'), {
        defaultValue: '{{username}}: {{count}} demo car(s) added.',
        username: account.username,
        count: result.created.length,
      });
    });

  return (
    <Stack>
      <div>
        <Title order={2}>{t(k('title'), { defaultValue: 'Demo accounts' })}</Title>
        <Text size="sm" c="dimmed">
          {t(k('intro'), {
            defaultValue:
              'For advisors, marketing and testers: they can look around but not change anything, and they are left out of the stats. Send the one-time link through a password manager or a private message, never in public channels.',
          })}
        </Text>
      </div>

      {error ? <Alert color="red">{error}</Alert> : null}
      {notice ? <Alert color="green">{notice}</Alert> : null}

      {canManage ? (
        <Paper withBorder p="md" radius="md">
          <form onSubmit={create}>
            <Stack spacing="sm">
              <Text fw={600}>{t(k('new_title'), { defaultValue: 'New demo account' })}</Text>
              <Group grow align="flex-start">
                <TextInput
                  label={t(k('username'), { defaultValue: 'Username' })}
                  placeholder="demo-marketing-anna"
                  required
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.currentTarget.value })}
                />
                <TextInput
                  label={t(k('email'), { defaultValue: 'Email' })}
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.currentTarget.value })}
                />
              </Group>
              <Group grow align="flex-start">
                <TextInput
                  label={t(k('first_name'), { defaultValue: 'First name' })}
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.currentTarget.value })}
                />
                <TextInput
                  label={t(k('last_name'), { defaultValue: 'Last name' })}
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.currentTarget.value })}
                />
                <Select
                  label={t(k('market'), { defaultValue: 'Market' })}
                  data={markets}
                  value={form.countryCode || markets[0]}
                  onChange={(value) => setForm({ ...form, countryCode: value ?? '' })}
                />
                <TextInput
                  label={t(k('expires'), { defaultValue: 'Ends on (optional)' })}
                  type="date"
                  value={form.expires}
                  onChange={(e) => setForm({ ...form, expires: e.currentTarget.value })}
                />
              </Group>
              <Group position="right">
                <Button type="submit" loading={creating}>
                  {t(k('create'), { defaultValue: 'Create and get the link' })}
                </Button>
              </Group>
            </Stack>
          </form>
        </Paper>
      ) : null}

      <Paper withBorder p="md" radius="md">
        {loading ? (
          <Text size="sm" c="dimmed">{t(k('loading'), { defaultValue: 'Loading…' })}</Text>
        ) : accounts.length === 0 ? (
          <Text size="sm" c="dimmed">{t(k('empty'), { defaultValue: 'No demo accounts yet.' })}</Text>
        ) : (
          <Table verticalSpacing="sm" fontSize="sm">
            <thead>
              <tr>
                <th>{t(k('account'), { defaultValue: 'Account' })}</th>
                <th>{t(k('market'), { defaultValue: 'Market' })}</th>
                <th>{t(k('invite'), { defaultValue: 'Invite' })}</th>
                <th>{t(k('ends'), { defaultValue: 'Ends' })}</th>
                <th>{t(k('last_login'), { defaultValue: 'Last sign-in' })}</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => {
                const manageable = !account.revoked && can('admin.user.role.assign', account.countryCode);
                const busy = busyId === account.id;
                return (
                  <tr key={account.id}>
                    <td>
                      <Text fw={600}>{account.username}</Text>
                      <Text size="xs" c="dimmed">{account.email}</Text>
                    </td>
                    <td>{account.countryCode ?? '—'}</td>
                    <td>
                      <Badge color={INVITE_COLOR[account.invite]} variant="light">
                        {t(k(`invite_${account.invite}`), { defaultValue: account.invite })}
                      </Badge>
                    </td>
                    <td>
                      {account.revoked ? (
                        <Badge color="red" variant="light">{t(k('revoked'), { defaultValue: 'revoked' })}</Badge>
                      ) : account.expired ? (
                        <Badge color="red" variant="light">{t(k('expired'), { defaultValue: 'expired' })}</Badge>
                      ) : (
                        shortDate(account.demoExpiresAt)
                      )}
                    </td>
                    <td>{shortDate(account.lastLoginAt)}</td>
                    <td>
                      {manageable ? (
                        <Group spacing={6} position="right" noWrap>
                          <Button
                            size="xs"
                            variant="light"
                            disabled={busy}
                            onClick={() =>
                              run(account.id, async () => {
                                const { invite: link } = await demoAccountsService.newInvite(account.id);
                                setInvite({ username: account.username, link });
                              })
                            }
                          >
                            {t(k('new_link'), { defaultValue: 'New link' })}
                          </Button>
                          <Button size="xs" variant="light" disabled={busy} onClick={() => fill(account, false)}>
                            {t(k('fill_garage'), { defaultValue: 'Fill garage' })}
                          </Button>
                          <Button size="xs" variant="subtle" disabled={busy} onClick={() => fill(account, true)}>
                            {t(k('reset_garage'), { defaultValue: 'Reset garage' })}
                          </Button>
                          {can('admin.user.suspend', account.countryCode) ? (
                            <Button
                              size="xs"
                              color="red"
                              variant="subtle"
                              disabled={busy}
                              onClick={() => {
                                if (!window.confirm(t(k('revoke_confirm'), { defaultValue: 'Revoke this demo account? Its sessions end at once.' }))) return;
                                void run(account.id, async () => {
                                  await demoAccountsService.revoke(account.id);
                                });
                              }}
                            >
                              {t(k('revoke'), { defaultValue: 'Revoke' })}
                            </Button>
                          ) : null}
                        </Group>
                      ) : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Paper>

      <Modal
        opened={invite !== null}
        onClose={() => setInvite(null)}
        title={t(k('link_title'), { defaultValue: 'One-time link' })}
        centered
        zIndex={3001}
        size="lg"
      >
        {invite ? (
          <Stack spacing="sm">
            <Text size="sm">
              {t(k('link_hint'), {
                defaultValue:
                  'Send this to {{username}} through a password manager or a private message. It works once, until {{date}}; they set their own password with it. It is shown only now.',
                username: invite.username,
                date: shortDate(invite.link.expiresAt),
              })}
            </Text>
            <TextInput value={invite.link.url} readOnly onFocus={(e) => e.currentTarget.select()} />
            <Group position="right">
              <CopyButton value={invite.link.url}>
                {({ copied, copy }) => (
                  <Button color={copied ? 'teal' : 'blue'} onClick={copy}>
                    {copied ? t(k('copied'), { defaultValue: 'Copied' }) : t(k('copy'), { defaultValue: 'Copy link' })}
                  </Button>
                )}
              </CopyButton>
            </Group>
          </Stack>
        ) : null}
      </Modal>
    </Stack>
  );
};

export default DemoAccountsPage;
