"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Anchor,
  Button,
  Center,
  Container,
  Divider,
  Paper,
  PasswordInput,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import api from "@/lib/api";

interface RegisterForm {
  company_name: string;
  slug: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  password_confirmation: string;
}

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const form = useForm<RegisterForm>({
    initialValues: {
      company_name: "",
      slug: "",
      first_name: "",
      last_name: "",
      email: "",
      password: "",
      password_confirmation: "",
    },
    validate: {
      company_name: (v) => (v.trim().length < 2 ? "Required" : null),
      slug: (v) =>
        /^[a-z0-9-]{2,}$/.test(v)
          ? null
          : "Lowercase letters, numbers and hyphens only",
      first_name: (v) => (v.trim() ? null : "Required"),
      last_name: (v) => (v.trim() ? null : "Required"),
      email: (v) => (/\S+@\S+\.\S+/.test(v) ? null : "Invalid email"),
      password: (v) => (v.length >= 8 ? null : "Min 8 characters"),
      password_confirmation: (v, values) =>
        v === values.password ? null : "Passwords do not match",
    },
  });

  function slugify(name: string) {
    return name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
  }

  async function handleSubmit(values: RegisterForm) {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/register", values);
      localStorage.setItem("worknest_token", data.token);
      const subdomain = values.slug;
      const domain = process.env.NEXT_PUBLIC_APP_DOMAIN ?? "localhost";
      window.location.href = `http://${subdomain}.${domain}:3000/dashboard`;
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Registration failed. Please try again.";
      notifications.show({ color: "red", title: "Error", message: msg });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Center mih="100vh" bg="gray.0">
      <Container size={520} w="100%" py="xl">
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
          Create your workspace
        </Title>
        <Paper radius="md" p="xl" withBorder>
          <form onSubmit={form.onSubmit(handleSubmit)}>
            <Stack>
              <Text fw={500} size="sm" c="dimmed">
                Company details
              </Text>
              <TextInput
                label="Company name"
                placeholder="Acme Corp"
                required
                {...form.getInputProps("company_name")}
                onChange={(e) => {
                  form.setFieldValue("company_name", e.currentTarget.value);
                  if (!form.isDirty("slug")) {
                    form.setFieldValue(
                      "slug",
                      slugify(e.currentTarget.value)
                    );
                  }
                }}
              />
              <TextInput
                label="Workspace URL"
                placeholder="acme"
                description={`Your workspace: ${form.values.slug || "acme"}.worknest.app`}
                required
                leftSection={<Text size="sm" c="dimmed">worknest.app/</Text>}
                {...form.getInputProps("slug")}
              />

              <Divider my="xs" />
              <Text fw={500} size="sm" c="dimmed">
                Admin account
              </Text>
              <TextInput
                label="First name"
                required
                {...form.getInputProps("first_name")}
              />
              <TextInput
                label="Last name"
                required
                {...form.getInputProps("last_name")}
              />
              <TextInput
                label="Work email"
                placeholder="you@company.com"
                required
                {...form.getInputProps("email")}
              />
              <PasswordInput
                label="Password"
                required
                {...form.getInputProps("password")}
              />
              <PasswordInput
                label="Confirm password"
                required
                {...form.getInputProps("password_confirmation")}
              />

              <Button type="submit" fullWidth loading={loading} mt="xs">
                Create workspace & start trial
              </Button>
            </Stack>
          </form>
        </Paper>
        <Text ta="center" mt="md" size="sm" c="dimmed">
          Already have a workspace?{" "}
          <Anchor component={Link} href="/login">
            Sign in
          </Anchor>
        </Text>
      </Container>
    </Center>
  );
}
