import { requireUserRoles } from "@/lib/auth/access";
import { UserRole } from "@/typing";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requireUserRoles([UserRole.SHOP_ATTENDANT]);
  return (
    <main className="w-full">
      <div className="px-4">{children}</div>
    </main>
  );
}
