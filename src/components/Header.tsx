import {
  Header as MantineHeader,
  Group,
  Skeleton,
  Burger,
  MediaQuery,
  Image,
  useMantineTheme,
} from '@mantine/core';
import { useAuth } from '../contexts/AuthContext';
import { useUIStore } from '../store/uiStore';
import DashboardRightMenu from '../components/DashboardRightMenu';

export const Header = () => {
  const { userInfo, logout } = useAuth();
  const sidebarOpen = useUIStore((state) => state.sidebarOpen);
  const toggleSidebar = useUIStore((state) => state.toggleSidebar);
  const isLoading = !userInfo;
  const theme = useMantineTheme();
  // Motorhaven emblem (AUT-110): green letters + gold-ink on light, cream + gold on dark. Min ~200 px wide.
  const emblem = theme.colorScheme === 'dark' ? '/brand/emblem-on-dark.svg' : '/brand/emblem-on-light.svg';

  return (
    <MantineHeader height={76} p="xs">
      <Group position="apart" align="center" h="100%">
        <Group>
            <Image src={emblem} alt="Motorhaven" width={200} height={64} fit="contain" />
            <MediaQuery largerThan="sm" styles={{ display: 'none' }}>
                <Burger
                  opened={sidebarOpen}
                  onClick={toggleSidebar}
                  size="sm"
                  mr="xl"
                />
            </MediaQuery>
        </Group>

        <Group spacing="md">

          {isLoading ? (
            <>
              <Skeleton height={28} width={100} radius="xl" />
              <Skeleton height={36} circle />
            </>
          ) : (
            <DashboardRightMenu name={userInfo.firstName} logout={logout} />
          )}
        </Group>
      </Group>
    </MantineHeader>
  );
};