"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { logout } from "@/lib/actions/auth";
import { useStateContext } from "@/context/ContextProvider";
import {
  Bell,
  ChevronDown,
  Settings2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";
import Notification from "../notification/Notification";
import ThemeSettings from "../ThemeSettings/ThemeSettings";
import UserProfile from "../UserProfile/UserProfile";

type DashboardUser = {
  name: string | null;
  email: string;
  image: string | null;
  role: string;
};

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

export default function DashboardTopnav({ user }: { user: DashboardUser }) {
  const {
    currentColor,
    setThemeSettings,
    themeSettings,
    handleClick,
    isClicked,
    initialState,
    setIsClicked,
  } = useStateContext();
  const router = useRouter();
  const [isLoggingOut, startLogout] = useTransition();
  const displayName = user.name?.trim() || user.email.split("@")[0] || "User";

  const handleLogout = () => {
    startLogout(async () => {
      try {
        await logout();
        router.replace("/sign-in");
        router.refresh();
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Unable to log out.",
        );
      }
    });
  };

  return (
    <header className="relative z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-background/95 px-3 backdrop-blur md:px-6">
      <SidebarTrigger
        className="size-9"
        aria-label="Expand or collapse sidebar"
      />

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="rounded-full"
          style={{ color: currentColor }}
          aria-label="Open theme settings"
          title="Theme settings"
          onClick={() => setThemeSettings(true)}
        >
          <Settings2 className="size-5" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="relative rounded-full"
          style={{ color: currentColor }}
          aria-label="Open notifications"
          title="Notifications"
          onClick={() => handleClick("notification")}
        >
          <span className="absolute right-2 top-2 size-2 rounded-full bg-amber-400" />
          <Bell className="size-5" aria-hidden="true" />
        </Button>

        <Button
          type="button"
          variant="ghost"
          className="h-auto gap-2 rounded-full p-1.5 sm:pr-3"
          disabled={isLoggingOut}
          aria-label="Open user profile"
          aria-expanded={isClicked.userProfile}
          onClick={() =>
            setIsClicked((current) =>
              current.userProfile
                ? initialState
                : { ...initialState, userProfile: true },
            )
          }
        >
          <Avatar className="size-9">
            <AvatarImage src={user.image ?? undefined} alt={displayName} />
            <AvatarFallback>{getInitials(displayName) || "U"}</AvatarFallback>
          </Avatar>
          <span className="hidden min-w-0 text-left sm:block">
            <span className="block max-w-36 truncate text-sm font-medium text-foreground">
              Hi, {displayName}
            </span>
            <span className="block max-w-36 truncate text-xs text-muted-foreground">
              {user.email}
            </span>
          </span>
          <ChevronDown
            className="hidden size-4 text-muted-foreground sm:block"
            aria-hidden="true"
          />
        </Button>
      </div>

      {isClicked.notification && (
        <Notification onClose={() => setIsClicked(initialState)} />
      )}
      {isClicked.userProfile && (
        <UserProfile
          user={user}
          onClose={() => setIsClicked(initialState)}
          onLogout={handleLogout}
          isLoggingOut={isLoggingOut}
        />
      )}
      {themeSettings && <ThemeSettings />}
    </header>
  );
}
