"use client";

import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { motion } from "framer-motion";
import { Clock3, LogOut, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

export function WaitingRoomMotion({ name }: { name: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const checkInvitation = () => {
    startTransition(() => router.refresh());
  };

  const signOut = async () => {
    setIsSigningOut(true);
    try {
      const { error } = await authClient.signOut();
      if (error) {
        throw new Error(error.message || "Unable to sign out.");
      }
      router.replace("/sign-in");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to sign out.");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="w-full max-w-xl rounded-3xl border border-border bg-card p-8 text-center shadow-xl sm:p-12"
    >
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full bg-primary/10 text-primary"
      >
        <Clock3 className="h-10 w-10" />
      </motion.div>
      <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-brand-accent">
        Account access
      </p>
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
        You&apos;re in the waiting room{name ? `, ${name}` : ""}
      </h1>
      <p className="mx-auto mt-5 max-w-md text-base leading-7 text-muted-foreground sm:text-lg">
        Your account is ready. A manager needs to invite you to a Jagiwa team
        before you can access the app. We&apos;ll send you to the right workspace
        as soon as your access is approved.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Button onClick={checkInvitation} disabled={isPending}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isPending ? "animate-spin" : ""}`} />
          {isPending ? "Checking..." : "Check invitation status"}
        </Button>
        <Button
          variant="outline"
          onClick={() => void signOut()}
          disabled={isSigningOut}
        >
          <LogOut className="mr-2 h-4 w-4" />
          {isSigningOut ? "Signing out..." : "Sign out"}
        </Button>
      </div>
    </motion.section>
  );
}
