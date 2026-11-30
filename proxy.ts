import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "./lib/auth";
import {
  dashboardRoles,
  getRoleHomePath,
  isPendingUserRole,
  normalizeUserRole,
} from "./lib/roles";

export async function proxy(request: NextRequest) {
  const session = await auth.api.getSession({
    // This endpoint requires session cookies.
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.redirect(new URL("/sign-in", request.url));
  }

  const role = normalizeUserRole(session.user.role);
  if (isPendingUserRole(role)) {
    return NextResponse.redirect(new URL("/waiting-room", request.url));
  }

  if (!dashboardRoles.includes(role)) {
    return NextResponse.redirect(new URL(getRoleHomePath(role), request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/dashboard/:path*",
};
