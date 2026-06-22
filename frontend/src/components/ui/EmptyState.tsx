"use client";

import { Stack, Text, ThemeIcon } from "@mantine/core";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ElementType;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <Stack align="center" gap="sm" py={48}>
      <ThemeIcon size={56} radius="xl" variant="light" color="gray">
        <Icon size={28} />
      </ThemeIcon>
      <Text fw={600}>{title}</Text>
      {description && (
        <Text size="sm" c="dimmed" ta="center" maw={360}>
          {description}
        </Text>
      )}
      {action}
    </Stack>
  );
}
