"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Anchor,
  Button,
  Center,
  Container,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { login } from "@/lib/auth";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [loading, setLoading] = useState(false);

  const form = useForm({
    initialValues: { email: "", password: "" },
    validate: {
      email: (v) => (/\S+@\S+\.\S+/.test(v) ? null : "Invalid email"),
      password: (v) => (v.length < 6 ? "Password too short" : null),
    },
  });

  async function handleSubmit(values: { email: string; password: string }) {
    setLoading(true);
    try {
      const user = await login(values.email, values.password);
      setUser(user);
      router.push("/dashboard");
    } catch {
      notifications.show({
        color: "red",
        title: "Login failed",
        message: "Invalid email or password.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Center mih="100vh" bg="gray.0">
      <Container size={440} w="100%">
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <div style={{ overflow: "hidden", height: 90 }}>
            <img
              src="/worknest logo.png"
              alt="WorkNest"
              style={{ height: 113, marginTop: -13, display: "block", objectFit: "contain", mixBlendMode: "multiply" }}
            />
          </div>
        </div>
        <Title order={2} ta="center" mb="xl" fw={600}>
          Sign in to your workspace
        </Title>
        <Paper radius="md" p="xl" withBorder>
          <form onSubmit={form.onSubmit(handleSubmit)}>
            <Stack>
              <TextInput
                label="Work email"
                placeholder="you@company.com"
                required
                {...form.getInputProps("email")}
              />
              <PasswordInput
                label="Password"
                placeholder="Your password"
                required
                {...form.getInputProps("password")}
              />
              <Button type="submit" fullWidth loading={loading}>
                Sign in
              </Button>
            </Stack>
          </form>
        </Paper>
        <Text ta="center" mt="md" size="sm" c="dimmed">
          Don&apos;t have a workspace?{" "}
          <Anchor component={Link} href="/register">
            Create one free
          </Anchor>
        </Text>
      </Container>
    </Center>
  );
}
