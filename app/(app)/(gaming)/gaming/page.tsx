import { redirect } from "next/navigation";
import { AuthRole } from "@/typing";
import { getCurrentSession, getWorkspaceHomePath } from "@/lib/auth/access";
import { database } from "@/lib/auth";
import { getGamingAccess } from "@/lib/gaming/access";
import { getGamingDashboardData } from "@/lib/gaming/repository";
import GamingDashboard from "@/components/gaming/GamingDashboard";
import { GamingOrganizationPicker } from "@/components/gaming/GamingOrganizationPicker";

type GamingPageProps = {
  searchParams: Promise<{ organizationId?: string | string[] }>;
};

type OrganizationOption = { id: string; name: string };

export default async function GamingPage({ searchParams }: GamingPageProps) {
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");

  const search = await searchParams;
  const requestedOrganizationId = Array.isArray(search.organizationId)
    ? search.organizationId[0]
    : search.organizationId;
  const isSystemAdmin = session.user.role === AuthRole.ADMIN;
  const organizations: OrganizationOption[] = isSystemAdmin
    ? await database
        .collection<OrganizationOption>("organization")
        .find({}, { projection: { id: 1, name: 1 } })
        .sort({ name: 1 })
        .toArray()
    : [];
  const selectedOrganization = organizations.find(
    (organization) => organization.id === requestedOrganizationId,
  );

  if (isSystemAdmin && !selectedOrganization) {
    return (
      <GamingOrganizationPicker
        organizations={organizations}
        selectedOrganizationId={requestedOrganizationId}
      />
    );
  }

  const access = await getGamingAccess(
    isSystemAdmin ? selectedOrganization?.id : undefined,
  );
  if (!access) redirect(await getWorkspaceHomePath());

  const dashboard = await getGamingDashboardData(access.organizationId);

  return (
    <>
      {isSystemAdmin && (
        <GamingOrganizationPicker
          key={access.organizationId}
          organizations={organizations}
          selectedOrganizationId={access.organizationId}
        />
      )}
      <GamingDashboard
        key={access.organizationId}
        initialGames={dashboard.games}
        initialSessions={dashboard.sessions}
        organizationId={isSystemAdmin ? access.organizationId : undefined}
        organizationName={access.organizationName}
        user={access.user}
      />
    </>
  );
}
