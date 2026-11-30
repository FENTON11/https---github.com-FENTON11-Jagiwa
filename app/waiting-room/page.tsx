import { WaitingRoomMotion } from "@/components/auth/WaitingRoomMotion";
import { getCurrentSession } from "@/lib/auth/access";
import { getRoleHomePath, isPendingUserRole } from "@/lib/roles";
import { redirect } from "next/navigation";

export default async function WaitingRoomPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/sign-in");
  }

  if (!isPendingUserRole(session.user.role)) {
    redirect(getRoleHomePath(session.user.role));
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12 text-foreground">
      <WaitingRoomMotion name={session.user.name || ""} />
    </main>
  );
}
