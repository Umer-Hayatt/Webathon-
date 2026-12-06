# Backend plan: Global Smile

_For the backend owner. Written 2026-12-06, alongside the frontend redesign (branch `feat/cinematic-landing`)._

The frontend redesign touched **no backend code**. `app/actions.js`, `lib/auth.js`, `lib/clinics.js`, `lib/quote.js`, `lib/ai.js`, `lib/stages.js`, `lib/data.js`, `lib/supabase/*`, `proxy.js` and `supabase/*` are exactly as they were. The only structural change is that the app pages moved into an `app/(app)/` route group. URLs are unchanged: `/clinics`, `/login`, `/patient`, `/doctor`, `/admin` and so on.

The work below is grouped by priority. Each item says where it lives and what "done" looks like.

---

## P0: needed for a working live demo

### 1. Environment and deploy
- **Where:** Vercel project settings, `.env.local` (gitignored), `.env.example`
- **Do:** set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `GEMINI_API_KEY` and `GEMINI_MODEL` in Vercel for **Production and Preview**. Preview deploys of the frontend PR need them too.
- **Done when:** the Vercel preview of `feat/cinematic-landing` shows "Top-rated clinics" on the landing page and `/clinics` lists clinics.

### 2. Supabase auth settings
- **Where:** Supabase dashboard → Authentication → Sign In / Providers → Email
- **Do:** turn **off** "Confirm email", or configure SMTP. Add the Vercel domain(s) to Auth → URL configuration (Site URL and redirect URLs).
- **Done when:** a brand-new patient and a brand-new clinic can both sign up on the live URL and land on their dashboard.

### 3. End-to-end role test on the live URL
Run the demo script from `PLAN.md` with the seeded logins (`supabase/seed.sql`):
patient quote → book → doctor accept/advance with a note → generate AI aftercare → send → patient sees the timeline and inbox → admin approves the pending clinic → it appears in search.
- **Done when:** every step works with no 500s in the Vercel function logs.

### 4. Gemini aftercare
- **Where:** `lib/ai.js`
- **Do:** confirm the key works on Vercel and that the template fallback still triggers when the key is missing or the call fails. Add a request timeout (about 8 s) so a slow Gemini call can't hang the server action.
- **Done when:** "Generate aftercare" returns in under about 8 s either way.

---

## P1: robustness (small, high value)

### 5. Proxy without env vars
- **Where:** `proxy.js`
- **Why:** if the Supabase env vars are missing, `createServerClient` throws on **every request** (including `/`). The landing page already catches its own Supabase errors so the story always renders; the proxy is the remaining hard failure.
- **Do:** if either env var is missing, `return NextResponse.next()` early (and log once).

### 6. Data contract the frontend relies on
The landing page and `/clinics` read `loadClinics()` (`lib/clinics.js`). Keep these fields stable, or tell the frontend owner before changing them:

| Field | Used for |
|---|---|
| `id`, `name`, `city`, `country` | clinic cards, links to `/clinics/[id]` |
| `hygiene_badges` (text[]) | badge chips (first 3 shown) |
| `avg_rating`, `review_count` | star rating (from the `clinic_stats` view) |
| `prices` (map: treatment → USD) | quotes |

`getSession()` / `homeFor(role)` (`lib/auth.js`) drive the navbar's "My dashboard" button on the landing page.

### 7. Error states
- Server actions in `app/actions.js` redirect with `?error=` / `?ok=` and the UI shows them through `<Flash>`. Make sure every failure path (Supabase error, RLS denial, Gemini failure) ends in one of those instead of throwing.
- Done when: forcing a failure (for example, booking the same case twice) shows a readable message, not an error page.

### 8. Tests for the quote engine (from SPEC.md)
- **Where:** `lib/quote.js`, new `lib/quote.test.js` using Node's built-in test runner (`node --test`)
- **Cases:** correct totals, sorted by savings, negative savings shown honestly, unknown country handled, same city means no travel cost.
- Add a `"test"` script to `package.json`.

---

## P2: next features (after the demo)

| # | Feature | Notes |
|---|---|---|
| 9 | **Clinic photos** | Supabase Storage bucket `clinic-photos`, public read, owner write (RLS on `storage.objects`). Add `photo_url` to `clinics`. The frontend will show it on clinic cards and the profile. |
| 10 | **Doctor replies to reviews** | `reviews.reply text`, `replied_at`. Update policy: only the clinic owner, once. |
| 11 | **Real notifications** | Twilio/WhatsApp Business or email (Resend) when a case changes stage. Trigger from `advance_case` through a webhook or edge function. |
| 12 | **Subscription billing** | Stripe Checkout for the $49/month clinic plan; `clinics.plan`, `clinics.subscription_status`; only active clinics are listed. |
| 13 | **Real price data** | Move the home-country prices from `lib/data.js` into a table that admins can edit. |
| 14 | **Rate limiting** | Limit `generateAftercare` per clinic per hour (simple counter table or Upstash). |
| 15 | **Audit** | Confirm every table has RLS enabled and that `guard_profile_role` blocks self-promotion; run Supabase's security advisor and fix its warnings. |

---

## Boundaries (to avoid merge conflicts)
- **Backend owns:** `app/actions.js`, `lib/{auth,clinics,quote,ai,stages,data}.js`, `lib/supabase/*`, `proxy.js`, `supabase/*`, env and deploy.
- **Frontend owns:** `app/page.js`, `app/(app)/**/page.js` markup, `app/globals.css`, `components/**`, `config/experience.js`, `lib/{gsap,store,useFlag}.js`.
- If a page needs new data, add a function in `lib/` and tell the frontend owner its shape. Don't change markup in the same PR.
