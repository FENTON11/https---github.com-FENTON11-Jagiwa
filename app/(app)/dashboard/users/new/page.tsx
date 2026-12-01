import { CreateOrganizationUserForm } from "@/components/user/CreateOrganizationUserForm";
import {
  getActiveOrganizationContext,
  requireDashboardAccess,
} from "@/lib/auth/access";
import { dashboardOrganizationRoles } from "@/lib/roles";
import { redirect } from "next/navigation";

export default async function NewOrganizationUserPage() {
  const session = await requireDashboardAccess();
  const organizationContext = await getActiveOrganizationContext(session);

  if (
    !organizationContext ||
    !dashboardOrganizationRoles.includes(organizationContext.role)
  ) {
    redirect("/dashboard/users");
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6 py-6">
      <header>
        <h1 className="text-2xl font-semibold">Add organization user</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Create credentials and assign an organization-specific role.
        </p>
      </header>
      <CreateOrganizationUserForm />
    </section>
  );
}
