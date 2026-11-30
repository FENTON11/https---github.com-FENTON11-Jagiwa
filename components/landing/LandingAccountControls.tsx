"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ChevronDown, CircleUserRound, LogOut } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ModeToggle } from "@/components/theme/ThemeToggle";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

export function LandingAccountControls() {
  const {
    data: session,
    isPending,
    error: sessionError,
  } = authClient.useSession();
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        throw new Error(error.message || "Unable to sign out.");
      }
      toast.success("You have been signed out.");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to sign out.",
      );
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <div className="flex items-center gap-1">
      {sessionError ? (
        <span role="status" className="text-xs text-muted-foreground">
          Session unavailable
        </span>
      ) : isPending ? (
        <span aria-live="polite" className="text-xs text-muted-foreground">
          Checking account
        </span>
      ) : session ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2 py-1.5 text-left text-foreground transition-colors hover:bg-accent sm:gap-2.5 sm:px-3"
            >
              <Avatar className="h-8 w-8">
                {session.user.image && (
                  <AvatarImage
                    src={session.user.image}
                    alt={`${session.user.name || "Account"} profile`}
                  />
                )}
                <AvatarFallback>
                  {(session.user.name || session.user.email || "U")
                    .slice(0, 1)
                    .toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="flex flex-col">
                <span className="text-xs font-semibold sm:text-sm">
                  {session.user.name || "My account"}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  Signed in
                </span>
              </span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <DropdownMenuLabel className="font-normal">
              <div className="flex items-center gap-3">
                <Avatar>
                  {session.user.image && (
                    <AvatarImage
                      src={session.user.image}
                      alt={`${session.user.name || "Account"} profile`}
                    />
                  )}
                  <AvatarFallback>
                    {(session.user.name || session.user.email || "U")
                      .slice(0, 1)
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium text-foreground">
                    {session.user.name || "Account"}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    {session.user.email}
                  </span>
                </span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/workspace">Open workspace</Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              disabled={isSigningOut}
              onSelect={() => void handleSignOut()}
            >
              <LogOut className="mr-2 h-4 w-4" />
              {isSigningOut ? "Signing out..." : "Log out"}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2 py-1.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent sm:gap-2 sm:px-3"
            >
              <CircleUserRound className="h-5 w-5" />
              <span>Signed out</span>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel className="font-normal text-muted-foreground">
              You&apos;re currently signed out
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/sign-in">Sign in</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/sign-up">Create account</Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <ModeToggle />
    </div>
  );
}
