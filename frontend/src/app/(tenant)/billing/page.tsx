"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Group,
  List,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
  Title,
} from "@mantine/core";
import { IconCheck } from "@tabler/icons-react";
import { notifications } from "@mantine/notifications";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";

const PLANS = [
  {
    name: "Starter",
    price: "$29/month",
    description: "For small teams up to 25 employees.",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_STARTER ?? "",
    features: [
      "Up to 25 employees",
      "Unlimited leave types",
      "Approval chains",
      "Email notifications",
      "Calendar view",
    ],
  },
  {
    name: "Growth",
    price: "$79/month",
    description: "For growing companies up to 100 employees.",
    priceId: process.env.NEXT_PUBLIC_STRIPE_PRICE_GROWTH ?? "",
    recommended: true,
    features: [
      "Up to 100 employees",
      "Everything in Starter",
      "Multi-step approval chains",
      "Department analytics",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    description: "For large organisations with custom needs.",
    priceId: "",
    features: [
      "Unlimited employees",
      "Everything in Growth",
      "Custom integrations",
      "Dedicated SLA",
      "SSO / SAML",
    ],
  },
];

export default function BillingPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState<string | null>(null);

  async function handleUpgrade(priceId: string, planName: string) {
    if (!priceId) {
      notifications.show({
        color: "blue",
        title: "Enterprise plan",
        message: "Contact us at hello@worknest.app to discuss Enterprise pricing.",
      });
      return;
    }

    setLoading(priceId);
    try {
      const { data } = await api.post("/billing/checkout", { price_id: priceId });
      window.location.href = data.url;
    } catch {
      notifications.show({ color: "red", message: "Failed to start checkout." });
    } finally {
      setLoading(null);
    }
  }

  async function handleManage() {
    try {
      const { data } = await api.post("/billing/portal");
      window.location.href = data.url;
    } catch {
      notifications.show({ color: "red", message: "Failed to open billing portal." });
    }
  }

  const isOnPaidPlan =
    user?.tenant?.plan && !["trial"].includes(user.tenant.plan);

  return (
    <Stack gap="xl">
      <div>
        <Title order={2}>Billing & Plans</Title>
        <Text c="dimmed" size="sm" mt={4}>
          Current plan:{" "}
          <Badge
            color={
              user?.tenant?.plan === "trial"
                ? "orange"
                : user?.tenant?.plan === "enterprise"
                ? "purple"
                : "green"
            }
          >
            {user?.tenant?.plan}
          </Badge>
          {user?.tenant?.trial_ends_at && user.tenant.plan === "trial" && (
            <Text span c="dimmed" size="sm" ml="xs">
              · Trial ends{" "}
              {new Date(user.tenant.trial_ends_at).toLocaleDateString()}
            </Text>
          )}
        </Text>
      </div>

      {isOnPaidPlan && (
        <Card withBorder p="lg" radius="md" maw={400}>
          <Text fw={600} mb="xs">
            Manage your subscription
          </Text>
          <Text size="sm" c="dimmed" mb="md">
            Update payment method, download invoices, or cancel your plan.
          </Text>
          <Button variant="outline" onClick={handleManage}>
            Open billing portal
          </Button>
        </Card>
      )}

      <SimpleGrid cols={{ base: 1, md: 3 }} spacing="xl">
        {PLANS.map((plan) => (
          <Card
            key={plan.name}
            withBorder
            p="xl"
            radius="md"
            style={
              plan.recommended
                ? { borderColor: "var(--mantine-color-brand-5)", borderWidth: 2 }
                : undefined
            }
          >
            <Stack gap="md">
              <div>
                <Group justify="space-between" mb={4}>
                  <Text fw={700} size="lg">
                    {plan.name}
                  </Text>
                  {plan.recommended && (
                    <Badge color="brand" size="sm">
                      Recommended
                    </Badge>
                  )}
                </Group>
                <Text size="2rem" fw={800} c="brand" lh={1}>
                  {plan.price}
                </Text>
                <Text size="sm" c="dimmed" mt={4}>
                  {plan.description}
                </Text>
              </div>

              <List
                spacing="xs"
                size="sm"
                icon={
                  <ThemeIcon size={18} radius="xl" color="brand" variant="light">
                    <IconCheck size={12} />
                  </ThemeIcon>
                }
              >
                {plan.features.map((f) => (
                  <List.Item key={f}>{f}</List.Item>
                ))}
              </List>

              <Button
                fullWidth
                variant={plan.recommended ? "filled" : "outline"}
                loading={loading === plan.priceId}
                onClick={() => handleUpgrade(plan.priceId, plan.name)}
                disabled={
                  user?.tenant?.plan === plan.name.toLowerCase() ||
                  (isOnPaidPlan && !plan.priceId)
                }
              >
                {user?.tenant?.plan === plan.name.toLowerCase()
                  ? "Current plan"
                  : plan.priceId
                  ? "Upgrade"
                  : "Contact sales"}
              </Button>
            </Stack>
          </Card>
        ))}
      </SimpleGrid>
    </Stack>
  );
}
