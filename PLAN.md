# Global Smile: Build Plan (Air Webathon '26)

**Deadline:** 12:00 · **Code freeze:** 11:40 · **Team:** Umer (backend/AI/deploy) + friend (frontend/UI)

## Pitch (one sentence each)
- **Customer:** dental clinics that want patients from abroad and other cities (Pakistan ⇄ the world).
- **Pain:** patients don't book because they can't see the true trip cost or trust an unknown clinic, and clinics do follow-up by hand.
- **Why pay:** one extra implant patient ($650+) covers a year of the $49/month subscription.
- **Better than today:** WhatsApp and Facebook pages show no total cost, no verified hygiene, no live treatment tracking and no automated aftercare.

## Roles
| Role | Can do |
|---|---|
| **Patient** | Search by problem → compare clinics (treatment + flight + hotel vs. home) → book → follow live timeline → read AI aftercare → rate after completion |
| **Clinic (doctor)** | Register clinic (pending) → set prices, hygiene badges → manage case pipeline → advance stages with notes → generate AI aftercare + WhatsApp |
| **Admin** | Approve / reject / suspend clinics, see platform stats |

Rules are enforced in the database with Supabase RLS, not only in the UI: patients can't move cases, doctors only see their own clinic, unapproved clinics are invisible, reviews only after a completed case, nobody can promote their own role.

## Directions supported
- **Overseas → Pakistan** (e.g. UK patient → Islamabad implant, saves ~49%)
- **Pakistan → abroad** (e.g. Quetta patient → Dubai specialist for complex cases)
- **Domestic** (e.g. Quetta → Lahore braces; same city = no travel cost)

## Status
- [x] Supabase project `global-smile` (ap-south-1): schema, RLS and seed applied
- [x] Next.js 16 app: landing, auth, patient, clinic, admin, clinic search and profile
- [x] Quote engine (`lib/quote.js`), lifecycle RPC (`advance_case`), AI aftercare with fallback (`lib/ai.js`)
- [ ] Add `GEMINI_API_KEY` to `.env.local` and Vercel
- [ ] Deploy to Vercel (import GitHub repo, add env vars)
- [ ] Supabase Auth → turn **off** "Confirm email" (so live sign-ups work instantly)
- [ ] Rehearse demo

## Work split (from now)
**Friend (frontend):** polish visuals on landing, `/clinics`, dashboards; mobile check; empty states; logo/favicon; optional before/after slider on landing.
**Umer (backend):** Gemini key, Vercel deploy and env, Supabase email setting, test every role end to end on the live URL, rehearse pitch.

## Demo script (3 min)
1. Landing: problem plus the "$1,735 saved" card (15s)
2. Log in as **Sarah (UK)** → *Find a clinic* → "Missing tooth" → compare Islamabad / Istanbul / Bangkok / Dubai with full trip cost (30s)
3. Open SmileCraft → hygiene badges, reviews → her existing implant case → live timeline (30s)
4. Log in as **Dr. Ali** → case pipeline → open Sarah → advance to the next stage with a note → **Generate aftercare (AI)** → send → WhatsApp button (60s)
5. Back as Sarah → timeline updated plus AI message in inbox (15s)
6. Log in as **Admin** → approve "Karachi Dental Care" → it now appears in search (20s)
7. Close: business model $49/month per clinic, Pakistan ⇄ world (10s)

Demo logins are in `supabase/seed.sql` (password in the file header).
