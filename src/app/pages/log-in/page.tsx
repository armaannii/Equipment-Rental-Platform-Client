"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient, signIn } from "@/lib/auth-client";
import { Github } from "lucide-brands";
import toast from "react-hot-toast";
import { cn } from "cn";
import { Button, FieldError, Form, Input, Label, TextField } from "@heroui/react";
import AuthShell, { authFieldInput, authFieldLabel, authSocialButton, authSubmitButton, GoogleIcon } from "@/components/auth/auth-shell";
import PasswordToggle from "@/components/auth/password-toggle";
import { buttonStyles } from "@/lib/ui";

const validateEmail = (v: string) => /^[A-Z0-9.\_%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(v) ? null : "Enter a valid email address";

function LogInForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect") || "/";
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setIsLoading(true);
    const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
    try {
      const { error } = await signIn.email({ email: data.email, password: data.password, callbackURL: redirect });
      if (error) { toast.error(error.message || "Could not log in"); return; }
      toast.success("Signed in successfully!");
      router.push(redirect); router.refresh();
    } catch { toast.error("Something went wrong. Please try again."); }
    finally { setIsLoading(false); }
  }
  return (
    <AuthShell eyebrow="Welcome back" title="Log in to your account" subtitle="Log in to continue to your rentals, favorites and dashboard." backLabel="Back to home">
      <Form className="flex flex-col gap-4" onSubmit={onSubmit}>
        <TextField isRequired name="email" type="email" autoComplete="email" validate={validateEmail}><Label className={authFieldLabel}>Email</Label><Input placeholder="you@example.com" className={authFieldInput} /><FieldError /></TextField>
        <TextField isRequired name="password" type={showPassword ? "text" : "password"} autoComplete="current-password">
          <Label className={authFieldLabel}>Password</Label>
          <div className="relative">
            <Input placeholder="Write your password" className={`${authFieldInput} pr-12`} />
            <PasswordToggle visible={showPassword} onToggle={() => setShowPassword(v => !v)} />
          </div>
          <FieldError />
        </TextField>
        <Button type="submit" className={cn(buttonStyles("primary"), authSubmitButton)} isDisabled={isLoading}>{isLoading ? "Logging in..." : "Log in"}</Button>
        <div className="flex items-center gap-3"><div className="h-px flex-1 bg-forest/15 dark:bg-white/15" /><span className="font-display text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">or</span><div className="h-px flex-1 bg-forest/15 dark:bg-white/15" /></div>
        <div className="flex flex-col gap-3">
          <Button type="button" className={cn(buttonStyles("outline"), authSocialButton)} onClick={() => authClient.signIn.social({ provider: "google", callbackURL: redirect })}><GoogleIcon /> Continue with Google</Button>
          <Button type="button" className={cn(buttonStyles("outline"), authSocialButton)} onClick={() => authClient.signIn.social({ provider: "github", callbackURL: redirect })}><Github className="size-4 shrink-0" /> Continue with GitHub</Button>
        </div>
        <p className="text-center text-sm text-muted-foreground">Don&apos;t have an account? <Link href="/pages/sign-up" className="font-display font-semibold tracking-wide text-forest uppercase underline decoration-brand decoration-2 underline-offset-4 dark:text-brand">Register here</Link></p>
      </Form>
    </AuthShell>
  );
}
export default function LogInPage() { return <Suspense><LogInForm /></Suspense>; }
