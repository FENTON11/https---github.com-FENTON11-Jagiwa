import { requireOrganizationRoles } from "@/lib/auth/access";
import { AccountType } from "@/typing";

export default async function GamingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireOrganizationRoles([AccountType.GAMER]);
  return (
    <main className="w-full">
      <div className="px-4">{children}</div>
    </main>
  );
}
