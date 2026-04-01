"use client";

import { useState, useEffect } from "react";
import {
  Button,
  Card,
  Group,
  Modal,
  NumberInput,
  Select,
  Skeleton,
  Stack,
  Table,
  Text,
  Title,
  Badge,
  ActionIcon,
  Tooltip,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import api from "@/lib/api";
import { ApprovalStep, LeaveType } from "@/types";

interface StepWithType extends ApprovalStep {
  leave_type: LeaveType | null;
}

export default function ApprovalChainsPage() {
  const [steps, setSteps] = useState<StepWithType[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function fetchData() {
    setLoading(true);
    const [stepsRes, typesRes] = await Promise.all([
      api.get<StepWithType[]>("/approval-steps"),
      api.get<LeaveType[]>("/leave-types"),
    ]);
    setSteps(stepsRes.data);
    setLeaveTypes(typesRes.data);
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  const form = useForm({
    initialValues: {
      leave_type_id: "",
      step_order: 1,
      approver_role: "manager" as "manager" | "hr" | "admin",
    },
  });

  async function handleSubmit(values: typeof form.values) {
    setSubmitting(true);
    try {
      await api.post("/approval-steps", {
        ...values,
        leave_type_id: values.leave_type_id || null,
      });
      notifications.show({ color: "green", message: "Approval step added." });
      setModalOpen(false);
      form.reset();
      fetchData();
    } catch {
      notifications.show({ color: "red", message: "Failed to add step." });
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteStep(id: string) {
    try {
      await api.delete(`/approval-steps/${id}`);
      notifications.show({ color: "orange", message: "Step removed." });
      fetchData();
    } catch {
      notifications.show({ color: "red", message: "Failed to remove step." });
    }
  }

  const ROLE_COLORS = {
    manager: "blue",
    hr: "teal",
    admin: "red",
  };

  return (
    <Stack gap="xl">
      <Group justify="space-between">
        <div>
          <Title order={2}>Approval Chains</Title>
          <Text c="dimmed" size="sm">
            Define who approves leave requests and in what order. Steps without a
            leave type apply to all types.
          </Text>
        </div>
        <Button
          leftSection={<IconPlus size={16} />}
          onClick={() => setModalOpen(true)}
        >
          Add step
        </Button>
      </Group>

      <Card withBorder p="lg" radius="md">
        {loading ? (
          <Stack gap="xs">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} height={48} />
            ))}
          </Stack>
        ) : steps.length === 0 ? (
          <Text c="dimmed" ta="center" py="xl">
            No approval steps configured. Without steps, requests auto-approve.
          </Text>
        ) : (
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Step</Table.Th>
                <Table.Th>Leave Type</Table.Th>
                <Table.Th>Approver Role</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {steps
                .sort((a, b) => a.step_order - b.step_order)
                .map((s) => (
                  <Table.Tr key={s.id}>
                    <Table.Td>
                      <Badge variant="outline" size="sm">
                        Step {s.step_order}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      {s.leave_type ? (
                        <Group gap="xs">
                          <div
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: "50%",
                              background: s.leave_type.color,
                            }}
                          />
                          {s.leave_type.name}
                        </Group>
                      ) : (
                        <Text c="dimmed" size="sm">
                          All leave types
                        </Text>
                      )}
                    </Table.Td>
                    <Table.Td>
                      <Badge
                        color={ROLE_COLORS[s.approver_role]}
                        variant="light"
                      >
                        {s.approver_role}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Tooltip label="Remove step">
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          size="sm"
                          onClick={() => deleteStep(s.id)}
                        >
                          <IconTrash size={14} />
                        </ActionIcon>
                      </Tooltip>
                    </Table.Td>
                  </Table.Tr>
                ))}
            </Table.Tbody>
          </Table>
        )}
      </Card>

      <Modal
        opened={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Approval Step"
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <Select
              label="Leave type (leave blank for all types)"
              data={leaveTypes.map((lt) => ({ value: lt.id, label: lt.name }))}
              clearable
              {...form.getInputProps("leave_type_id")}
            />
            <NumberInput
              label="Step order"
              description="Lower number = earlier in the chain"
              min={1}
              required
              {...form.getInputProps("step_order")}
            />
            <Select
              label="Approver role"
              required
              data={[
                { value: "manager", label: "Manager (direct manager)" },
                { value: "hr", label: "HR" },
                { value: "admin", label: "Admin" },
              ]}
              {...form.getInputProps("approver_role")}
            />
            <Group justify="flex-end" mt="xs">
              <Button variant="subtle" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Add step
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}
