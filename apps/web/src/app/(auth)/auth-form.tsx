"use client";

import { ArrowLeft, Check, Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type CSSProperties,
} from "react";
import { Wordmark } from "@/components/brand";
import { RiseWords } from "@/components/motion";
import { ThemeToggle } from "@/components/site-controls";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api, authClient } from "@/lib/api";

/** Where to go after signing in: only same-site paths (blocks `?next=https://evil.test` and `//evil.test`). */
function safeNext(raw: string | null): string {
  return raw && /^\/(?![/\\])/.test(raw) ? raw : "/app";
}
const nextParam = () =>
  safeNext(new URLSearchParams(window.location.search).get("next"));

interface Brand {
  brandName: string | null;
  brandLogoUrl: string | null;
  brandColor: string | null;
}

// What the product does, in the words the rest of the site uses. All of it exists in the app.
const POINTS = [
  "Cold email from your own mailboxes, stopping the moment someone replies",
  "One inbox for email, SMS, WhatsApp and calls",
  "CRM, deals and workflows in the same app",
] as const;

const step = (i: number) => ({ "--i": i }) as CSSProperties;

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [sso, setSso] = useState<{ enabled: boolean; name: string } | null>(
    null,
  );
  const [brand, setBrand] = useState<Brand | null>(null);
  // Keeps `?next=` when switching between sign-in and sign-up ("" on the server and when absent).
  const nextSuffix = useSyncExternalStore(
    () => () => undefined,
    () => {
      const next = nextParam();
      return next === "/app" ? "" : `?next=${encodeURIComponent(next)}`;
    },
    () => "",
  );
  const signUp = mode === "sign-up";

  // Public, optional extras: SSO availability and the white-label brand for this host.
  useEffect(() => {
    api<{ enabled: boolean; name: string }>("/api/sso/status")
      .then(setSso)
      .catch(() => undefined);
    api<Brand>("/api/branding")
      .then(setBrand)
      .catch(() => undefined);
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    const result = signUp
      ? await authClient.signUp.email({
          email,
          password,
          name: String(form.get("name")),
        })
      : await authClient.signIn.email({ email, password });
    setBusy(false);
    if (result.error) {
      setError(result.error.message ?? "Something went wrong");
      return;
    }
    router.push(nextParam());
  }

  async function signInWithSso() {
    setError(null);
    try {
      const { url } = await api<{ url: string }>("/api/auth/sign-in/social", {
        body: { provider: "sso", callbackURL: nextParam() },
      });
      window.location.href = url;
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const product = brand?.brandName ?? "Orbyt";

  return (
    // data-ready starts the headline and form entrance as soon as the page paints.
    <main
      data-ready="true"
      data-fast
      className="grid min-h-screen md:grid-cols-[5fr_7fr]"
    >
      <aside className="relative hidden flex-col justify-between gap-12 overflow-hidden bg-ink p-10 text-white md:flex">
        <Link href="/" aria-label="Orbyt home" className="relative z-10 w-fit">
          <Wordmark />
        </Link>
        <div className="relative z-10 grid gap-8">
          <p className="max-w-md text-6xl leading-[0.94] font-extrabold tracking-[-0.04em] text-balance font-heading">
            <RiseWords text="Keep every lead in" />
            <span className="rise">
              <span style={step(4)}>
                <span className="serif-em text-lime">orbit.</span>
              </span>
            </span>
          </p>
          <ul className="grid max-w-sm gap-3 text-sm text-white/80">
            {POINTS.map((p, i) => (
              <li key={p} className="enter flex gap-3" style={step(i + 3)}>
                <Check
                  className="mt-0.5 size-4 shrink-0 text-lime"
                  aria-hidden
                />
                {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative z-10 text-sm text-white/60">
          Open source under AGPL-3.0
        </p>
        {/* Three rings turning slowly in the corner, each with one lime satellite: the brand, quietly. */}
        <div
          aria-hidden
          className="orbit pointer-events-none absolute -right-28 -bottom-28 size-[30rem]"
        >
          {[100, 72, 44].map((size, i) => (
            <div
              key={size}
              className="absolute top-1/2 left-1/2 aspect-square -translate-x-1/2 -translate-y-1/2"
              style={{ width: `${size}%` }}
            >
              <div
                className="orbit-ring size-full rounded-full border border-dashed border-white/20"
                style={
                  {
                    "--orbit-time": `${70 + i * 40}s`,
                    animationDirection: i === 1 ? "reverse" : undefined,
                  } as CSSProperties
                }
              >
                <span className="absolute top-0 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime" />
              </div>
            </div>
          ))}
        </div>
      </aside>

      <div className="relative flex flex-col px-4 py-4 sm:px-8">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-md py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground md:invisible"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Back to site
          </Link>
          <ThemeToggle className="border-border text-foreground hover:bg-muted" />
        </div>

        <div className="mx-auto grid w-full max-w-sm flex-1 content-center gap-6 pb-12">
          {brand?.brandLogoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- the logo is an arbitrary customer URL
            <img
              src={brand.brandLogoUrl}
              alt={product}
              className="h-10 w-auto self-start"
            />
          ) : (
            <Link
              href="/"
              aria-label="Orbyt home"
              className="w-fit md:hidden"
              style={
                brand?.brandColor ? { color: brand.brandColor } : undefined
              }
            >
              <Wordmark />
            </Link>
          )}
          <div className="enter grid gap-1.5" style={step(0)}>
            <h1 className="text-4xl leading-none font-extrabold tracking-[-0.02em] font-stretch-condensed">
              {signUp ? "Create your account" : `Sign in to ${product}`}
            </h1>
            <p className="text-muted-foreground">
              {signUp
                ? "Start with a free workspace. No card needed."
                : "Welcome back. Pick up where you left off."}
            </p>
          </div>

          <form onSubmit={onSubmit} className="grid gap-4">
            {signUp && (
              <div className="enter grid gap-2" style={step(1)}>
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  required
                  autoComplete="name"
                  className="h-11"
                />
              </div>
            )}
            <div className="enter grid gap-2" style={step(signUp ? 2 : 1)}>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                className="h-11"
              />
            </div>
            <div className="enter grid gap-2" style={step(signUp ? 3 : 2)}>
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={show ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete={signUp ? "new-password" : "current-password"}
                  className="h-11 pr-11"
                />
                <button
                  type="button"
                  // Not named "password": the field's own label must stay the only match for it.
                  aria-label={show ? "Hide characters" : "Show characters"}
                  aria-pressed={show}
                  onClick={() => setShow((v) => !v)}
                  className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {show ? (
                    <EyeOff className="size-4" aria-hidden />
                  ) : (
                    <Eye className="size-4" aria-hidden />
                  )}
                </button>
              </div>
              {signUp && (
                <p className="text-xs text-muted-foreground">
                  At least 8 characters.
                </p>
              )}
            </div>
            {error && (
              <p
                role="alert"
                className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                {error}
              </p>
            )}
            <div className="enter grid gap-3" style={step(signUp ? 4 : 3)}>
              <Button type="submit" variant="signal" size="lg" disabled={busy}>
                {busy ? "Please wait…" : signUp ? "Create account" : "Sign in"}
              </Button>
              {sso?.enabled && !signUp && (
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={signInWithSso}
                >
                  Sign in with {sso.name}
                </Button>
              )}
            </div>
          </form>

          <p
            className="enter text-center text-sm text-muted-foreground"
            style={step(signUp ? 5 : 4)}
          >
            {signUp ? (
              <>
                Already have an account?{" "}
                <Link
                  href={`/sign-in${nextSuffix}`}
                  className="link-slide font-semibold text-foreground"
                >
                  Sign in
                </Link>
              </>
            ) : (
              <>
                New here?{" "}
                <Link
                  href={`/sign-up${nextSuffix}`}
                  className="link-slide font-semibold text-foreground"
                >
                  Create an account
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </main>
  );
}
