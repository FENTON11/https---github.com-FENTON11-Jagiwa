"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ShieldCheck,
  ShoppingBag,
  Tractor,
  Users,
  UserPlus,
  Gamepad2,
  Store,
} from "lucide-react";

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

const navigation = [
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
];

export default function DashboardSidebar() {
  const pathname = usePathname();
  const { setOpenMobile, isMobile } = useSidebar();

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
