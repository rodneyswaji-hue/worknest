"use client";

import {
  Burger,
  Group,
  Menu,
  Avatar,
  Text,
  UnstyledButton,
  Badge,
} from "@mantine/core";
import { IconLogout, IconUser } from "@tabler/icons-react";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

export function TopHeader({
  opened,
  toggle,
}: {
  opened: boolean;
  toggle: () => void;
}) {
  const { user, logout } = useAuth();
  const router = useRouter();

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
          <Menu.Item leftSection={<IconUser size={14} />}>Profile</Menu.Item>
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
  );
}
