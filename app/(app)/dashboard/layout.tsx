import { requireUserRoles } from "@/lib/auth/access";
import { dashboardRoles } from "@/lib/roles";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireUserRoles(dashboardRoles);
  return children;
}
