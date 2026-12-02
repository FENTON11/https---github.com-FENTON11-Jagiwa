"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Gamepad2,
  LayoutDashboard,
  PanelLeft,
  ShieldCheck,
  ShoppingBag,
  Store,
  X,
} from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

const linkGroups = [
  {
    title: "Workspace",
    links: [{ name: "Dashboard", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Services",
    links: [
      { name: "Shop", href: "/shop", icon: ShoppingBag },
      { name: "Gaming", href: "/gaming", icon: Gamepad2 },
      { name: "Security", href: "/security", icon: ShieldCheck },
    ],
  },
];

const SideBar = () => {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const [activeMenu, setActiveMenu] = useState(true);
  const menuVisible = !isMobile || activeMenu;

  const handleCloseSideBar = () => {
    if (isMobile) {
      setActiveMenu(false);
    }
  };

  if (!menuVisible) {
    return (
      <button
        type="button"
        onClick={() => setActiveMenu(true)}
        aria-label="Open navigation menu"
        title="Open navigation menu"
        className="fixed left-3 top-3 z-50 rounded-md p-2 text-foreground hover:bg-accent md:hidden"
      >
        <PanelLeft aria-hidden="true" className="size-5" />
      </button>
    );
  }

  return (
    <aside className="ml-3 h-screen overflow-auto pb-10 md:overflow-hidden md:hover:overflow-auto">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          onClick={handleCloseSideBar}
          className="ml-3 mt-4 flex items-center gap-3 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white"
        >
          <Store aria-hidden="true" className="size-6" />
          <span>JAGIWA</span>
        </Link>
        <button
          type="button"
          onClick={handleCloseSideBar}
          aria-label="Close navigation menu"
          title="Close navigation menu"
          className="mt-4 rounded-full p-3 text-foreground hover:bg-accent md:hidden"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>

      <nav aria-label="Main navigation" className="mt-10">
        {linkGroups.map((group) => (
          <div key={group.title}>
            <p className="m-3 mt-4 text-xs font-medium uppercase text-muted-foreground">
              {group.title}
            </p>
            {group.links.map((link) => {
              const isActive =
                pathname !== null &&
                (pathname === link.href ||
                  pathname.startsWith(`${link.href}/`));
              const Icon = link.icon;

              return (
                <Link
                  href={link.href}
                  key={link.href}
                  onClick={handleCloseSideBar}
                  aria-current={isActive ? "page" : undefined}
                  className={`m-2 flex items-center gap-5 rounded-lg px-4 py-3 text-sm transition-colors ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-foreground hover:bg-accent hover:text-accent-foreground"
                  }`}
                >
                  <Icon aria-hidden="true" className="size-5 shrink-0" />
                  <span className="capitalize">{link.name}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </aside>
  );
};

export default SideBar;
