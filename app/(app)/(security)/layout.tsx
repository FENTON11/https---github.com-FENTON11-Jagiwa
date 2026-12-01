import { requireOrganizationRoles } from "@/lib/auth/access";
import { AccountType } from "@/typing";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireOrganizationRoles([AccountType.SECURITY]);
  return (
    <main className="w-full">
      <div className="px-4">{children}</div>
    </main>
  );
}
