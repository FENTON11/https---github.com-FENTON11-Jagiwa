"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Mail, MailCheck } from "lucide-react";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    try {
      const { error } = await authClient.requestPasswordReset({
        email,
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) {
        throw new Error(error.message);
      }

      setSubmitted(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to request a password reset.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="overflow-hidden border-border shadow-lg">
      <CardContent className="p-6 sm:p-8">
        <AnimatePresence mode="wait" initial={false}>
          {submitted ? (
            <motion.div
              key="confirmation"
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
              exit={{ opacity: 0, y: -8 }}
              initial={{ opacity: 0, y: 12 }}
              role="status"
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <div className="space-y-3 text-center">
                <motion.div
                  animate={{ scale: 1, rotate: 0 }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary"
                  initial={{ scale: 0.75, rotate: -12 }}
                  transition={{ delay: 0.1, type: "spring", stiffness: 220 }}
                >
                  <MailCheck aria-hidden="true" className="h-8 w-8" />
                </motion.div>
                <h1 className="text-2xl font-semibold">Check your inbox</h1>
                <p className="text-sm text-muted-foreground">
                  We&apos;ve prepared the next step for your account.
                </p>
              </div>

              <Alert
                aria-live="polite"
                className="border-primary/20 bg-primary/5"
                role="status"
              >
                <Mail aria-hidden="true" />
                <AlertTitle>Look for an email from Jagiwa</AlertTitle>
                <AlertDescription className="break-all">
                  If an account exists for <strong>{email}</strong>, you&apos;ll
                  receive a password reset link shortly. Check your spam folder
                  if it doesn&apos;t arrive.
                </AlertDescription>
              </Alert>

              <div className="space-y-3 text-center">
                <Button
                  className="w-full"
                  onClick={() => setSubmitted(false)}
                  variant="outline"
                >
                  Try another email
                </Button>
                <Button asChild className="w-full" variant="ghost">
                  <Link href="/sign-in">
                    <ArrowLeft aria-hidden="true" />
                    Back to sign in
                  </Link>
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="request"
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
              exit={{ opacity: 0, y: 8 }}
              initial={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
            >
              <div className="space-y-2 text-center">
                <h1 className="text-2xl font-semibold">Forgot your password?</h1>
                <p className="text-sm text-muted-foreground">
                  Enter your email address and we&apos;ll send you a secure
                  reset link.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    autoComplete="email"
                    className="bg-background pl-10"
                    disabled={loading}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Email address"
                    required
                    type="email"
                    value={email}
                  />
                </div>
                <Button className="w-full" disabled={loading} type="submit">
                  {loading ? "Sending..." : "Send reset link"}
                </Button>
              </form>

              <p className="text-center text-sm text-muted-foreground">
                Remembered your password?{" "}
                <Link
                  href="/sign-in"
                  className="font-medium text-primary hover:text-primary/80"
                >
                  Sign in
                </Link>
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
