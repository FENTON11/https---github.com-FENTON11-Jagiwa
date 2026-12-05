import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentSession, getWorkspaceHomePath } from "@/lib/auth/access";
import { getShopAccess } from "@/lib/shop/access";
import { getShopDashboardData } from "@/lib/shop/repository";
import { AuthRole } from "@/typing";
import { database } from "@/lib/auth";
import ShopDashboardClient from "./ShopDashboardClient";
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
      <AdminOrganizationPicker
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
        <AdminOrganizationPicker
          organizations={organizations}
          selectedOrganizationId={access.organizationId}
        />
      )}
      <ShopDashboardClient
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

function AdminOrganizationPicker({
  organizations,
  selectedOrganizationId,
}: {
  organizations: OrganizationOption[];
  selectedOrganizationId?: string;
}) {
  return (
    <section className="mx-auto mt-5 flex max-w-[1500px] flex-wrap items-end justify-between gap-4 rounded-xl border bg-card p-4">
      <div>
        <h1 className="font-semibold">Shop organization</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Select an organization to view its shop workspace.
        </p>
      </div>
      {organizations.length > 0 ? (
        <form action="/shop" method="get" className="flex flex-wrap gap-2">
          <select
            aria-label="Shop organization"
            name="organizationId"
            defaultValue={selectedOrganizationId ?? ""}
            required
            className="min-w-56 rounded-md border bg-background px-3 py-2 text-sm"
          >
            <option value="" disabled>
              Choose an organization
            </option>
            {organizations.map((organization) => (
              <option key={organization.id} value={organization.id}>
                {organization.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Open shop
          </button>
        </form>
      ) : (
        <p className="text-sm text-muted-foreground">
          No organizations are available.
        </p>
      )}
    </section>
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
