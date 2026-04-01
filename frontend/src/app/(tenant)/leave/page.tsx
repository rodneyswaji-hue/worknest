"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  Group,
  Select,
  Skeleton,
  Stack,
  Table,
  Text,
  Title,
  ActionIcon,
  Tooltip,
  Progress,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconEye, IconX } from "@tabler/icons-react";
import { useLeaveRequests, useLeaveBalances } from "@/hooks/useLeave";
import { LeaveStatus } from "@/types";
import api from "@/lib/api";
import dayjs from "dayjs";

const STATUS_COLORS: Record<LeaveStatus, string> = {
  pending: "yellow",
  approved: "green",
  rejected: "red",
  cancelled: "gray",
};

export default function LeavePage() {
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const { requests, loading, refetch } = useLeaveRequests(
    statusFilter ? { status: statusFilter } : undefined
  );
  const { balances, loading: balancesLoading } = useLeaveBalances();

  function confirmCancel(id: string) {
    modals.openConfirmModal({
      title: "Cancel leave request?",
      children: (
        <Text size="sm">This will cancel your pending leave request.</Text>
      ),
      labels: { confirm: "Yes, cancel it", cancel: "Keep request" },
      confirmProps: { color: "red" },
      onConfirm: async () => {
        try {
          await api.patch(`/leave-requests/${id}/cancel`);
          notifications.show({ color: "green", message: "Request cancelled." });
          refetch();
        } catch {
          notifications.show({ color: "red", message: "Failed to cancel." });
        }
      },
    });
  }

  return (
    <Stack gap="xl">
      <Group justify="space-between">
        <Title order={2}>My Leave</Title>
        <Button component={Link} href="/leave/new">
          + New request
        </Button>
      </Group>

      {/* Balances */}
      <Card withBorder radius="md" p="lg">
        <Text fw={600} mb="md">
          Leave Balances — {new Date().getFullYear()}
        </Text>
        {balancesLoading ? (
          <Skeleton height={80} />
        ) : (
          <Group gap="xl" wrap="wrap">
            {balances.map((b) => (
              <Stack key={b.id} gap={6} miw={160}>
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
                <Progress
                  value={(b.used_days / b.entitled_days) * 100}
                  color={b.leave_type.color}
                  size="sm"
                />
                <Text size="xs" c="dimmed">
                  {b.remaining_days} / {b.entitled_days} days remaining
                </Text>
              </Stack>
            ))}
          </Group>
        )}
      </Card>

      {/* Requests table */}
      <Card withBorder radius="md" p="lg">
        <Group justify="space-between" mb="md">
          <Text fw={600}>Leave Requests</Text>
          <Select
            placeholder="All statuses"
            value={statusFilter}
            onChange={setStatusFilter}
            data={[
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
              { value: "cancelled", label: "Cancelled" },
            ]}
            clearable
            w={160}
          />
        </Group>
        {loading ? (
          <Stack gap="xs">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} height={44} radius="md" />
            ))}
          </Stack>
        ) : requests.length === 0 ? (
          <Text c="dimmed" size="sm" ta="center" py="xl">
            No leave requests yet.
          </Text>
        ) : (
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Type</Table.Th>
                <Table.Th>From</Table.Th>
                <Table.Th>To</Table.Th>
                <Table.Th>Days</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th>Submitted</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {requests.map((r) => (
                <Table.Tr key={r.id}>
                  <Table.Td>
                    <Group gap="xs">
                      <div
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: r.leave_type.color,
                          flexShrink: 0,
                        }}
                      />
                      {r.leave_type.name}
                    </Group>
                  </Table.Td>
                  <Table.Td>{dayjs(r.start_date).format("DD MMM YYYY")}</Table.Td>
                  <Table.Td>{dayjs(r.end_date).format("DD MMM YYYY")}</Table.Td>
                  <Table.Td>{r.days_requested}</Table.Td>
                  <Table.Td>
                    <Badge color={STATUS_COLORS[r.status]} variant="light">
                      {r.status}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{dayjs(r.created_at).format("DD MMM YYYY")}</Table.Td>
                  <Table.Td>
                    <Group gap={4}>
                      <Tooltip label="View details">
                        <ActionIcon variant="subtle" size="sm">
                          <IconEye size={14} />
                        </ActionIcon>
                      </Tooltip>
                      {r.status === "pending" && (
                        <Tooltip label="Cancel request">
                          <ActionIcon
                            variant="subtle"
                            color="red"
                            size="sm"
                            onClick={() => confirmCancel(r.id)}
                          >
                            <IconX size={14} />
                          </ActionIcon>
                        </Tooltip>
                      )}
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Card>
    </Stack>
  );
}
