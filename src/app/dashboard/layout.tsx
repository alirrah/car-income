import { requireSession } from "@/lib/permissions";
import { AppShell } from "@/components/layout/app-shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSession();

  return (
    <AppShell
      userName={session.user.name ?? session.user.username}
      permissions={session.user.permissions}
    >
      {children}
    </AppShell>
  );
}
