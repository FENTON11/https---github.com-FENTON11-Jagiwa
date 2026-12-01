import DashboardSidebar from "@/components/nav/DashboardSidebar";
import Navbar from "@/components/nav/DashboardTopnav";
import { SidebarProvider } from "@/components/ui/sidebar";
import { cookies } from "next/headers";
import { requireWorkspaceAccess } from "@/lib/auth/access";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireWorkspaceAccess();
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
