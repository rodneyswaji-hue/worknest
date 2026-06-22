"use client";

import { useState } from "react";
import {
  Button,
  Card,
  Group,
  PasswordInput,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { useForm } from "@mantine/form";
import { notifications } from "@mantine/notifications";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import { User } from "@/types";

export default function ProfilePage() {
  const { user, setUser } = useAuth();
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const profileForm = useForm({
    initialValues: {
      first_name: user?.employee?.first_name ?? "",
      last_name: user?.employee?.last_name ?? "",
      job_title: user?.employee?.job_title ?? "",
    },
    validate: {
      first_name: (v) => (v.trim() ? null : "Required"),
      last_name: (v) => (v.trim() ? null : "Required"),
    },
  });

  const passwordForm = useForm({
    initialValues: {
      current_password: "",
      password: "",
      password_confirmation: "",
    },
    validate: {
      current_password: (v) => (v ? null : "Required"),
      password: (v) => (v.length >= 8 ? null : "Min 8 characters"),
      password_confirmation: (v, values) =>
        v === values.password ? null : "Passwords do not match",
    },
  });

  async function handleProfile(values: typeof profileForm.values) {
    setSavingProfile(true);
    try {
      const { data } = await api.put<User>("/auth/profile", values);
      setUser(data);
      notifications.show({ color: "green", message: "Profile updated." });
    } catch {
      notifications.show({ color: "red", message: "Failed to update profile." });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handlePassword(values: typeof passwordForm.values) {
    setSavingPassword(true);
    try {
      await api.post("/auth/change-password", values);
      notifications.show({ color: "green", message: "Password changed." });
      passwordForm.reset();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? "Failed to change password.";
      notifications.show({ color: "red", message: msg });
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <Stack gap="xl" maw={760}>
      <Title order={2}>My Profile</Title>

      <SimpleGrid cols={{ base: 1, md: 2 }} spacing="lg">
        <Card withBorder p="lg" radius="md">
          <Text fw={600} mb="md">
            Personal details
          </Text>
          <form onSubmit={profileForm.onSubmit(handleProfile)}>
            <Stack>
              <TextInput
                label="First name"
                required
                {...profileForm.getInputProps("first_name")}
              />
              <TextInput
                label="Last name"
                required
                {...profileForm.getInputProps("last_name")}
              />
              <TextInput
                label="Job title"
                placeholder="e.g. Product Designer"
                {...profileForm.getInputProps("job_title")}
              />
              <TextInput
                label="Email"
                value={user?.email ?? ""}
                disabled
                description="Contact your admin to change your email."
              />
              <Group justify="flex-end">
                <Button type="submit" loading={savingProfile}>
                  Save changes
                </Button>
              </Group>
            </Stack>
          </form>
        </Card>

        <Card withBorder p="lg" radius="md">
          <Text fw={600} mb="md">
            Change password
          </Text>
          <form onSubmit={passwordForm.onSubmit(handlePassword)}>
            <Stack>
              <PasswordInput
                label="Current password"
                required
                {...passwordForm.getInputProps("current_password")}
              />
              <PasswordInput
                label="New password"
                required
                {...passwordForm.getInputProps("password")}
              />
              <PasswordInput
                label="Confirm new password"
                required
                {...passwordForm.getInputProps("password_confirmation")}
              />
              <Group justify="flex-end">
                <Button type="submit" loading={savingPassword}>
                  Update password
                </Button>
              </Group>
            </Stack>
          </form>
        </Card>
      </SimpleGrid>
    </Stack>
  );
}
