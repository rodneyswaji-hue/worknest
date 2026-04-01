"use client";

import Link from "next/link";
import {
  Button,
  Container,
  Group,
  Text,
  Title,
  SimpleGrid,
  Card,
  ThemeIcon,
  Stack,
  Badge,
  Center,
} from "@mantine/core";
import {
  IconCalendarCheck,
  IconUsers,
  IconShieldCheck,
  IconChartBar,
  IconMail,
  IconBuilding,
} from "@tabler/icons-react";

const features = [
  {
    icon: IconBuilding,
    title: "Multi-tenant Isolation",
    description:
      "Every company gets their own fully isolated workspace with a custom subdomain and Postgres Row Level Security.",
  },
  {
    icon: IconCalendarCheck,
    title: "Leave Management",
    description:
      "Employees submit requests, managers approve, balances auto-update. Configurable policies per leave type.",
  },
  {
    icon: IconUsers,
    title: "Approval Chains",
    description:
      "Define multi-step approval workflows — manager → HR → admin — for any leave type.",
  },
  {
    icon: IconChartBar,
    title: "Dashboard & Analytics",
    description:
      "Live stats per department, who's out today, leave trends and utilization charts.",
  },
  {
    icon: IconMail,
    title: "Email Notifications",
    description:
      "Automatic emails on submission, approval, and rejection. Powered by Resend.",
  },
  {
    icon: IconShieldCheck,
    title: "Role-Based Access",
    description:
      "Employees, managers, and admins each see exactly what they need — nothing more.",
  },
];

export default function LandingPage() {
  return (
    <>
      <header
        style={{
          borderBottom: "1px solid var(--mantine-color-gray-2)",
          padding: "0 var(--mantine-spacing-xl)",
          height: 60,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "white",
        }}
      >
        <Text fw={700} size="xl" c="brand">
          WorkNest
        </Text>
        <Group>
          <Button variant="subtle" component={Link} href="/login">
            Sign in
          </Button>
          <Button component={Link} href="/register">
            Start free trial
          </Button>
        </Group>
      </header>

      <div
        style={{
          background:
            "linear-gradient(135deg, var(--mantine-color-brand-6) 0%, var(--mantine-color-brand-9) 100%)",
          padding: "100px 0 80px",
        }}
      >
        <Container size="md">
          <Stack align="center" gap="lg">
            <Badge color="white" c="brand" variant="light" size="lg">
              Multi-tenant SaaS · Next.js + Laravel + PostgreSQL RLS
            </Badge>
            <Title order={1} ta="center" c="white" size="3rem" lh={1.2}>
              HR & Leave Management
              <br />
              for modern teams
            </Title>
            <Text ta="center" c="rgba(255,255,255,0.85)" size="xl" maw={600}>
              WorkNest gives every company their own isolated workspace to manage
              employees, define leave policies, and streamline approvals.
            </Text>
            <Group mt="md">
              <Button
                size="lg"
                color="white"
                c="brand"
                component={Link}
                href="/register"
              >
                Start 14-day free trial
              </Button>
              <Button
                size="lg"
                variant="outline"
                color="white"
                component={Link}
                href="#features"
              >
                See features
              </Button>
            </Group>
          </Stack>
        </Container>
      </div>

      <Container size="lg" py={80} id="features">
        <Stack gap="xl" align="center">
          <div style={{ textAlign: "center" }}>
            <Title order={2} mb="sm">
              Everything your team needs
            </Title>
            <Text c="dimmed" size="lg" maw={500}>
              From subdomain-isolated tenants to multi-step approval chains.
            </Text>
          </div>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="xl" w="100%">
            {features.map((f) => (
              <Card key={f.title} p="xl" radius="md" withBorder>
                <ThemeIcon size={48} radius="md" variant="light" mb="md">
                  <f.icon size={24} />
                </ThemeIcon>
                <Text fw={600} mb="xs">
                  {f.title}
                </Text>
                <Text c="dimmed" size="sm">
                  {f.description}
                </Text>
              </Card>
            ))}
          </SimpleGrid>
        </Stack>
      </Container>

      <div
        style={{ background: "var(--mantine-color-gray-0)", padding: "60px 0" }}
      >
        <Container size="md">
          <Center>
            <Stack align="center" gap="lg">
              <Title order={2} ta="center">
                Ready to get started?
              </Title>
              <Text c="dimmed" ta="center">
                14-day free trial, no credit card required.
              </Text>
              <Button size="lg" component={Link} href="/register">
                Create your workspace
              </Button>
            </Stack>
          </Center>
        </Container>
      </div>

      <footer
        style={{
          borderTop: "1px solid var(--mantine-color-gray-2)",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <Text c="dimmed" size="sm">
          © {new Date().getFullYear()} WorkNest
        </Text>
      </footer>
    </>
  );
}
