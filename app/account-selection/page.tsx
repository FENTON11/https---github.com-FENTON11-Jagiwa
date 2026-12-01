import { AccountSelection } from "@/components/auth/AccountSelection";
import { getCurrentSession } from "@/lib/auth/access";
import { getAccountTypeHomePath, normalizeAccountType } from "@/lib/roles";
import { redirect } from "next/navigation";
import { AccountType } from "@/typing";

export default async function AccountSelectionPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/sign-in");
  }

  const accountType = normalizeAccountType(session.user.accountType);
  if (accountType !== AccountType.UNKNOWN) {
    redirect(getAccountTypeHomePath(accountType));
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12 text-foreground">
      <AccountSelection name={session.user.name || ""} />
    </main>
  );
}
