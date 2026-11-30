import DashboardSidebar from "@/components/nav/DashboardSidebar";
import Navbar from "@/components/nav/DashboardTopnav";
import { SidebarProvider } from "@/components/ui/sidebar";
import { cookies } from "next/headers";
import { requireUserRoles } from "@/lib/auth/access";
import { dashboardRoles, invitationRoles } from "@/lib/roles";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireUserRoles([...dashboardRoles, ...invitationRoles]);
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value === "true";
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <DashboardSidebar />
      <main className="w-full">
        <Navbar />
        <div className="px-4">{children}</div>
      </main>
    </SidebarProvider>
  );
}
