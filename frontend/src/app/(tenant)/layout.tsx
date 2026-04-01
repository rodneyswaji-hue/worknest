"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppShell, LoadingOverlay } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { NavSidebar } from "@/components/layout/NavSidebar";
import { TopHeader } from "@/components/layout/TopHeader";

function TenantShell({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [opened, { toggle }] = useDisclosure();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) return <LoadingOverlay visible />;
  if (!user) return null;

  return (
    <AppShell
      header={{ height: 60 }}
      navbar={{ width: 240, breakpoint: "sm", collapsed: { mobile: !opened } }}
      padding="md"
    >
      <AppShell.Header>
        <TopHeader opened={opened} toggle={toggle} />
      </AppShell.Header>
      <AppShell.Navbar>
        <NavSidebar role={user.role} />
      </AppShell.Navbar>
      <AppShell.Main>{children}</AppShell.Main>
    </AppShell>
  );
}

export default function TenantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <TenantShell>{children}</TenantShell>
    </AuthProvider>
  );
}
