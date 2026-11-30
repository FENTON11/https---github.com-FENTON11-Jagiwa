import { getCurrentSession } from "@/lib/auth/access";
import { getRoleHomePath } from "@/lib/roles";
import { redirect } from "next/navigation";

export default async function WorkspacePage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/sign-in");
  }

  redirect(getRoleHomePath(session.user.role));
}
