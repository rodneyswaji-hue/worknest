"use client";

import { useEffect, useState } from "react";
import {
  Badge,
  Divider,
  Drawer,
  Group,
  Loader,
  Stack,
  Text,
  Timeline,
  ThemeIcon,
} from "@mantine/core";
import {
  IconCheck,
  IconX,
  IconClock,
  IconSend,
} from "@tabler/icons-react";
import api from "@/lib/api";
import { LeaveRequestDetail, LeaveStatus } from "@/types";
import dayjs from "dayjs";

const STATUS_COLORS: Record<LeaveStatus, string> = {
  pending: "yellow",
  approved: "green",
  rejected: "red",
  cancelled: "gray",
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <Text size="xs" c="dimmed" tt="uppercase" fw={600} mb={2}>
        {label}
      </Text>
      <Text size="sm">{children}</Text>
    </div>
  );
}

export function LeaveRequestDrawer({
  requestId,
  onClose,
}: {
  requestId: string | null;
  onClose: () => void;
}) {
  const [detail, setDetail] = useState<LeaveRequestDetail | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!requestId) {
      setDetail(null);
      return;
    }
    setLoading(true);
    api
      .get<LeaveRequestDetail>(`/leave-requests/${requestId}`)
      .then(({ data }) => setDetail(data))
      .finally(() => setLoading(false));
  }, [requestId]);

  return (
    <Drawer
      opened={!!requestId}
      onClose={onClose}
      position="right"
      title="Leave request"
      padding="lg"
      size="md"
    >
      {loading || !detail ? (
        <Group justify="center" py="xl">
          <Loader size="sm" />
        </Group>
      ) : (
        <Stack gap="lg">
          <Group justify="space-between">
            <Group gap="xs">
              <div
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: detail.leave_type.color,
                }}
              />
              <Text fw={600}>{detail.leave_type.name}</Text>
            </Group>
            <Badge color={STATUS_COLORS[detail.status]} variant="light">
              {detail.status}
            </Badge>
          </Group>

          <Group grow>
            <Field label="From">
              {dayjs(detail.start_date).format("DD MMM YYYY")}
            </Field>
            <Field label="To">
              {dayjs(detail.end_date).format("DD MMM YYYY")}
            </Field>
          </Group>

          <Group grow>
            <Field label="Working days">{detail.days_requested}</Field>
            <Field label="Submitted">
              {dayjs(detail.created_at).format("DD MMM YYYY")}
            </Field>
          </Group>

          {detail.employee && (
            <Field label="Employee">
              {detail.employee.full_name}
              {detail.employee.department?.name
                ? ` · ${detail.employee.department.name}`
                : ""}
            </Field>
          )}

          <Field label="Reason">{detail.reason || "—"}</Field>

          {detail.rejection_reason && (
            <Field label="Rejection reason">
              <Text size="sm" c="red">
                {detail.rejection_reason}
              </Text>
            </Field>
          )}

          <Divider label="Approval history" labelPosition="left" />

          <Timeline
            active={detail.approvals.length}
            bulletSize={24}
            lineWidth={2}
          >
            <Timeline.Item
              bullet={
                <ThemeIcon size={24} radius="xl" color="brand" variant="light">
                  <IconSend size={12} />
                </ThemeIcon>
              }
              title="Submitted"
            >
              <Text size="xs" c="dimmed">
                {dayjs(detail.created_at).format("DD MMM YYYY, HH:mm")}
              </Text>
            </Timeline.Item>

            {detail.approvals.map((a) => (
              <Timeline.Item
                key={a.id}
                bullet={
                  <ThemeIcon
                    size={24}
                    radius="xl"
                    color={a.decision === "approved" ? "green" : "red"}
                    variant="light"
                  >
                    {a.decision === "approved" ? (
                      <IconCheck size={12} />
                    ) : (
                      <IconX size={12} />
                    )}
                  </ThemeIcon>
                }
                title={`Step ${a.step} — ${
                  a.decision === "approved" ? "Approved" : "Rejected"
                }`}
              >
                <Text size="xs" c="dimmed">
                  {a.approver?.full_name ?? "—"}
                  {a.decided_at
                    ? ` · ${dayjs(a.decided_at).format("DD MMM YYYY, HH:mm")}`
                    : ""}
                </Text>
                {a.comment && (
                  <Text size="xs" mt={2}>
                    “{a.comment}”
                  </Text>
                )}
              </Timeline.Item>
            ))}

            {detail.status === "pending" && (
              <Timeline.Item
                bullet={
                  <ThemeIcon size={24} radius="xl" color="yellow" variant="light">
                    <IconClock size={12} />
                  </ThemeIcon>
                }
                title={`Awaiting step ${detail.current_step}`}
                lineVariant="dashed"
              >
                <Text size="xs" c="dimmed">
                  Pending approval
                </Text>
              </Timeline.Item>
            )}
          </Timeline>
        </Stack>
      )}
    </Drawer>
  );
}
