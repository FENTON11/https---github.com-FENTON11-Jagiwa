import { getWorkspaceHomePath } from "@/lib/auth/access";
import { redirect } from "next/navigation";

export default async function WorkspacePage() {
  redirect(await getWorkspaceHomePath());
}
