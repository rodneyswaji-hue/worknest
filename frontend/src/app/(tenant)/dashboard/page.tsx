"use client";

import {
  Grid,
  Card,
  Text,
  Title,
  Group,
  Stack,
  Skeleton,
  Badge,
  Progress,
  SimpleGrid,
  RingProgress,
  Center,
} from "@mantine/core";
import {
  IconUsers,
  IconCalendarOff,
  IconClipboardCheck,
  IconTrendingUp,
} from "@tabler/icons-react";
import { useDashboard } from "@/hooks/useDashboard";
import { useLeaveBalances } from "@/hooks/useLeave";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { Button } from "@mantine/core";

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <Card withBorder p="lg" radius="md">
      <Group justify="space-between" align="flex-start">
        <Stack gap={4}>
          <Text size="sm" c="dimmed">
            {label}
          </Text>
          <Text size="2rem" fw={700} lh={1}>
            {value}
          </Text>
        </Stack>
        <Center
          style={{
            background: `var(--mantine-color-${color}-1)`,
            borderRadius: 8,
            width: 44,
            height: 44,
          }}
        >
          <Icon size={22} color={`var(--mantine-color-${color}-6)`} />
        </Center>
      </Group>
    </Card>
  );
}

export default function DashboardPage() {
  const { stats, loading: statsLoading } = useDashboard();
  const { balances, loading: balancesLoading } = useLeaveBalances();
  const { user } = useAuth();

  return (
    <Stack gap="xl">
      <Group justify="space-between">
        <div>
          <Title order={2}>
            Welcome back, {user?.employee?.first_name ?? "there"} 👋
          </Title>
          <Text c="dimmed" size="sm" mt={4}>
            Here&apos;s what&apos;s happening across your workspace today.
          </Text>
        </div>
        <Button component={Link} href="/leave/new">
          + New leave request
        </Button>
      </Group>

      {/* Stats row */}
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }}>
        {statsLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} height={100} radius="md" />
          ))
        ) : (
          <>
            <StatCard
              label="Total employees"
              value={stats?.total_employees ?? 0}
              icon={IconUsers}
              color="brand"
            />
            <StatCard
              label="On leave today"
              value={stats?.on_leave_today ?? 0}
              icon={IconCalendarOff}
              color="orange"
            />
            <StatCard
              label="Pending approvals"
              value={stats?.pending_approvals ?? 0}
              icon={IconClipboardCheck}
              color="yellow"
            />
            <StatCard
              label="Leave types active"
              value={stats?.leave_by_type?.length ?? 0}
              icon={IconTrendingUp}
              color="green"
            />
          </>
        )}
      </SimpleGrid>

      <Grid>
        {/* My leave balances */}
        <Grid.Col span={{ base: 12, md: 5 }}>
          <Card withBorder p="lg" radius="md" h="100%">
            <Text fw={600} mb="md">
              My Leave Balances
            </Text>
            {balancesLoading ? (
              <Stack gap="xs">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} height={60} radius="md" />
                ))}
              </Stack>
            ) : balances.length === 0 ? (
              <Text c="dimmed" size="sm">
                No leave balances configured yet.
              </Text>
            ) : (
              <Stack gap="md">
                {balances.map((b) => (
                  <div key={b.id}>
                    <Group justify="space-between" mb={4}>
                      <Group gap="xs">
                        <div
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            background: b.leave_type.color,
                          }}
                        />
                        <Text size="sm" fw={500}>
                          {b.leave_type.name}
                        </Text>
                      </Group>
                      <Text size="sm" c="dimmed">
                        {b.remaining_days} / {b.entitled_days} days left
                      </Text>
                    </Group>
                    <Progress
                      value={
                        b.entitled_days > 0
                          ? (b.used_days / b.entitled_days) * 100
                          : 0
                      }
                      color={b.leave_type.color}
                      size="sm"
                      radius="xl"
                    />
                    {b.pending_days > 0 && (
                      <Text size="xs" c="dimmed" mt={2}>
                        {b.pending_days} day(s) pending approval
                      </Text>
                    )}
                  </div>
                ))}
              </Stack>
            )}
          </Card>
        </Grid.Col>

        {/* Department breakdown */}
        <Grid.Col span={{ base: 12, md: 7 }}>
          <Card withBorder p="lg" radius="md" h="100%">
            <Text fw={600} mb="md">
              Leave by Department (Today)
            </Text>
            {statsLoading ? (
              <Stack gap="xs">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} height={36} radius="md" />
                ))}
              </Stack>
            ) : (stats?.departments?.length ?? 0) === 0 ? (
              <Text c="dimmed" size="sm">
                No department data available.
              </Text>
            ) : (
              <Stack gap="sm">
                {stats!.departments.map((dept) => (
                  <div key={dept.name}>
                    <Group justify="space-between" mb={4}>
                      <Text size="sm">{dept.name}</Text>
                      <Badge variant="light" size="sm">
                        {dept.on_leave} / {dept.total} out
                      </Badge>
                    </Group>
                    <Progress
                      value={
                        dept.total > 0
                          ? (dept.on_leave / dept.total) * 100
                          : 0
                      }
                      size="sm"
                      radius="xl"
                    />
                  </div>
                ))}
              </Stack>
            )}
          </Card>
        </Grid.Col>

        {/* Leave type distribution */}
        <Grid.Col span={12}>
          <Card withBorder p="lg" radius="md">
            <Text fw={600} mb="md">
              Leave Distribution by Type (This Year)
            </Text>
            {statsLoading ? (
              <Skeleton height={120} radius="md" />
            ) : (
              <Group gap="xl" wrap="wrap">
                {stats?.leave_by_type?.map((lt) => (
                  <Group key={lt.name} gap="xs">
                    <RingProgress
                      size={80}
                      thickness={8}
                      sections={[
                        { value: 100, color: lt.color },
                      ]}
                      label={
                        <Text size="xs" ta="center" fw={700}>
                          {lt.count}
                        </Text>
                      }
                    />
                    <Text size="sm">{lt.name}</Text>
                  </Group>
                ))}
              </Group>
            )}
          </Card>
        </Grid.Col>
      </Grid>
    </Stack>
  );
}
