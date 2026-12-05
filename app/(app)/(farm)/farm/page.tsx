import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthRole } from "@/typing";
import { getCurrentSession, getWorkspaceHomePath } from "@/lib/auth/access";
import { database } from "@/lib/auth";
import { getFarmAccess } from "@/lib/farm/access";
import { getFarmDashboardData } from "@/lib/farm/repository";
import FarmDashboard from "@/components/farm/FarmDashboard";
import { FarmDashboardSkeleton } from "@/components/farm/FarmDashboardSkeleton";
import { FarmOrganizationPicker } from "@/components/farm/FarmOrganizationPicker";

type FarmPageProps = {
  searchParams: Promise<{
    organizationId?: string | string[];
    date?: string | string[];
  }>;
};

type OrganizationOption = { id: string; name: string };

export default function FarmPage({ searchParams }: FarmPageProps) {
  return (
    <Suspense fallback={<FarmDashboardSkeleton />}>
      <FarmWorkspace searchParams={searchParams} />
    </Suspense>
  );
}

async function FarmWorkspace({ searchParams }: FarmPageProps) {
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");

  const search = await searchParams;
  const requestedOrganizationId = firstValue(search.organizationId);
  const requestedDate = firstValue(search.date);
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
      <FarmOrganizationPicker
        organizations={organizations}
        selectedOrganizationId={requestedOrganizationId}
      />
    );
  }

  const access = await getFarmAccess(
    isSystemAdmin ? selectedOrganization?.id : undefined,
  );
  if (!access) redirect(await getWorkspaceHomePath());

  const todayKey = getNairobiDateKey(new Date());
  const dateKey =
    requestedDate &&
    isValidDateKey(requestedDate) &&
    requestedDate <= todayKey
      ? requestedDate
      : todayKey;
  const dashboard = await getFarmDashboardData(access.organizationId, dateKey);

  return (
    <>
      {isSystemAdmin && (
        <FarmOrganizationPicker
          key={access.organizationId}
          organizations={organizations}
          selectedOrganizationId={access.organizationId}
        />
      )}
      <FarmDashboard
        key={`${access.organizationId}-${dateKey}`}
        initialWorkers={dashboard.workers}
        initialAttendance={dashboard.attendance}
        initialRequests={dashboard.requests}
        organizationId={isSystemAdmin ? access.organizationId : undefined}
        organizationName={access.organizationName}
        user={access.user}
        dateKey={dateKey}
        todayKey={todayKey}
      />
    </>
  );
}

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

function isValidDateKey(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function getNairobiDateKey(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Nairobi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  return `${parts.find((part) => part.type === "year")?.value}-${parts.find((part) => part.type === "month")?.value}-${parts.find((part) => part.type === "day")?.value}`;
}
