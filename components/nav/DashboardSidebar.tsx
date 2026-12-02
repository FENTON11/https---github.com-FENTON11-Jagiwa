import {
  Gamepad2,
  Home,
  Shield,
  Sprout,
  Store,
  Users,
  UserRoundPlus,
  User2,
  ChevronUp,
  type LucideIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
} from "../ui/sidebar";
import Link from "next/link";
import Image from "next/image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { getActiveOrganizationContext, getCurrentSession } from "@/lib/auth/access";
import { AccountType, AuthRole } from "@/typing";
import { OrganizationSwitcher } from "@/components/nav/OrganizationSwitcher";

type SidebarNavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
};

const systemItems: SidebarNavItem[] = [
  { title: "Dashboard", url: "/dashboard", icon: Home },
  { title: "Users", url: "/dashboard/users", icon: Users },
  { title: "Invite users", url: "/dashboard/users/invites", icon: UserRoundPlus },
];

const organizationItems: Partial<Record<AccountType, SidebarNavItem[]>> = {
  [AccountType.OWNER]: [
    { title: "Dashboard", url: "/dashboard", icon: Home },
    { title: "Organization users", url: "/dashboard/users", icon: Users },
    { title: "Invite users", url: "/dashboard/users/invites", icon: UserRoundPlus },
    { title: "Security dashboard", url: "/security", icon: Shield },
    { title: "Shop dashboard", url: "/shop", icon: Store },
    { title: "Farm dashboard", url: "/farm", icon: Sprout },
    { title: "Gaming dashboard", url: "/gaming", icon: Gamepad2 },
  ],
  [AccountType.MANAGER]: [
    { title: "Dashboard", url: "/dashboard", icon: Home },
    { title: "Organization users", url: "/dashboard/users", icon: Users },
    { title: "Invite users", url: "/dashboard/users/invites", icon: UserRoundPlus },
    { title: "Security dashboard", url: "/security", icon: Shield },
    { title: "Shop dashboard", url: "/shop", icon: Store },
    { title: "Farm dashboard", url: "/farm", icon: Sprout },
    { title: "Gaming dashboard", url: "/gaming", icon: Gamepad2 },
  ],
  [AccountType.SHOP_ATTENDANT]: [
    { title: "Shop", url: "/shop", icon: Store },
  ],
  [AccountType.GAMER]: [
    { title: "Gaming", url: "/gaming", icon: Gamepad2 },
  ],
  [AccountType.SECURITY]: [
    { title: "Security", url: "/security", icon: Shield },
  ],
  [AccountType.FARM_SUPERVISOR]: [
    { title: "Farm supervision", url: "/farm", icon: Sprout },
  ],
};

export default async function DashboardSidebar() {
  const session = await getCurrentSession();
  const isSystemAdmin = session?.user.role === AuthRole.ADMIN;
  const organizationContext =
    session && !isSystemAdmin
      ? await getActiveOrganizationContext(session)
      : null;
  const items = isSystemAdmin
    ? systemItems
    : organizationContext
      ? organizationItems[organizationContext.role] ?? []
      : [];
  const userName = session?.user.name || session?.user.email || "Account";

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="py-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link href="/workspace">
                <Image
                  src="/vexacode.png"
                  alt="logo"
                  width={40}
                  height={40}
                  className="rounded-full object-cover"
                />
                <span>Jagiwa</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        {organizationContext &&
          organizationContext.organizations.length > 1 && (
            <div className="px-2 pt-2">
              <OrganizationSwitcher
                organizations={organizationContext.organizations}
                activeOrganizationId={organizationContext.organizationId}
              />
            </div>
          )}
      </SidebarHeader>
      <SidebarSeparator />
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            {isSystemAdmin
              ? "System administration"
              : organizationContext?.organization.name ?? "Workspace"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton>
                  <User2 />
                  <span className="truncate">{userName}</span>
                  <ChevronUp className="ml-auto" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem>Account</DropdownMenuItem>
                <DropdownMenuItem>Settings</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
