"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { userProfileData } from "@/data/dummy";
import { useStateContext } from "@/context/ContextProvider";
import { LoaderCircle, LogOut } from "lucide-react";
import { MdOutlineCancel } from "react-icons/md";

type UserProfileProps = {
  user: {
    name: string | null;
    email: string;
    image: string | null;
    role: string;
  };
  onClose: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
};

function getRoleLabel(role: string) {
  return role
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

const UserProfile = ({
  user,
  onClose,
  onLogout,
  isLoggingOut,
}: UserProfileProps) => {
  const { currentColor } = useStateContext();
  const displayName = user.name?.trim() || user.email.split("@")[0] || "User";

  return (
    <div className="absolute right-2 top-16 z-50 w-[min(24rem,calc(100vw-1rem))] rounded-xl border border-border bg-card p-6 text-card-foreground shadow-xl">
      <div className="flex items-center justify-between">
        <p className="text-lg font-semibold text-foreground">User Profile</p>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full p-2 text-muted-foreground transition hover:bg-accent hover:text-accent-foreground"
          aria-label="Close user profile"
        >
          <MdOutlineCancel className="size-5" />
        </button>
      </div>

      <div className="mt-5 flex items-center gap-4 border-b border-border pb-5">
        <Avatar className="size-16 shrink-0">
          <AvatarImage src={user.image ?? undefined} alt={displayName} />
          <AvatarFallback>{getInitials(displayName) || "U"}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-lg font-semibold text-foreground">
            {displayName}
          </p>
          <p className="text-sm text-muted-foreground">
            {getRoleLabel(user.role)}
          </p>
          <p className="truncate text-sm font-medium text-muted-foreground">
            {user.email}
          </p>
        </div>
      </div>

      <div>
        {userProfileData.map((item) => (
          <div
            key={item.title}
            className="flex items-center gap-4 border-b border-border p-3 transition hover:bg-accent"
          >
            <span
              style={{ color: item.iconColor, backgroundColor: item.iconBg }}
              className="rounded-lg p-3 text-xl"
              aria-hidden="true"
            >
              {item.icon}
            </span>
            <div>
              <p className="font-semibold text-foreground">{item.title}</p>
              <p className="text-sm text-muted-foreground">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onLogout}
        disabled={isLoggingOut}
        style={{ backgroundColor: currentColor }}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg px-4 py-3 font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isLoggingOut ? (
          <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <LogOut className="size-4" aria-hidden="true" />
        )}
        {isLoggingOut ? "Logging out..." : "Log out"}
      </button>
    </div>
  );
};

export default UserProfile;
