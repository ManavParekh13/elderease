# ElderEase

[![CI](https://github.com/ManavParekh13/elderease/actions/workflows/ci.yml/badge.svg)](https://github.com/ManavParekh13/elderease/actions/workflows/ci.yml)
[![Uptime](https://github.com/ManavParekh13/elderease/actions/workflows/uptime.yml/badge.svg)](https://github.com/ManavParekh13/elderease/actions/workflows/uptime.yml)

**Live web demo:** https://elderease-mocha.vercel.app · **Android APK:** not published yet (see [Releases](https://github.com/ManavParekh13/elderease/releases))

ElderEase is a mobile app for older adults who live alone. It keeps daily medicine reminders, appointments and
emergency contacts in one place, with large buttons, and a safety net: if a reminder is not confirmed in time,
the app opens the phone dialer to call a family member.

Built with React Native (Expo SDK 55) and Supabase (Auth + Postgres with Row Level Security).

| Home | Missed-reminder prompt | Settings |
|---|---|---|
| ![Home](docs/screenshots/home.png) | ![Reminder](docs/screenshots/reminder.png) | ![Settings](docs/screenshots/settings.png) |

> On the web demo you can **create an account** (data is stored in Supabase, protected by Row Level Security) or choose
> **"Use on this device only"** (data stays in your browser's local storage). New accounts must confirm their email
> before signing in. Reminders, escalation and calls need the Android app (see below).

## Status

| Feature | Status | Notes |
|---|---|---|
| Onboarding (language, account, profile, emergency contacts) | ✅ real | Hindi and Marathi translate the onboarding labels only; the rest of the UI is English |
| Medicines: add, list, delete, mark taken | ✅ real | Saved on the device; also in Supabase when signed in |
| Daily medicine reminder notification | 🟡 partial | Real local notification on Android/iOS (`expo-notifications`). Not on web. No push server |
| Escalation after a missed reminder | 🟡 partial | Opens the dialer with the contact's number **only while the app is open**. See [What happens on escalation](#what-happens-on-escalation) |
| Configurable escalation delay | ✅ real | Per user, default 15 min, 1 min to 1 h (enforced in the app and by a database check) |
| Events / appointments | ✅ real | Add, list upcoming, delete. No reminders for events |
| Emergency contacts + "Call" button | ✅ real | Opens the phone dialer. Not on web |
| SOS screen | 🟡 partial | Opens the dialer for the first contact. No SMS, no location sharing |
| Accounts and cloud sync (Supabase) | ✅ real | Email + password with email confirmation; live project connected to the web demo. Supabase's built-in email sender allows only a few emails per hour, so a burst of sign-ups can hit the limit |
| Row Level Security | ✅ real | Every table, scoped to `auth.uid()`; tested in CI (PGlite) and against the live project with two real accounts |
| Offline cache | 🟡 partial | Reads fall back to the cached copy when offline; writes need a connection (no queue) |
| Web demo | ✅ real | Vercel; accounts (Supabase) or device-only mode |
| Android APK | ❌ not built yet | EAS profile ready; build is a manual step (see [Android APK](#android-apk)) |
| Voice input, caregiver dashboard, SMS alerts | ❌ not built | Roadmap |

## What happens on escalation

This is exactly what the code does, and nothing more:

1. When you add a medicine, the phone schedules a **local notification** that repeats every day at that time
   (`lib/notifications.js`). No server is involved.
2. When the notification arrives while the app is open, or when you tap it, ElderEase shows a full-screen
   **"Time for …"** prompt with an **I took it** button and starts a countdown (your escalation delay).
3. **I took it** marks the medicine as taken for today and cancels the countdown.
4. If the countdown runs out, ElderEase **opens the phone's dialer** with your first emergency contact's number
   (`tel:` link, `lib/call.js`). **The person still has to press Call**: Android does not let an app place a call
   on its own without extra permissions this app does not request.

What it does **not** do:

- It does **not** send an SMS, a push notification to the family member, or an automatic phone call.
- It does **not** run in the background: if the app is closed or the phone is locked when the countdown runs
  out, nothing happens (JavaScript timers do not run then). The escalation logic is tested
  (`__tests__/escalationPolicy.test.js`, `__tests__/ReminderProvider.test.js`), but this background
  limitation is real.
- It does **not** share your location (the old SOS screen claimed it did; that text was removed).
- On the **web demo** there are no notifications or calls. **Try a test reminder** shows the prompt directly,
  and when the countdown ends it shows a message instead of dialing.

## What doesn't work on the web

Shown in the app as well (welcome screen, Settings, and a banner on every screen):

- Medicine reminder notifications (scheduled local notifications)
- Automatic escalation after a missed reminder (no reminder fires on web)
- Calling an emergency contact (the browser has no phone dialer)
- Background tasks: on every platform, reminders are local notifications and the escalation timer runs only
  while the app is open

## Run it locally

Requires Node.js 20+ (CI uses 22).

```bash
git clone https://github.com/ManavParekh13/elderease.git
cd elderease
npm ci
cp .env.example .env     # optional: without Supabase values the app runs in "this device only" mode
npm start                # then press a (Android), w (web), or scan the QR code with Expo Go
```

| Script | What it does |
|---|---|
| `npm start` / `npm run android` / `npm run ios` / `npm run web` | Expo dev server |
| `npm test` | Jest (`jest-expo` + Testing Library): logic, store and screen tests |
| `npm run test:db` | Runs the SQL migrations in Postgres (PGlite) and checks RLS with two users |
| `npm run lint` | ESLint (`eslint-config-expo`), warnings fail |
| `npm run build:web` | `expo export --platform web` into `dist/` |

## Supabase setup (cloud accounts)

1. Create a free project at [supabase.com](https://supabase.com).
2. In the **SQL editor**, run the files in `supabase/migrations/` in order (schema → RLS → health). Or, with the
   Supabase CLI, `supabase link` and `supabase db push`.
3. Run `supabase/inspect_rls.sql` to see that RLS is on and which policies exist.
4. Put the project URL and **anon** key in `.env` (`EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`).
   The anon key is public by design; RLS is what protects the data. **Never** put the `service_role` key in the
   app or the repo.
5. Optional: check RLS on the live project with two test users (Authentication → Users → Add user, then add their
   credentials to `.env`): `node --env-file=.env scripts/verify-rls-live.mjs`. It prints only PASS/FAIL lines.

### Live project status

The live project is the original hackathon project, upgraded with these migrations on 2026-12-05. Its old
`users` table had RLS off, so anyone with the public anon key could read it. It is now archived as
`users_legacy_hackathon` (data kept, RLS on, no API access) by `20261204000000_archive_legacy_users.sql`.
Results of `scripts/verify-rls-live.mjs` against the live project (two real test accounts):

```
PASS  B can insert own contact
PASS  A reads only own contacts (0 rows, none of B's)
PASS  A gets 0 rows when asking for B's contact by id
PASS  A's update of B's contact affects 0 rows
PASS  A cannot insert a contact owned by B
PASS  A reads only own profile row
PASS  Signed-out (anon) cannot read contacts
PASS  Signed-out (anon) can read health
```

`supabase db push` fails on this older project (the CLI cannot create its temporary login role), so the
migrations were applied with `supabase db query --remote -f` in a single transaction. The auth settings (Site URL =
the web demo) are in `supabase/config.jsonc` and are applied with `supabase config push`.

### Data model and security

| Table | Rows belong to | Policy |
|---|---|---|
| `users` (profile, language, escalation delay) | `id = auth.uid()` | select/insert/update/delete own row only |
| `emergency_contacts` | `user_id` | own rows only |
| `medicines` | `user_id` | own rows only |
| `events` | `user_id` | own rows only |
| `health` | none (one row, `status = 'ok'`) | public read-only, for the uptime check |

The `anon` role has no privileges on user tables. `supabase/tests/rls.test.mjs` creates two users and checks that
user A cannot read, update, delete or insert user B's rows, that signed-out access is denied, and that the
escalation delay limits are enforced by the database. CI runs it on every push.

## Android APK

The `preview` profile in `eas.json` builds an installable APK (free EAS tier).

```bash
npm i -g eas-cli
eas login
eas init                                   # only if the projectId in app.json isn't on your account
eas env:create --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value "https://<ref>.supabase.co" --visibility plaintext
eas env:create --environment preview --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "<anon key>" --visibility plaintext
eas build --platform android --profile preview
scripts/release-apk.sh v1.0.0 <apk-url-from-the-build-page>   # creates a GitHub Release with the APK
```

Skip the two `eas env:create` lines to build a device-only APK.

## Deployment and uptime

- **Web:** Vercel (Hobby), configured by `vercel.json` (`expo export --platform web`, output `dist/`). The Vercel
  project is connected to this repo, so every push to `main` redeploys. For cloud accounts on the web demo, add
  the two `EXPO_PUBLIC_SUPABASE_*` variables in Vercel → Settings → Environment Variables and redeploy.
- **CI** (`.github/workflows/ci.yml`): lint, Jest, RLS tests, `expo install --check`, web export.
- **Uptime** (`.github/workflows/uptime.yml`): once a day until 2027-01-08, checks the web demo, and makes one
  read-only Supabase REST call (`/rest/v1/health`) using the `SUPABASE_URL` variable and the `SUPABASE_ANON_KEY`
  secret. The query also keeps the free Supabase project from being paused for inactivity. Without those two
  values, the database step only logs a warning.

## Project structure

```
App.js, index.js        entry: providers + navigator
navigation/             onboarding stack, then bottom tabs (Home, Medicines, Events, Contacts, Settings) + SOS
screens/                one file per screen
context/AppContext.js   session, profile and data, built on services/store.js
context/ReminderContext reminder prompt + escalation countdown
services/store.js       local-first store: AsyncStorage cache, Supabase when signed in
lib/                    config (env), schedule + escalation logic (pure, unit tested), notifications, dialer
supabase/               migrations, RLS inspection SQL, RLS tests
__tests__/              Jest tests
```

## Credits

ElderEase was first built for the AfterMath 2026 hackathon by **Team VybeCoderz** (Manav Parekh and Tanish Shetty)
in the [team repository](https://github.com/AfterMath-2026/AfterMath_VybeCoderz_Humanity). That hackathon
prototype (the screen designs, onboarding flow, Supabase profile insert and the first reminder/escalation timer) is
team work. This repository keeps its full commit history, so contributions stay visible.

Everything in this repository after the split (December 2026) is my own work: config from environment variables,
the database schema and Row Level Security, persistence for medicines, events and contacts, accounts and
device-only mode, the reminder → escalation flow with a configurable delay, the tests, CI, the web deployment and
the uptime check.

Note: the git history contains the URL and anon key of the original hackathon Supabase project. Anon keys are
public by design, and that project no longer exists.
