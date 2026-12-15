<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Commands

- `npm run dev` — Next 16 dev server (Turbopack). Also regenerates the AGENTS.md block above and `next-env.d.ts`, so run it at least once after dependency changes.
- `npm run lint` — runs plain `eslint` (flat config in `eslint.config.mjs`), **not** `next lint`. Single file: `npx eslint <file>`.
- No test or typecheck script exists. Verify with `npx tsc --noEmit` then `npm run lint`; `next build` also typechecks.

## Stack

- Next.js **16.4.6** App Router, single package. App code lives in `src/`: routes in `src/app/`, components in `src/components/`. Path alias `@/*` → `./src/*`.
- Next 16 docs are bundled at `node_modules/next/dist/docs/` (`01-app/` covers App Router). Trust them over training data.
- `next.config.ts` enables flags that change runtime behavior: `cacheComponents: true`, `reactCompiler: true`, `partialPrefetching`, `experimental.agentFeedback: true`. CSS is compiled by Turbopack via the `@tailwindcss/turbopack` rule — do not add a separate PostCSS/Tailwind config.
- Tailwind **v4** (CSS-first): all configuration lives in `src/app/globals.css` (`@import "tailwindcss"`, `@plugin "daisyui"`, `@import "@heroui/styles"`). There is no `tailwind.config`.
- shadcn style is `base-nova` (`components.json`): UI primitives are `@base-ui/react`, **not Radix**. `cn` comes from the `cn` npm package — components import `import { cn } from "cn"` directly. Add components with `npx shadcn add <name>`.
- Layout/page components use Next 16 generated prop types (e.g. `LayoutProps<"/">`) instead of inline `{ children: React.ReactNode }`.

## Architecture (non-obvious)

- **Auth is Better Auth, not NextAuth**: server config in `src/lib/auth.ts` (MongoDB adapter, database `Rental_Platform_DB` — must match the server's `DB_NAME`), catch-all route `src/app/api/auth/[...all]/route.ts`, client hooks exported from `src/lib/auth-client.ts`. In components use `useSession()` → `session.user.email / .name / .image`. There is no auth context provider. The `jwt()` plugin issues tokens the Express server verifies via JWKS (`src/lib/getClientToken.ts` → `authClient.token()`).
- **Auth pages nest under `src/app/pages/`**, so URLs are `/pages/log-in` and `/pages/sign-up`. All other routes are top-level: `/`, `/equipment`, `/equipment/[id]`, `/about`, `/contact`, `/how-it-works`, `/dashboard/*`, `/payment-success`, `/payment-cancelled`. `src/proxy.ts` protects `/dashboard/*`; equipment details redirects to login client-side.
- **Business data lives in the Express server** (`../Equipment-Rental-Platform-Server/index.js`), NOT in Next API routes — the only Next API route is the auth catch-all. Client calls go through `apiFetch` (`src/lib/api.ts`, adds the JWT) to `NEXT_PUBLIC_SERVER_URL`. Roles (`customer|owner|admin`) are enforced server-side (`verifyToken`/`verifyRenter`/`verifyOwner`/`verifyAdmin`) and mirrored in the dashboard layout.
- **Forms use HeroUI** (`@heroui/react`: `Form`, `TextField`, `Input`, `Label`, `Button`) on auth pages plus `buttonStyles()` from `src/lib/ui.ts`; dashboard forms use plain inputs with `inputCls/lblCls` from `src/components/dashboard/shared.tsx`.
- Shared UI: `SectionHeading`, `Reveal`, `EquipmentCard` (`src/components/equipment/`), `BookingModal`, dashboard `StatCard/MonthlyChart/Badge/TableWrap`. Navigation uses `Link` from `next/link` and `useRouter` from `next/navigation`.
- Styling is a marketplace theme (amber `--brand`, navy `--forest/--night`): `heading-caps` Rubik headings, `shadow-soft` cards. Design tokens are defined in `globals.css`. Toasts use `react-hot-toast`. Currency is **USD everywhere** (`money()` in `src/lib/api.ts`) because Stripe charges USD. Animation: Framer Motion on the home page + CSS `Reveal` elsewhere.

## Gotchas

- `.env*` is gitignored, but a local `.env` exists and is required for auth: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `MONGODB_URL`, `GOOGLE_CLIENT_ID/SECRET`, `GITHUB_CLIENT_ID/SECRET`, `NEXT_PUBLIC_SERVER_URL`. See `.env.example`. The **server** additionally requires `STRIPE_WEBHOOK_SECRET` or payments never confirm. No CI workflows exist.
- Keep the managed blocks between `<!-- BEGIN:nextjs-* -->` / `<!-- END:... -->` markers verbatim; `next dev` re-adds them if removed. Besides the rules block above, `experimental.agentFeedback: true` can add a `nextjs-agent-feedback` block.

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->
