import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthRole } from "@/typing";
import { getCurrentSession, getWorkspaceHomePath } from "@/lib/auth/access";
import { database } from "@/lib/auth";
import { getSecurityAccess } from "@/lib/security/access";
import { getSecurityDashboardData } from "@/lib/security/repository";
import {
  getNairobiDateKey,
  isValidDateKey,
} from "@/lib/security/time";
import SecurityDashboard from "@/components/security/SecurityDashboard";
import { SecurityDashboardSkeleton } from "@/components/security/SecurityDashboardSkeleton";
import { SecurityOrganizationPicker } from "@/components/security/SecurityOrganizationPicker";

type SecurityPageProps = {
  searchParams: Promise<{
    organizationId?: string | string[];
    gateDate?: string | string[];
    shiftDate?: string | string[];
  }>;
};

type OrganizationOption = { id: string; name: string };

export default function SecurityPage({ searchParams }: SecurityPageProps) {
  return (
    <Suspense fallback={<SecurityDashboardSkeleton />}>
      <SecurityWorkspace searchParams={searchParams} />
    </Suspense>
  );
}

async function SecurityWorkspace({ searchParams }: SecurityPageProps) {
  const session = await getCurrentSession();
  if (!session) redirect("/sign-in");

  const search = await searchParams;
  const requestedOrganizationId = firstValue(search.organizationId);
  const requestedGateDate = firstValue(search.gateDate);
  const requestedShiftDate = firstValue(search.shiftDate);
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
      <SecurityOrganizationPicker
        organizations={organizations}
        selectedOrganizationId={requestedOrganizationId}
      />
    );
  }

  const access = await getSecurityAccess(
    isSystemAdmin ? selectedOrganization?.id : undefined,
  );
  if (!access) redirect(await getWorkspaceHomePath());

  const todayKey = getNairobiDateKey(new Date());
  const gateDateKey =
    requestedGateDate &&
    isValidDateKey(requestedGateDate) &&
    requestedGateDate <= todayKey
      ? requestedGateDate
      : todayKey;
  const shiftDateKey =
    requestedShiftDate && isValidDateKey(requestedShiftDate)
      ? requestedShiftDate
      : todayKey;
  const dashboard = await getSecurityDashboardData(
    access.organizationId,
    gateDateKey,
    shiftDateKey,
  );

  return (
    <>
      {isSystemAdmin && (
        <SecurityOrganizationPicker
          key={access.organizationId}
          organizations={organizations}
          selectedOrganizationId={access.organizationId}
        />
      )}
      <SecurityDashboard
        key={`${access.organizationId}-${gateDateKey}-${shiftDateKey}`}
        initialOfficers={dashboard.officers}
        initialGateLogs={dashboard.gateLogs}
        initialShifts={dashboard.shifts}
        organizationId={isSystemAdmin ? access.organizationId : undefined}
        organizationName={access.organizationName}
        user={access.user}
        gateDateKey={gateDateKey}
        shiftDateKey={shiftDateKey}
        todayKey={todayKey}
      />
    </>
  );
}

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}
