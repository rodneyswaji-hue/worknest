"use client";

import { useState, useEffect } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Group,
  Modal,
  Select,
  Skeleton,
  Stack,
  Table,
  Text,
  TextInput,
  Title,
  ActionIcon,
  Tooltip,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconUserPlus, IconTrash, IconSearch } from "@tabler/icons-react";
import api from "@/lib/api";
import { Employee, Department } from "@/types";
import dayjs from "dayjs";

export default function TeamPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function fetchEmployees() {
    setLoading(true);
    const [empRes, deptRes] = await Promise.all([
      api.get<{ data: Employee[] }>("/employees"),
      api.get<Department[]>("/departments"),
    ]);
    setEmployees(empRes.data.data);
    setDepartments(deptRes.data);
    setLoading(false);
  }

  useEffect(() => { fetchEmployees(); }, []);

  const form = useForm({
    initialValues: {
      first_name: "",
      last_name: "",
      email: "",
      job_title: "",
      department_id: "",
      role: "employee" as "employee" | "manager" | "admin",
      start_date: dayjs().format("YYYY-MM-DD"),
    },
    validate: {
      first_name: (v) => (v.trim() ? null : "Required"),
      last_name: (v) => (v.trim() ? null : "Required"),
      email: (v) => (/\S+@\S+\.\S+/.test(v) ? null : "Invalid email"),
    },
  });

  async function handleAddEmployee(values: typeof form.values) {
    setSubmitting(true);
    try {
      await api.post("/employees", values);
      notifications.show({
        color: "green",
        message: "Employee added and invitation sent.",
      });
      form.reset();
      setModalOpen(false);
      fetchEmployees();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to add employee.";
      notifications.show({ color: "red", message: msg });
    } finally {
      setSubmitting(false);
    }
  }

  async function deactivate(id: string) {
    try {
      await api.delete(`/employees/${id}`);
      notifications.show({ color: "orange", message: "Employee deactivated." });
      fetchEmployees();
    } catch {
      notifications.show({ color: "red", message: "Action failed." });
    }
  }

  const filtered = employees.filter(
    (e) =>
      e.full_name.toLowerCase().includes(search.toLowerCase()) ||
      e.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Stack gap="xl">
      <Group justify="space-between">
        <Title order={2}>Team</Title>
        <Button
          leftSection={<IconUserPlus size={16} />}
          onClick={() => setModalOpen(true)}
        >
          Add employee
        </Button>
      </Group>

      <Card withBorder p="lg" radius="md">
        <Group mb="md">
          <TextInput
            placeholder="Search by name or email…"
            leftSection={<IconSearch size={14} />}
            value={search}
            onChange={(e) => setSearch(e.currentTarget.value)}
            w={300}
          />
        </Group>

        {loading ? (
          <Stack gap="xs">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} height={56} />
            ))}
          </Stack>
        ) : filtered.length === 0 ? (
          <Text c="dimmed" ta="center" py="xl">
            {search ? "No employees match your search." : "No employees yet. Add one to get started."}
          </Text>
        ) : (
          <Table highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Name</Table.Th>
                <Table.Th>Department</Table.Th>
                <Table.Th>Job Title</Table.Th>
                <Table.Th>Role</Table.Th>
                <Table.Th>Start Date</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th />
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {filtered.map((e) => (
                <Table.Tr key={e.id}>
                  <Table.Td>
                    <Group gap="sm">
                      <Avatar size="sm" radius="xl" color="brand">
                        {e.first_name[0]}{e.last_name[0]}
                      </Avatar>
                      <div>
                        <Text size="sm" fw={500}>{e.full_name}</Text>
                        <Text size="xs" c="dimmed">{e.email}</Text>
                      </div>
                    </Group>
                  </Table.Td>
                  <Table.Td>{e.department?.name ?? "—"}</Table.Td>
                  <Table.Td>{e.job_title || "—"}</Table.Td>
                  <Table.Td>
                    <Badge
                      variant="light"
                      color={
                        e.role === "admin"
                          ? "red"
                          : e.role === "manager"
                          ? "blue"
                          : "gray"
                      }
                    >
                      {e.role}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    {e.start_date
                      ? dayjs(e.start_date).format("DD MMM YYYY")
                      : "—"}
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      color={e.is_active ? "green" : "gray"}
                      variant="dot"
                    >
                      {e.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    {e.is_active && (
                      <Tooltip label="Deactivate">
                        <ActionIcon
                          variant="subtle"
                          color="red"
                          size="sm"
                          onClick={() => deactivate(e.id)}
                        >
                          <IconTrash size={14} />
                        </ActionIcon>
                      </Tooltip>
                    )}
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Card>

      {/* Add Employee Modal */}
      <Modal
        opened={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Employee"
        size="md"
      >
        <form onSubmit={form.onSubmit(handleAddEmployee)}>
          <Stack>
            <Group grow>
              <TextInput label="First name" required {...form.getInputProps("first_name")} />
              <TextInput label="Last name" required {...form.getInputProps("last_name")} />
            </Group>
            <TextInput label="Email" required {...form.getInputProps("email")} />
            <TextInput label="Job title" {...form.getInputProps("job_title")} />
            <Select
              label="Department"
              data={departments.map((d) => ({ value: d.id, label: d.name }))}
              clearable
              {...form.getInputProps("department_id")}
            />
            <Select
              label="Role"
              data={[
                { value: "employee", label: "Employee" },
                { value: "manager", label: "Manager" },
                { value: "admin", label: "Admin" },
              ]}
              {...form.getInputProps("role")}
            />
            <TextInput
              label="Start date"
              type="date"
              {...form.getInputProps("start_date")}
            />
            <Group justify="flex-end" mt="sm">
              <Button variant="subtle" onClick={() => setModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={submitting}>
                Add & send invite
              </Button>
            </Group>
          </Stack>
        </form>
      </Modal>
    </Stack>
  );
}
