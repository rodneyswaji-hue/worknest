"use client";

import { useState, useEffect } from "react";
import {
  Badge,
  Button,
  Card,
  ColorInput,
  Group,
  Modal,
  Skeleton,
  Stack,
  Switch,
  Table,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconPlus, IconPencil } from "@tabler/icons-react";
import api from "@/lib/api";
import { LeaveType } from "@/types";

export default function LeaveTypesPage() {
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<LeaveType | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function fetchTypes() {
    setLoading(true);
    const { data } = await api.get<LeaveType[]>("/leave-types");
    setLeaveTypes(data);
    setLoading(false);
  }

  useEffect(() => { fetchTypes(); }, []);

  const form = useForm({
    initialValues: {
      name: "",
      color: "#4C6EF5",
      requires_approval: true,
      is_paid: true,
    },
    validate: {
      name: (v) => (v.trim() ? null : "Required"),
    },
  });

  function openAdd() {
    form.reset();
    setEditing(null);
    setModalOpen(true);
  }

  function openEdit(lt: LeaveType) {
    form.setValues({
      name: lt.name,
      color: lt.color,
      requires_approval: lt.requires_approval,
      is_paid: lt.is_paid,
    });
    setEditing(lt);
    setModalOpen(true);
  }

  async function handleSubmit(values: typeof form.values) {
    setSubmitting(true);
    try {
      if (editing) {
        await api.put(`/leave-types/${editing.id}`, values);
        notifications.show({ color: "green", message: "Leave type updated." });
      } else {
        await api.post("/leave-types", values);
        notifications.show({ color: "green", message: "Leave type created." });
      }
      setModalOpen(false);
      fetchTypes();
    } catch {
      notifications.show({ color: "red", message: "Action failed." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Stack gap="xl">
      <Group justify="space-between">
        <Title order={2}>Leave Types</Title>
        <Button leftSection={<IconPlus size={16} />} onClick={openAdd}>
          Add leave type
        </Button>
      </Group>

      <Card withBorder p="lg" radius="md">
        {loading ? (
          <Stack gap="xs">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} height={48} />
            ))}
          </Stack>
        ) : leaveTypes.length === 0 ? (
          <Text c="dimmed" ta="center" py="xl">
            No leave types yet. Add one to get started.
          </Text>
        ) : (
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Requires Approval</Table.Th>
                <Table.Th>Paid</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {leaveTypes.map((lt) => (
                <Table.Tr key={lt.id}>
                  <Table.Td>
                    <Group gap="xs">
                      <div
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: "50%",
                          background: lt.color,
                        }}
                      />
                      <Text fw={500}>{lt.name}</Text>
                    </Group>
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      color={lt.requires_approval ? "blue" : "gray"}
                      variant="light"
                    >
                      {lt.requires_approval ? "Yes" : "No"}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      color={lt.is_paid ? "green" : "gray"}
                      variant="light"
                    >
                      {lt.is_paid ? "Paid" : "Unpaid"}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Button
                      size="xs"
                      variant="subtle"
                      leftSection={<IconPencil size={12} />}
                      onClick={() => openEdit(lt)}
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
        title={editing ? "Edit Leave Type" : "Add Leave Type"}
      >
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack>
            <TextInput
              label="Name"
              placeholder="e.g. Annual Leave"
              required
              {...form.getInputProps("name")}
            />
            <ColorInput
              label="Calendar colour"
              {...form.getInputProps("color")}
            />
            <Switch
              label="Requires manager approval"
              {...form.getInputProps("requires_approval", { type: "checkbox" })}
            />
            <Switch
              label="Paid leave"
              {...form.getInputProps("is_paid", { type: "checkbox" })}
            />
            <Group justify="flex-end" mt="xs">
              <Button variant="subtle" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                {editing ? "Save changes" : "Create"}
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}
