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
  IconCheck,
} from "@tabler/icons-react";

const features = [
  {
    icon: IconBuilding,
    title: "Isolated company workspaces",
    description:
      "Every company gets a dedicated subdomain backed by PostgreSQL Row Level Security. Your data stays yours — no cross-tenant bleed, ever.",
  },
  {
    icon: IconCalendarCheck,
    title: "Leave requests, done right",
    description:
      "Employees submit in seconds. Balances update automatically on approval. Configure annual, sick, parental — any leave type you need.",
  },
  {
    icon: IconUsers,
    title: "Multi-step approval chains",
    description:
      "Define who approves and in what order — line manager, HR, admin. Every step is tracked and employees stay in the loop.",
  },
  {
    icon: IconChartBar,
    title: "Live dashboards",
    description:
      "Admins see company-wide trends. Managers see team coverage. Employees track their own balances. The right data for every role.",
  },
  {
    icon: IconMail,
    title: "Timely email notifications",
    description:
      "Automatic emails at every stage — submitted, approved, rejected, cancelled. Powered by Resend.",
  },
  {
    icon: IconShieldCheck,
    title: "Role-based access",
    description:
      "Employees, managers, and admins each see exactly what they need — nothing more. Enforced at every layer.",
  },
];

const trust = [
  "14-day free trial, no credit card",
  "Dedicated subdomain per company",
  "Data isolated at the database level",
];

export default function LandingPage() {
  return (
    <>
      {/* Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 100,
          borderBottom: "1px solid var(--mantine-color-gray-2)",
          padding: "0 var(--mantine-spacing-xl)",
          height: 64,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          background: "rgba(255,255,255,0.96)",
          backdropFilter: "blur(8px)",
        }}
      >
        <div style={{ overflow: "hidden", height: 62 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/worknest logo.png"
            alt="WorkNest"
            style={{ height: 78, marginTop: -9, display: "block", objectFit: "contain" }}
          />
        </div>
        <Group gap="xs">
          <Button variant="subtle" size="sm" component={Link} href="/login">
            Sign in
          </Button>
          <Button size="sm" component={Link} href="/register">
            Start free trial
          </Button>
        </Group>
      </header>

      {/* Hero */}
      <div
        style={{
          background:
            "linear-gradient(150deg, var(--mantine-color-brand-7) 0%, var(--mantine-color-brand-9) 100%)",
          padding: "96px 0 80px",
        }}
      >
        <Container size="md">
          <Stack align="center" gap="xl">
            <Badge
              size="lg"
              style={{
                background: "rgba(255,255,255,0.14)",
                color: "white",
                border: "1px solid rgba(255,255,255,0.28)",
                backdropFilter: "blur(4px)",
              }}
            >
              HR & Leave Management · Built for teams that move fast
            </Badge>
            <Title
              order={1}
              ta="center"
              c="white"
              style={{
                fontSize: "clamp(2rem, 5vw, 3.25rem)",
                lineHeight: 1.15,
              }}
            >
              HR and leave management,
              <br />
              handled.
            </Title>
            <Text
              ta="center"
              c="rgba(255,255,255,0.82)"
              size="lg"
              maw={560}
              lh={1.7}
            >
              WorkNest gives every company their own secure workspace to manage
              leave, track balances, and run approvals — without the spreadsheet
              chaos.
            </Text>
            <Stack gap={8} align="center">
              {trust.map((item) => (
                <Group key={item} gap={8} justify="center">
                  <IconCheck
                    size={15}
                    style={{ color: "rgba(255,255,255,0.65)", flexShrink: 0 }}
                  />
                  <Text size="sm" c="rgba(255,255,255,0.78)">
                    {item}
                  </Text>
                </Group>
              ))}
            </Stack>
            <Group mt="xs">
              <Button
                size="lg"
                color="white"
                c="brand.8"
                component={Link}
                href="/register"
                radius="md"
              >
                Start free trial
              </Button>
              <Button
                size="lg"
                variant="outline"
                color="white"
                component={Link}
                href="#features"
                radius="md"
              >
                See how it works
              </Button>
            </Group>
          </Stack>
        </Container>
      </div>

      {/* Features */}
      <Container size="lg" py={96} id="features">
        <Stack gap={48} align="center">
          <Stack align="center" gap="sm" maw={540}>
            <Text
              size="xs"
              tt="uppercase"
              fw={700}
              c="brand"
              style={{ letterSpacing: "0.08em" }}
            >
              Features
            </Text>
            <Title
              order={2}
              ta="center"
              style={{ fontSize: "clamp(1.6rem, 3vw, 2.25rem)" }}
            >
              Built for the whole HR workflow
            </Title>
            <Text c="dimmed" size="md" ta="center" lh={1.65}>
              From onboarding a new hire to approving a leave request — one
              platform, every step.
            </Text>
          </Stack>
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }} spacing="xl" w="100%">
            {features.map((f) => (
              <Card
                key={f.title}
                p="xl"
                radius="md"
                withBorder
                style={{ transition: "box-shadow 0.18s ease" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.boxShadow =
                    "0 4px 24px rgba(84,116,180,0.14)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.boxShadow = "none")
                }
              >
                <ThemeIcon size={48} radius="md" variant="light" mb="md">
                  <f.icon size={24} />
                </ThemeIcon>
                <Text fw={600} size="md" mb={6}>
                  {f.title}
                </Text>
                <Text c="dimmed" size="sm" lh={1.65}>
                  {f.description}
                </Text>
              </Card>
            ))}
          </SimpleGrid>
        </Stack>
      </Container>

      {/* CTA */}
      <div
        style={{
          background:
            "linear-gradient(135deg, var(--mantine-color-brand-6) 0%, var(--mantine-color-brand-9) 100%)",
          padding: "80px 0",
        }}
      >
        <Container size="md">
          <Center>
            <Stack align="center" gap="lg">
              <Title order={2} ta="center" c="white" size="2rem">
                Ready to bring order to your HR?
              </Title>
              <Text
                c="rgba(255,255,255,0.8)"
                ta="center"
                size="md"
                maw={420}
                lh={1.65}
              >
                Set up your company workspace in minutes. Invite your team,
                configure leave types, and go.
              </Text>
              <Group>
                <Button
                  size="lg"
                  color="white"
                  c="brand.8"
                  component={Link}
                  href="/register"
                  radius="md"
                >
                  Create your workspace
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  color="white"
                  component={Link}
                  href="/login"
                  radius="md"
                >
                  Sign in
                </Button>
              </Group>
              <Text c="rgba(255,255,255,0.5)" size="xs">
                14-day free trial · No credit card required
              </Text>
            </Stack>
          </Center>
        </Container>
      </div>

      {/* Footer */}
      <footer
        style={{
          borderTop: "1px solid var(--mantine-color-gray-2)",
          padding: "28px 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
        }}
      >
        <div style={{ overflow: "hidden", height: 50 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/worknest logo.png"
            alt="WorkNest"
            style={{ height: 63, marginTop: -7, display: "block", objectFit: "contain" }}
          />
        </div>
        <Text c="dimmed" size="sm">
          © {new Date().getFullYear()} WorkNest. All rights reserved.
        </Text>
      </footer>
    </>
  );
}
