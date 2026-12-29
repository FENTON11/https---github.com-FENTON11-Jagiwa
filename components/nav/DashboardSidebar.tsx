"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Palette,
  Edit,
  Calendar,
  Kanban,
  LayoutDashboard,
  ShieldCheck,
  ShoppingBag,
  Tractor,
  Users,
  UserPlus,
  Gamepad2,
  Store,
  type LucideIcon,
  
} from "lucide-react";
import { AccountType } from "@/typing";
import { dashboardOrganizationRoles } from "@/lib/roles";
import { OrganizationSwitcher } from "@/components/nav/OrganizationSwitcher";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";

const dashboardNavigation = [
  {
    title: "Dashboard",
    items: [
      { title: "Overview", href: "/dashboard", icon: LayoutDashboard },
      { title: "Users", href: "/dashboard/users", icon: Users },
      { title: "Invites", href: "/dashboard/users/invites", icon: UserPlus },
    ],
  },
  {
    title: "Workspace",
    items: [
      { title: "Shop", href: "/shop", icon: ShoppingBag },
      { title: "Gaming", href: "/gaming", icon: Gamepad2 },
      { title: "Security", href: "/security", icon: ShieldCheck },
      { title: "Farm", href: "/farm", icon: Tractor },
    ],
  },
  {
    title:"APPS",
    items:[
      {title:"Calendar", href:"/calendar", icon:Calendar},
      {title:"Kanban", href:"/kanban", icon:Kanban},
      {title:"Editor", href:"/editor", icon:Edit},
      {title:"Color Picker", href:"/colorpicker", icon:Palette}
    ]
  },
  {
    title: "CHARTS",
    items: [
      { title: "Line", href: "/charts/line", icon: LayoutDashboard },
      { title: "Area", href: "/charts/area", icon: LayoutDashboard },
      { title: "Bar", href: "/charts/bar", icon: LayoutDashboard },
    ]
  }
];

const workspaceItemByRole: Partial<
  Record<AccountType, { title: string; href: string; icon: LucideIcon }>
> = {
  [AccountType.SHOP_ATTENDANT]: {
    title: "Shop",
    href: "/shop",
    icon: ShoppingBag,
  },
  [AccountType.GAMER]: {
    title: "Gaming",
    href: "/gaming",
    icon: Gamepad2,
  },
  [AccountType.SECURITY]: {
    title: "Security",
    href: "/security",
    icon: ShieldCheck,
  },
  [AccountType.FARM_SUPERVISOR]: {
    title: "Farm",
    href: "/farm",
    icon: Tractor,
  },
};

export default function DashboardSidebar({
  workspaceRole,
  organizationName,
  organizations,
  activeOrganizationId,
  canCreateOrganization,
}: {
  workspaceRole: AccountType;
  organizationName?: string;
  organizations: { id: string; name: string }[];
  activeOrganizationId?: string;
  canCreateOrganization: boolean;
}) {
  const pathname = usePathname();
  const { setOpenMobile, isMobile } = useSidebar();
  const canAccessDashboard =
    dashboardOrganizationRoles.includes(workspaceRole) ||
    workspaceRole === AccountType.ADMIN ||
    workspaceRole === AccountType.SUPER_ADMIN;
  const workspaceItem = workspaceItemByRole[workspaceRole];
  const navigation = canAccessDashboard
    ? dashboardNavigation
    : workspaceItem
      ? [{ title: "Workspace", items: [workspaceItem] }]
      : [];

  const isActive = (href: string) => pathname === href;

  const handleNavigate = () => {
    if (isMobile) setOpenMobile(false);
  };

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <Link
          href="/"
          onClick={handleNavigate}
          className="flex h-12 items-center gap-3 px-2 font-extrabold tracking-tight"
        >
          <Store className="size-5 shrink-0" />
          <span className="truncate">Jagiwa</span>
        </Link>
        {organizationName && (
          <div className="group-data-[collapsible=icon]:hidden px-2">
            {activeOrganizationId ? (
              <OrganizationSwitcher
                organizations={organizations}
                activeOrganizationId={activeOrganizationId}
                canCreateOrganization={canCreateOrganization}
              />
            ) : (
              <p className="truncate rounded-md border bg-background px-2 py-2 text-sm">
                {organizationName}
              </p>
            )}
          </div>
        )}
      </SidebarHeader>

      <SidebarContent>
        {navigation.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel>{group.title}</SidebarGroupLabel>
            <SidebarMenu>
              {group.items.map((item) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive(item.href)}
                    tooltip={item.title}
                  >
                    <Link href={item.href} onClick={handleNavigate}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
