import { redirect } from "next/navigation";
import ShopAnalyticsDashboard from "@/components/analytics/ShopAnalyticsDashboard";
import { ShopOrganizationPicker } from "@/components/shop/ShopOrganizationPicker";
import { getCurrentSession, getWorkspaceHomePath } from "@/lib/auth/access";
import { database } from "@/lib/auth";
import { getShopAccess } from "@/lib/shop/access";
import { getShopAnalyticsData } from "@/lib/shop/repository";
import { AuthRole } from "@/typing";

type ShopAnalyticsPageProps = {
  searchParams: Promise<{ organizationId?: string | string[] }>;
};

type OrganizationOption = { id: string; name: string };

export default async function ShopAnalyticsPage({
  searchParams,
}: ShopAnalyticsPageProps) {
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");

  const search = await searchParams;
  const requestedOrganizationId = Array.isArray(search.organizationId)
    ? search.organizationId[0]
    : search.organizationId;
  const isSystemAdmin = session.user.role === AuthRole.ADMIN;

  if (isSystemAdmin) {
    const organizations: OrganizationOption[] = await database
      .collection<OrganizationOption>("organization")
      .find({}, { projection: { id: 1, name: 1 } })
      .sort({ name: 1 })
      .toArray();
    const selected = organizations.find(
      (organization) => organization.id === requestedOrganizationId,
    );
    if (!selected) {
      return (
        <ShopOrganizationPicker
          organizations={organizations}
          selectedOrganizationId={requestedOrganizationId}
        />
      );
    }
  }

  const access = await getShopAccess(
    isSystemAdmin ? requestedOrganizationId : undefined,
  );
  if (!access) redirect(await getWorkspaceHomePath());

  const analytics = await getShopAnalyticsData(
    access.organizationId,
    access.organizationName,
    "month",
  );
  return (
    <>
      {isSystemAdmin && (
        <ShopOrganizationPicker
          organizations={await database
            .collection<OrganizationOption>("organization")
            .find({}, { projection: { id: 1, name: 1 } })
            .sort({ name: 1 })
            .toArray()}
          selectedOrganizationId={access.organizationId}
        />
      )}
      <ShopAnalyticsDashboard
        data={analytics}
        organizationId={access.organizationId}
      />
    </>
  );
}
