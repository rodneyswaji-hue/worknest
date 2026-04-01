"use client";

import { useState, useEffect } from "react";
import {
  Card,
  Group,
  Stack,
  Text,
  Title,
  Badge,
  Skeleton,
  ActionIcon,
} from "@mantine/core";
import { IconChevronLeft, IconChevronRight } from "@tabler/icons-react";
import api from "@/lib/api";
import { CalendarEntry } from "@/types";
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";

dayjs.extend(isBetween);

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default function CalendarPage() {
  const [month, setMonth] = useState(dayjs().startOf("month"));
  const [entries, setEntries] = useState<CalendarEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get<CalendarEntry[]>("/calendar", {
        params: {
          from: month.format("YYYY-MM-DD"),
          to: month.endOf("month").format("YYYY-MM-DD"),
        },
      })
      .then(({ data }) => setEntries(data))
      .finally(() => setLoading(false));
  }, [month]);

  // Build calendar grid
  const startDow = month.day() === 0 ? 6 : month.day() - 1; // 0=Mon
  const daysInMonth = month.daysInMonth();
  const cells: (number | null)[] = [
    ...Array.from({ length: startDow }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  function entriesForDay(day: number) {
    const d = month.date(day);
    return entries.filter((e) =>
      d.isBetween(dayjs(e.start_date).subtract(1, "day"), dayjs(e.end_date).add(1, "day"))
    );
  }

  return (
    <Stack gap="xl">
      <Title order={2}>Team Calendar</Title>

      <Card withBorder p="lg" radius="md">
        {/* Month nav */}
        <Group justify="space-between" mb="lg">
          <ActionIcon
            variant="subtle"
            onClick={() => setMonth((m) => m.subtract(1, "month"))}
          >
            <IconChevronLeft size={18} />
          </ActionIcon>
          <Text fw={600} size="lg">
            {month.format("MMMM YYYY")}
          </Text>
          <ActionIcon
            variant="subtle"
            onClick={() => setMonth((m) => m.add(1, "month"))}
          >
            <IconChevronRight size={18} />
          </ActionIcon>
        </Group>

        {/* Day headers */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(7, 1fr)",
            gap: 2,
            marginBottom: 4,
          }}
        >
          {WEEKDAYS.map((d) => (
            <Text
              key={d}
              size="xs"
              fw={600}
              c="dimmed"
              ta="center"
              py={4}
            >
              {d}
            </Text>
          ))}
        </div>

        {/* Calendar grid */}
        {loading ? (
          <Skeleton height={320} radius="md" />
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(7, 1fr)",
              gap: 2,
            }}
          >
            {cells.map((day, i) => {
              const isToday =
                day !== null &&
                month.date(day).isSame(dayjs(), "day");
              const dayEntries = day !== null ? entriesForDay(day) : [];

              return (
                <div
                  key={i}
                  style={{
                    minHeight: 80,
                    borderRadius: 6,
                    background: day
                      ? isToday
                        ? "var(--mantine-color-brand-0)"
                        : "var(--mantine-color-gray-0)"
                      : "transparent",
                    padding: "6px 4px",
                    border: isToday
                      ? "2px solid var(--mantine-color-brand-4)"
                      : "1px solid transparent",
                  }}
                >
                  {day && (
                    <>
                      <Text
                        size="xs"
                        fw={isToday ? 700 : 400}
                        c={isToday ? "brand" : undefined}
                        mb={2}
                      >
                        {day}
                      </Text>
                      <Stack gap={2}>
                        {dayEntries.slice(0, 2).map((e, j) => (
                          <Badge
                            key={j}
                            size="xs"
                            radius="sm"
                            style={{
                              background: e.leave_type.color + "33",
                              color: e.leave_type.color,
                              border: `1px solid ${e.leave_type.color}55`,
                              width: "100%",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {e.employee.first_name}
                          </Badge>
                        ))}
                        {dayEntries.length > 2 && (
                          <Text size="xs" c="dimmed">
                            +{dayEntries.length - 2} more
                          </Text>
                        )}
                      </Stack>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Legend */}
        {entries.length > 0 && (
          <Group mt="lg" gap="md" wrap="wrap">
            {Array.from(
              new Map(
                entries.map((e) => [e.leave_type.id, e.leave_type])
              ).values()
            ).map((lt) => (
              <Group key={lt.id} gap={6}>
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: "50%",
                    background: lt.color,
                  }}
                />
                <Text size="xs">{lt.name}</Text>
              </Group>
            ))}
          </Group>
        )}
      </Card>
    </Stack>
  );
}
