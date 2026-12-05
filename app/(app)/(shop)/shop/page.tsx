import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentSession, getWorkspaceHomePath } from "@/lib/auth/access";
import { getShopAccess } from "@/lib/shop/access";
import { getShopDashboardData } from "@/lib/shop/repository";
import { AuthRole } from "@/typing";
import { database } from "@/lib/auth";
import ShopDashboard from "@/components/shop/ShopDashboard";
import { ShopOrganizationPicker } from "@/components/shop/ShopOrganizationPicker";
import { ShopDashboardSkeleton } from "@/components/shop/ShopDashboardSkeleton";

type ShopPageProps = {
  searchParams: Promise<{ organizationId?: string | string[] }>;
};

type OrganizationOption = { id: string; name: string };

export default function ShopPage({ searchParams }: ShopPageProps) {
  return (
    <Suspense fallback={<ShopDashboardSkeleton />}>
      <ShopWorkspace searchParams={searchParams} />
    </Suspense>
  );
}

async function ShopWorkspace({ searchParams }: ShopPageProps) {
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");

  const isSystemAdmin = session.user.role === AuthRole.ADMIN;
  const search = await searchParams;
  const requestedOrganizationId = Array.isArray(search.organizationId)
    ? search.organizationId[0]
    : search.organizationId;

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
      <ShopOrganizationPicker
        organizations={organizations}
        selectedOrganizationId={requestedOrganizationId}
      />
    );
  }

  const access = await getShopAccess(
    isSystemAdmin ? selectedOrganization?.id : undefined,
  );
  if (!access) {
    redirect(await getWorkspaceHomePath());
  }

  const { dayStart, dayEnd } = getNaroirobiDateRange(new Date());
  const dashboard = await getShopDashboardData(
    access.organizationId,
    dayStart,
    dayEnd,
  );

  return (
    <>
      {isSystemAdmin && (
        <ShopOrganizationPicker
          key={access.organizationId}
          organizations={organizations}
          selectedOrganizationId={access.organizationId}
        />
      )}
      <ShopDashboard
        key={access.organizationId}
        initialProducts={dashboard.products}
        initialSales={dashboard.sales}
        initialSummary={dashboard.summary}
        organizationId={isSystemAdmin ? access.organizationId : undefined}
        organizationName={access.organizationName}
        cashier={access.attendant}
      />
    </>
  );
}

function getNaroirobiDateRange(date: Date) {
  const dateParts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const localDate = `${dateParts.find((part) => part.type === "year")?.value}-${dateParts.find((part) => part.type === "month")?.value}-${dateParts.find((part) => part.type === "day")?.value}`;
  const dayStart = new Date(`${localDate}T00:00:00+03:00`);
  return {
    dayStart,
    dayEnd: new Date(dayStart.getTime() + 24 * 60 * 60 * 1000),
  };
}
