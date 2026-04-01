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
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconPlus, IconPencil } from "@tabler/icons-react";
import api from "@/lib/api";
import { LeavePolicy, LeaveType } from "@/types";

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<LeavePolicy[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LeavePolicy | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function fetchData() {
    setLoading(true);
    const [polRes, typRes] = await Promise.all([
      api.get<LeavePolicy[]>("/leave-policies"),
      api.get<LeaveType[]>("/leave-types"),
    ]);
    setPolicies(polRes.data);
    setLeaveTypes(typRes.data);
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  const form = useForm({
    initialValues: {
      leave_type_id: "",
      days_allowed: 21,
      carry_over_days: 0,
      accrual_type: "upfront" as "upfront" | "monthly" | "none",
    },
    validate: {
      leave_type_id: (v) => (v ? null : "Required"),
      days_allowed: (v) => (v > 0 ? null : "Must be > 0"),
    },
  });

  function openEdit(p: LeavePolicy) {
    form.setValues({
      leave_type_id: p.leave_type.id,
      days_allowed: p.days_allowed,
      carry_over_days: p.carry_over_days,
      accrual_type: p.accrual_type,
    });
    setEditing(p);
    setModalOpen(true);
  }

  async function handleSubmit(values: typeof form.values) {
    setSubmitting(true);
    try {
      if (editing) {
        await api.put(`/leave-policies/${editing.id}`, values);
        notifications.show({ color: "green", message: "Policy updated." });
      } else {
        await api.post("/leave-policies", values);
        notifications.show({ color: "green", message: "Policy created." });
      }
      setModalOpen(false);
      setEditing(null);
      form.reset();
      fetchData();
    } catch {
      notifications.show({ color: "red", message: "Action failed." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Stack gap="xl">
      <Group justify="space-between">
        <div>
          <Title order={2}>Leave Policies</Title>
          <Text c="dimmed" size="sm">
            Configure how many days employees get per leave type per year.
          </Text>
        </div>
        <Button
          leftSection={<IconPlus size={16} />}
          onClick={() => {
            form.reset();
            setEditing(null);
            setModalOpen(true);
          }}
        >
          Add policy
        </Button>
      </Group>

      <Card withBorder p="lg" radius="md">
        {loading ? (
          <Stack gap="xs">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} height={52} />
            ))}
          </Stack>
        ) : policies.length === 0 ? (
          <Text c="dimmed" ta="center" py="xl">
            No policies yet. Add one to define leave entitlements.
          </Text>
        ) : (
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Leave Type</Table.Th>
                <Table.Th>Days / Year</Table.Th>
                <Table.Th>Carry-over</Table.Th>
                <Table.Th>Accrual</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {policies.map((p) => (
                <Table.Tr key={p.id}>
                  <Table.Td>
                    <Group gap="xs">
                      <div
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: "50%",
                          background: p.leave_type.color,
                        }}
                      />
                      {p.leave_type.name}
                    </Group>
                  </Table.Td>
                  <Table.Td>{p.days_allowed} days</Table.Td>
                  <Table.Td>{p.carry_over_days} days</Table.Td>
                  <Table.Td style={{ textTransform: "capitalize" }}>
                    {p.accrual_type}
                  </Table.Td>
                  <Table.Td>
                    <Button
                      size="xs"
                      variant="subtle"
                      leftSection={<IconPencil size={12} />}
                      onClick={() => openEdit(p)}
                    >
                      Edit
                    </Button>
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
        title={editing ? "Edit Policy" : "Add Leave Policy"}
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <Select
              label="Leave type"
              required
              data={leaveTypes.map((lt) => ({ value: lt.id, label: lt.name }))}
              disabled={!!editing}
              {...form.getInputProps("leave_type_id")}
            />
            <NumberInput
              label="Days allowed per year"
              min={1}
              max={365}
              required
              {...form.getInputProps("days_allowed")}
            />
            <NumberInput
              label="Carry-over days (0 = none)"
              min={0}
              max={365}
              {...form.getInputProps("carry_over_days")}
            />
            <Select
              label="Accrual type"
              data={[
                { value: "upfront", label: "Upfront (all at start of year)" },
                { value: "monthly", label: "Monthly (accrued each month)" },
                { value: "none", label: "None (manual allocation)" },
              ]}
              {...form.getInputProps("accrual_type")}
            />
            <Group justify="flex-end" mt="xs">
              <Button variant="subtle" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                {editing ? "Save" : "Create"}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}
