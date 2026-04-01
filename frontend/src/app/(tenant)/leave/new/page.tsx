"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  Group,
  NumberInput,
  Select,
  Skeleton,
  Stack,
  Textarea,
  Title,
  Text,
  Alert,
} from "@mantine/core";
import { DatePickerInput } from "@mantine/dates";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { IconAlertCircle } from "@tabler/icons-react";
import api from "@/lib/api";
import { LeaveType, LeaveBalance } from "@/types";
import dayjs from "dayjs";

export default function NewLeavePage() {
  const router = useRouter();
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [balances, setBalances] = useState<LeaveBalance[]>([]);
  const [loading, setLoading] = useState(false);
  const [daysRequested, setDaysRequested] = useState(0);

  useEffect(() => {
    Promise.all([
      api.get<LeaveType[]>("/leave-types"),
      api.get<LeaveBalance[]>("/dashboard/balances"),
    ]).then(([typesRes, balancesRes]) => {
      setLeaveTypes(typesRes.data);
      setBalances(balancesRes.data);
    });
  }, []);

  const form = useForm({
    initialValues: {
      leave_type_id: "",
      date_range: [null, null] as [Date | null, Date | null],
      reason: "",
    },
    validate: {
      leave_type_id: (v) => (v ? null : "Select a leave type"),
      date_range: (v) =>
        v[0] && v[1] ? null : "Select start and end date",
    },
  });

  useEffect(() => {
    const [start, end] = form.values.date_range;
    if (start && end) {
      let days = 0;
      let cur = dayjs(start);
      while (cur.isBefore(dayjs(end).add(1, "day"))) {
        if (cur.day() !== 0 && cur.day() !== 6) days++;
        cur = cur.add(1, "day");
      }
      setDaysRequested(days);
    } else {
      setDaysRequested(0);
    }
  }, [form.values.date_range]);

  const selectedBalance = balances.find(
    (b) => b.leave_type.id === form.values.leave_type_id
  );

  const insufficient =
    selectedBalance && daysRequested > selectedBalance.remaining_days;

  async function handleSubmit(values: typeof form.values) {
    if (!values.date_range[0] || !values.date_range[1]) return;
    setLoading(true);
    try {
      await api.post("/leave-requests", {
        leave_type_id: values.leave_type_id,
        start_date: dayjs(values.date_range[0]).format("YYYY-MM-DD"),
        end_date: dayjs(values.date_range[1]).format("YYYY-MM-DD"),
        reason: values.reason,
      });
      notifications.show({
        color: "green",
        title: "Request submitted",
        message: "Your leave request is pending approval.",
      });
      router.push("/leave");
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to submit request.";
      notifications.show({ color: "red", message: msg });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Stack gap="xl" maw={600}>
      <Title order={2}>New Leave Request</Title>
      <Card withBorder p="xl" radius="md">
        <form onSubmit={form.onSubmit(handleSubmit)}>
          <Stack gap="md">
            <Select
              label="Leave type"
              placeholder="Select type"
              required
              data={leaveTypes.map((lt) => ({
                value: lt.id,
                label: lt.name,
              }))}
              {...form.getInputProps("leave_type_id")}
            />

            {selectedBalance && (
              <Text size="sm" c="dimmed">
                Balance:{" "}
                <Text span fw={600} c={insufficient ? "red" : "green"}>
                  {selectedBalance.remaining_days} days remaining
                </Text>
              </Text>
            )}

            <DatePickerInput
              type="range"
              label="Leave dates"
              placeholder="Pick start and end date"
              required
              minDate={new Date()}
              excludeDate={(date) =>
                dayjs(date).day() === 0 || dayjs(date).day() === 6
              }
              {...form.getInputProps("date_range")}
            />

            {daysRequested > 0 && (
              <Text size="sm">
                Working days requested:{" "}
                <Text span fw={700}>
                  {daysRequested}
                </Text>
              </Text>
            )}

            {insufficient && (
              <Alert
                color="red"
                icon={<IconAlertCircle size={16} />}
                title="Insufficient balance"
              >
                You only have {selectedBalance!.remaining_days} days remaining
                but requested {daysRequested} days.
              </Alert>
            )}

            <Textarea
              label="Reason (optional)"
              placeholder="Add a note for your manager…"
              rows={3}
              {...form.getInputProps("reason")}
            />

            <Group justify="flex-end" mt="sm">
              <Button variant="subtle" onClick={() => router.push("/leave")}>
                Cancel
              </Button>
              <Button
                type="submit"
                loading={loading}
                disabled={!!insufficient}
              >
                Submit request
              </Button>
            </Group>
          </Stack>
        </form>
      </Card>
    </Stack>
  );
}
