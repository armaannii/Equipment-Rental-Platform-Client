"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient, signUp } from "@/lib/auth-client";
import { Github } from "lucide-brands";
import { cn } from "cn";
import { Button, Description, FieldError, Form, Input, Label, TextField } from "@heroui/react";
import toast from "react-hot-toast";
import AuthShell, { authFieldInput, authFieldLabel, authSocialButton, authSubmitButton, GoogleIcon } from "@/components/auth/auth-shell";
import PasswordToggle from "@/components/auth/password-toggle";
import { buttonStyles } from "@/lib/ui";
import { apiFetch } from "@/lib/api";

function SignUpForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirect = params.get("redirect") || "/";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmError, setConfirmError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [accountType, setAccountType] = useState("customer");
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (password !== confirmPassword) { setConfirmError("The two passwords do not match."); return; }
    setConfirmError(""); setIsLoading(true);
    try {
      const data = Object.fromEntries(new FormData(e.currentTarget).entries()) as Record<string, string>;
      const { error } = await signUp.email({
        name: data.name, email: data.email, password: data.password,
        image: data.photo || undefined, callbackURL: redirect,
        // @ts-expect-error additionalFields role is declared in server auth config
        role: accountType,
      });
      if (error) { toast.error(error.message || "Account could not be created"); return; }
      // Ensure the chosen account type is persisted server-side (never admin).
      try { await apiFetch("/users/sync-role", { method: "POST", body: JSON.stringify({ role: accountType }) }); } catch { /* additionalField may already be set */ }
      toast.success("Signup successful!");
      router.push(redirect); router.refresh();
    } catch { toast.error("Something went wrong. Please try again."); }
    finally { setIsLoading(false); }
  };
  const google = () => authClient.signIn.social({ provider: "google", callbackURL: redirect });
  const github = () => authClient.signIn.social({ provider: "github", callbackURL: redirect });

  return (
    <AuthShell eyebrow="Join RentEquip" title="Create an account" subtitle="Rent equipment as a customer — or list your own as an owner and start earning." backLabel="Back to home">
      <Form className="flex flex-col gap-4" onSubmit={onSubmit}>
        <TextField isRequired name="name" type="text" autoComplete="name"><Label className={authFieldLabel}>Name</Label><Input placeholder="Example: Rahim Uddin" className={authFieldInput} /><FieldError /></TextField>
        <TextField isRequired name="email" type="email" autoComplete="email" validate={v => /^[A-Z0-9.\_%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(v) ? null : "Enter a valid email address"}><Label className={authFieldLabel}>Email</Label><Input placeholder="you@example.com" className={authFieldInput} /><FieldError /></TextField>
        <TextField name="photo" type="text" autoComplete="url"><Label className={authFieldLabel}>Profile Photo URL</Label><Input placeholder="https://…" className={authFieldInput} /><FieldError /></TextField>
        <div>
          <span className={authFieldLabel}>Account Type</span>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            {[["customer", "Customer — I rent equipment"], ["owner", "Owner — I list equipment"]].map(([v, l]) => (
              <button key={v} type="button" onClick={() => setAccountType(v)} aria-pressed={accountType === v} className={cn("rounded-xl border px-3.5 py-3 text-left text-sm font-semibold transition-colors", accountType === v ? "border-brand bg-brand/15 text-forest ring-1 ring-brand dark:text-white" : "border-input text-forest hover:bg-muted dark:text-white dark:hover:bg-white/10")}>{l}</button>
            ))}
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Google sign-up always creates a Customer account. Admin accounts can never be self-registered.</p>
        </div>
        <TextField isRequired name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={6} validate={v => v.length < 6 ? "Password must be at least 6 characters." : !/[A-Z]/.test(v) ? "at least one uppercase letter" : !/[a-z]/.test(v) ? "at least one lowercase letter" : !/[0-9]/.test(v) ? "at least one number" : null}>
          <Label className={authFieldLabel}>Password</Label>
          <div className="relative">
            <Input placeholder="At least 6 characters" className={`${authFieldInput} pr-12`} value={password} onChange={e => setPassword(e.target.value)} />
            <PasswordToggle visible={showPassword} onToggle={() => setShowPassword(v => !v)} />
          </div>
          <Description className="text-xs text-muted-foreground">Minimum 6 characters, at least one uppercase letter, one lowercase letter, and one number.</Description><FieldError />
        </TextField>
        <TextField isRequired name="confirmPassword" type={showConfirm ? "text" : "password"} autoComplete="new-password">
          <Label className={authFieldLabel}>Confirm password</Label>
          <div className="relative">
            <Input placeholder="Write again" className={`${authFieldInput} pr-12`} value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setConfirmError(""); }} />
            <PasswordToggle visible={showConfirm} onToggle={() => setShowConfirm(v => !v)} label="confirm password" />
          </div>
          {confirmError && <p className="text-sm text-destructive" role="alert">{confirmError}</p>}
        </TextField>
        <Button type="submit" className={cn(buttonStyles("primary"), authSubmitButton)} isDisabled={isLoading}>{isLoading ? "Being created..." : "Create an account"}</Button>
        <div className="flex items-center gap-3"><div className="h-px flex-1 bg-forest/15 dark:bg-white/15" /><span className="font-display text-[11px] font-bold tracking-[0.2em] text-muted-foreground uppercase">or</span><div className="h-px flex-1 bg-forest/15 dark:bg-white/15" /></div>
        <div className="flex flex-col gap-3">
          <Button type="button" className={cn(buttonStyles("outline"), authSocialButton)} onClick={google}><GoogleIcon /> Continue with Google</Button>
          <Button type="button" className={cn(buttonStyles("outline"), authSocialButton)} onClick={github}><Github className="size-4 shrink-0" /> Continue with GitHub</Button>
        </div>
        <p className="text-center text-sm text-muted-foreground">Already have an account? <Link href="/pages/log-in" className="font-display font-semibold tracking-wide text-forest uppercase underline decoration-brand decoration-2 underline-offset-4 dark:text-brand">Log In</Link></p>
      </Form>
    </AuthShell>
  );
}
export default function SignUpPage() { return <Suspense><SignUpForm /></Suspense>; }
