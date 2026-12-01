import { WaitingRoomMotion } from "@/components/auth/WaitingRoomMotion";
import { getCurrentSession, getWorkspaceHomePath } from "@/lib/auth/access";
import { redirect } from "next/navigation";

export default async function WaitingRoomPage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/sign-in");
  }

  const homePath = await getWorkspaceHomePath();
  if (homePath !== "/waiting-room") {
    redirect(homePath);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-12 text-foreground">
      <WaitingRoomMotion name={session.user.name || ""} />
    </main>
  );
}
