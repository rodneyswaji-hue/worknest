"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Center, Stack, Text, Title, ThemeIcon } from "@mantine/core";
import { IconCircleCheck } from "@tabler/icons-react";

export default function BillingSuccessPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => router.push("/dashboard"), 3000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <Center mih="60vh">
      <Stack align="center" gap="md">
        <ThemeIcon size={80} radius="xl" color="green" variant="light">
          <IconCircleCheck size={40} />
        </ThemeIcon>
        <Title order={2} ta="center">
          Subscription activated!
        </Title>
        <Text c="dimmed" ta="center">
          Thank you for upgrading WorkNest. Redirecting you to the dashboard…
        </Text>
      </Stack>
    </Center>
  );
}
