"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Box,
  NavLink,
  Stack,
  Text,
  Divider,
  ScrollArea,
} from "@mantine/core";
import {
  IconLayoutDashboard,
  IconCalendarOff,
  IconCalendar,
  IconClipboardCheck,
  IconUsers,
  IconSettings,
  IconTag,
  IconListCheck,
  IconCreditCard,
} from "@tabler/icons-react";
import { Role } from "@/types";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  roles?: Role[];
}

const NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: IconLayoutDashboard },
  { label: "My Leave", href: "/leave", icon: IconCalendarOff },
  { label: "Calendar", href: "/calendar", icon: IconCalendar },
  {
    label: "Approvals",
    href: "/approvals",
    icon: IconClipboardCheck,
    roles: ["admin", "manager"],
  },
  {
    label: "Team",
    href: "/team",
    icon: IconUsers,
    roles: ["admin"],
  },
];

const BILLING_ITEMS: NavItem[] = [
  {
    label: "Billing & Plans",
    href: "/billing",
    icon: IconCreditCard,
    roles: ["admin"],
  },
];

const SETTINGS_ITEMS: NavItem[] = [
  {
    label: "Leave Types",
    href: "/settings/leave-types",
    icon: IconTag,
    roles: ["admin"],
  },
  {
    label: "Policies",
    href: "/settings/policies",
    icon: IconListCheck,
    roles: ["admin"],
  },
  {
    label: "Approval Chains",
    href: "/settings/approval-chains",
    icon: IconSettings,
    roles: ["admin"],
  },
];

export function NavSidebar({ role }: { role: Role }) {
  const pathname = usePathname();

  function visible(item: NavItem) {
    if (!item.roles) return true;
    return item.roles.includes(role);
  }

  return (
    <Box h="100%" style={{ display: "flex", flexDirection: "column" }}>
      <Box px="md" py="lg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <div style={{ overflow: "hidden", height: 62 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/worknest logo.png"
            alt="WorkNest"
            style={{ height: 78, marginTop: -9, display: "block", objectFit: "contain", mixBlendMode: "multiply" }}
          />
        </div>
      </Box>
      <ScrollArea flex={1} px="xs">
        <Stack gap={4}>
          {NAV_ITEMS.filter(visible).map((item) => (
            <NavLink
              key={item.href}
              component={Link}
              href={item.href}
              label={item.label}
              leftSection={<item.icon size={18} />}
              active={pathname === item.href || pathname.startsWith(item.href + "/")}
            />
          ))}

          {BILLING_ITEMS.filter(visible).map((item) => (
            <NavLink
              key={item.href}
              component={Link}
              href={item.href}
              label={item.label}
              leftSection={<item.icon size={18} />}
              active={pathname.startsWith(item.href)}
            />
          ))}

          {SETTINGS_ITEMS.some(visible) && (
            <>
              <Divider my="xs" />
              <Text size="xs" c="dimmed" px="sm" mb={4} tt="uppercase" fw={600}>
                Settings
              </Text>
              {SETTINGS_ITEMS.filter(visible).map((item) => (
                <NavLink
                  key={item.href}
                  component={Link}
                  href={item.href}
                  label={item.label}
                  leftSection={<item.icon size={18} />}
                  active={pathname.startsWith(item.href)}
                />
              ))}
            </>
          )}
        </Stack>
      </ScrollArea>
    </Box>
  );
}
