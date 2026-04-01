"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Group,
  Modal,
  Skeleton,
  Stack,
  Table,
  Text,
  Textarea,
  Title,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useLeaveRequests } from "@/hooks/useLeave";
import { LeaveRequest } from "@/types";
import api from "@/lib/api";
import dayjs from "dayjs";

export default function ApprovalsPage() {
  const { requests, loading, refetch } = useLeaveRequests({ status: "pending", scope: "team" });
  const [selected, setSelected] = useState<LeaveRequest | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleDecision() {
    if (!selected || !action) return;
    setSubmitting(true);
    try {
      if (action === "approve") {
        await api.patch(`/leave-requests/${selected.id}/approve`);
        notifications.show({ color: "green", message: "Request approved." });
      } else {
        await api.patch(`/leave-requests/${selected.id}/reject`, {
          rejection_reason: rejectionReason,
        });
        notifications.show({ color: "orange", message: "Request rejected." });
      }
      setSelected(null);
      setAction(null);
      setRejectionReason("");
      refetch();
    } catch {
      notifications.show({ color: "red", message: "Action failed." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Stack gap="xl">
      <Title order={2}>Pending Approvals</Title>

      <Card withBorder p="lg" radius="md">
        {loading ? (
          <Stack gap="xs">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} height={44} />
            ))}
          </Stack>
        ) : requests.length === 0 ? (
          <Text c="dimmed" ta="center" py="xl">
            No pending approvals. You&apos;re all caught up!
          </Text>
        ) : (
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Employee</Table.Th>
                <Table.Th>Leave type</Table.Th>
                <Table.Th>From</Table.Th>
                <Table.Th>To</Table.Th>
                <Table.Th>Days</Table.Th>
                <Table.Th>Reason</Table.Th>
                <Table.Th>Submitted</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {requests.map((r) => (
                <Table.Tr key={r.id}>
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      {r.employee.full_name}
                    </Text>
                    <Text size="xs" c="dimmed">
                      {r.employee.department?.name}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      variant="dot"
                      color={r.leave_type.color}
                      style={{ "--badge-dot-color": r.leave_type.color } as React.CSSProperties}
                    >
                      {r.leave_type.name}
                    </Badge>
                  </Table.Td>
                  <Table.Td>{dayjs(r.start_date).format("DD MMM")}</Table.Td>
                  <Table.Td>{dayjs(r.end_date).format("DD MMM YYYY")}</Table.Td>
                  <Table.Td>{r.days_requested}</Table.Td>
                  <Table.Td>
                    <Text size="sm" lineClamp={1} maw={180}>
                      {r.reason || "—"}
                    </Text>
                  </Table.Td>
                  <Table.Td>{dayjs(r.created_at).format("DD MMM")}</Table.Td>
                  <Table.Td>
                    <Group gap={6} wrap="nowrap">
                      <Button
                        size="xs"
                        color="green"
                        onClick={() => {
                          setSelected(r);
                          setAction("approve");
                        }}
                      >
                        Approve
                      </Button>
                      <Button
                        size="xs"
                        color="red"
                        variant="light"
                        onClick={() => {
                          setSelected(r);
                          setAction("reject");
                        }}
                      >
                        Reject
                      </Button>
                    </Group>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Card>

      <Modal
        opened={!!selected}
        onClose={() => {
          setSelected(null);
          setAction(null);
          setRejectionReason("");
        }}
        title={action === "approve" ? "Approve Request" : "Reject Request"}
      >
        {selected && (
          <Stack>
            <Text size="sm">
              <Text span fw={600}>
                {selected.employee.full_name}
              </Text>{" "}
              — {selected.leave_type.name} from{" "}
              {dayjs(selected.start_date).format("DD MMM")} to{" "}
              {dayjs(selected.end_date).format("DD MMM YYYY")} (
              {selected.days_requested} days)
            </Text>
            {action === "reject" && (
              <Textarea
                label="Reason for rejection"
                placeholder="Explain why this request is being rejected…"
                required
                rows={3}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.currentTarget.value)}
              />
            )}
            <Group justify="flex-end">
              <Button
                variant="subtle"
                onClick={() => {
                  setSelected(null);
                  setAction(null);
                }}
              >
                Cancel
              </Button>
              <Button
                color={action === "approve" ? "green" : "red"}
                loading={submitting}
                disabled={action === "reject" && !rejectionReason.trim()}
                onClick={handleDecision}
              >
                {action === "approve" ? "Confirm approval" : "Confirm rejection"}
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </Stack>
  );
}
