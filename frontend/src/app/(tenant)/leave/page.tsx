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
  Pagination,
} from "@mantine/core";
import { modals } from "@mantine/modals";
import { notifications } from "@mantine/notifications";
import { IconEye, IconX, IconDownload, IconCalendarOff } from "@tabler/icons-react";
import { useLeaveRequests, useLeaveBalances } from "@/hooks/useLeave";
import { LeaveRequest, LeaveStatus, PaginatedResponse } from "@/types";
import { LeaveRequestDrawer } from "@/components/leave/LeaveRequestDrawer";
import { EmptyState } from "@/components/ui/EmptyState";
import { exportCsv } from "@/lib/csv";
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
  const [page, setPage] = useState(1);
  const [detailId, setDetailId] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);
  const params: Record<string, string | number> = { page };
  if (statusFilter) params.status = statusFilter;
  const { requests, meta, loading, refetch } = useLeaveRequests(params);
  const { balances, loading: balancesLoading } = useLeaveBalances();

  function changeStatus(value: string | null) {
    setStatusFilter(value);
    setPage(1);
  }

  async function handleExport() {
    setExporting(true);
    try {
      const all: LeaveRequest[] = [];
      let current = 1;
      let lastPage = 1;
      do {
        const query: Record<string, string | number> = { page: current };
        if (statusFilter) query.status = statusFilter;
        const { data } = await api.get<PaginatedResponse<LeaveRequest>>(
          "/leave-requests",
          { params: query }
        );
        all.push(...data.data);
        lastPage = data.meta.last_page;
        current++;
      } while (current <= lastPage);

      exportCsv(
        `leave-requests-${dayjs().format("YYYY-MM-DD")}.csv`,
        [
          { key: "type", label: "Leave type" },
          { key: "start", label: "From" },
          { key: "end", label: "To" },
          { key: "days", label: "Days" },
          { key: "status", label: "Status" },
          { key: "submitted", label: "Submitted" },
          { key: "reason", label: "Reason" },
        ],
        all.map((r) => ({
          type: r.leave_type.name,
          start: r.start_date,
          end: r.end_date,
          days: r.days_requested,
          status: r.status,
          submitted: dayjs(r.created_at).format("YYYY-MM-DD"),
          reason: r.reason,
        }))
      );
    } catch {
      notifications.show({ color: "red", message: "Export failed." });
    } finally {
      setExporting(false);
    }
  }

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
        <Group gap="xs">
          <Button
            variant="default"
            leftSection={<IconDownload size={16} />}
            onClick={handleExport}
            loading={exporting}
            disabled={meta.total === 0}
          >
            Export CSV
          </Button>
          <Button component={Link} href="/leave/new">
            + New request
          </Button>
        </Group>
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
                  value={
                    b.entitled_days > 0
                      ? (b.used_days / b.entitled_days) * 100
                      : 0
                  }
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
            onChange={changeStatus}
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
          <EmptyState
            icon={IconCalendarOff}
            title={statusFilter ? "No matching requests" : "No leave requests yet"}
            description={
              statusFilter
                ? "Try clearing the status filter to see all your requests."
                : "When you submit time off, it will show up here with its approval status."
            }
            action={
              !statusFilter && (
                <Button component={Link} href="/leave/new" mt="xs">
                  + New request
                </Button>
              )
            }
          />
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
                        <ActionIcon
                          variant="subtle"
                          size="sm"
                          onClick={() => setDetailId(r.id)}
                        >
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
        {meta.last_page > 1 && (
          <Group justify="flex-end" mt="md">
            <Pagination
              total={meta.last_page}
              value={page}
              onChange={setPage}
              size="sm"
            />
          </Group>
        )}
      </Card>

      <LeaveRequestDrawer
        requestId={detailId}
        onClose={() => setDetailId(null)}
      />
    </Stack>
  );
}
