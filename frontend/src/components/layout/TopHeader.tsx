"use client";

import {
  Burger,
  Group,
  Menu,
  Avatar,
  Text,
  UnstyledButton,
  Badge,
  ActionIcon,
  Tooltip,
  useMantineColorScheme,
  useComputedColorScheme,
} from "@mantine/core";
import { IconLogout, IconUser, IconSun, IconMoon } from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";

export function TopHeader({
  opened,
  toggle,
}: {
  opened: boolean;
  toggle: () => void;
}) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { setColorScheme } = useMantineColorScheme();
  const computedScheme = useComputedColorScheme("light", {
    getInitialValueInEffect: true,
  });

  function toggleScheme() {
    setColorScheme(computedScheme === "dark" ? "light" : "dark");
  }

  async function handleLogout() {
    await logout();
    router.push("/login");
  }

  const initials = user
    ? `${user.employee?.first_name?.[0] ?? ""}${user.employee?.last_name?.[0] ?? ""}`.toUpperCase()
    : "?";

  return (
    <Group h="100%" px="md" justify="space-between">
      <Burger opened={opened} onClick={toggle} hiddenFrom="sm" size="sm" />

      <Group>
        <Text fw={600} c="brand" visibleFrom="sm">
          {user?.tenant?.name}
        </Text>
        {user?.tenant?.plan === "trial" && (
          <Badge color="orange" variant="light" size="sm">
            Trial
          </Badge>
        )}
      </Group>

      <Group gap="sm">
        <Tooltip
          label={computedScheme === "dark" ? "Light mode" : "Dark mode"}
        >
          <ActionIcon
            variant="subtle"
            color="gray"
            size="lg"
            onClick={toggleScheme}
            aria-label="Toggle color scheme"
          >
            {computedScheme === "dark" ? (
              <IconSun size={18} />
            ) : (
              <IconMoon size={18} />
            )}
          </ActionIcon>
        </Tooltip>

        <Menu shadow="md" width={200}>
        <Menu.Target>
          <UnstyledButton>
            <Group gap="xs">
              <Avatar radius="xl" size="sm" color="brand">
                {initials}
              </Avatar>
              <Text size="sm" visibleFrom="sm">
                {user?.employee?.first_name ?? user?.email}
              </Text>
            </Group>
          </UnstyledButton>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>{user?.email}</Menu.Label>
          <Menu.Item
            component={Link}
            href="/profile"
            leftSection={<IconUser size={14} />}
          >
            Profile
          </Menu.Item>
          <Menu.Divider />
          <Menu.Item
            color="red"
            leftSection={<IconLogout size={14} />}
            onClick={handleLogout}
          >
            Logout
          </Menu.Item>
        </Menu.Dropdown>
        </Menu>
      </Group>
    </Group>
  );
}
