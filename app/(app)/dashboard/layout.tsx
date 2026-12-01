import { requireDashboardAccess } from "@/lib/auth/access";

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireDashboardAccess();
  return children;
}
