import DashboardSidebar from "@/components/nav/DashboardSidebar";
import Navbar from "@/components/nav/DashboardTopnav";
import { SidebarProvider } from "@/components/ui/sidebar";
import { cookies } from "next/headers";
import {
  getActiveOrganizationContext,
  requireWorkspaceAccess,
} from "@/lib/auth/access";
import { normalizeAccountType } from "@/lib/roles";
import { AccountType, AuthRole } from "@/typing";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await requireWorkspaceAccess();
  const organizationContext =
    session.user.role === AuthRole.ADMIN
      ? null
      : await getActiveOrganizationContext(session);
  const workspaceRole =
    organizationContext?.role ??
    normalizeAccountType(session.user.accountType);
  const canCreateOrganization =
    normalizeAccountType(session.user.accountType) === AccountType.OWNER;
  const organizations =
    organizationContext?.organizations.map(({ id, name }) => ({ id, name })) ??
    [];
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <DashboardSidebar
        workspaceRole={
          workspaceRole === AccountType.UNKNOWN
            ? AccountType.USER
            : workspaceRole
        }
        organizationName={organizationContext?.organization.name}
        organizations={organizations}
        activeOrganizationId={organizationContext?.organizationId}
        canCreateOrganization={canCreateOrganization}
      />
      <main className="w-full">
        <Navbar
          user={{
            name: session.user.name,
            email: session.user.email,
            image: session.user.image ?? null,
            role:
              organizationContext?.role ??
              normalizeAccountType(session.user.accountType),
          }}
        />
        <div className="px-4">{children}</div>
      </main>
    </SidebarProvider>
  );
}
