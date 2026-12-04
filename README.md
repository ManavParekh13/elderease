# ElderEase

A mobile app for senior citizens who live alone. It keeps medicine reminders and an emergency contact in one
place, with a large-button interface and a one-tap SOS that calls the contact.

ElderEase started as a team project (Team VybeCoderz, AfterMath 2026) with Tanish Shetty. This repository is the
app extracted from the [team repository](https://github.com/AfterMath-2026/AfterMath_VybeCoderz_Humanity) with its
full commit history, and it is where I continue developing it.

## The problem

Older adults living alone often struggle to keep track of medicines and appointments, find smartphone
interfaces too complex, and have no quick way to reach someone when something goes wrong. ElderEase tackles
that with a simple interface, reminders, and an emergency escalation path.

## What works today

- **Onboarding**: language selection (English, Hindi, Marathi), profile details, and an emergency contact.
- **Accounts and data**: sign-in with Supabase Auth; profile and contacts stored in Supabase (PostgreSQL).
- **Medicine reminders**: add a medicine with a time and the app schedules a local notification for it. Medicines
  are not saved to the database yet, so the reminder list does not survive reinstalling the app.
- **Events**: an appointments screen. It currently shows sample events held in local state; saving real events
  is on the roadmap.
- **SOS**: a one-tap SOS screen that opens the phone dialer with the emergency contact's number.
- **Escalation**: if a reminder is ignored, a timer dials the emergency contact automatically. The timer is
  currently set to 15 seconds so it can be tested quickly; it is meant to be raised to about 15 minutes
  (`lib/escalationTimer.js`).

## Tech stack

| Layer | Tools |
|---|---|
| App | React Native 0.83 with Expo SDK 55, React Navigation |
| Backend | Supabase (Auth, PostgreSQL, Row Level Security) |
| Notifications | `expo-notifications` (local scheduled notifications) |
| Languages | `i18next` / `react-i18next` |
| Builds | Expo EAS (`eas.json` has development, preview and production profiles) |

## Project structure

```
.
├── App.js                 App entry and providers
├── navigation/            Stack navigator
├── screens/               Splash, Language, Profile, Home, Medicines, Contacts, Events, SOS
├── components/            Shared buttons, cards, inputs, modals
├── services/              Supabase calls (auth, users, emergency contacts, medicines, SOS)
├── lib/                   Supabase client, i18n, notifications, escalation timer
└── context/               User context
```

## Run it locally

You need Node.js 18+, the Expo Go app (or an Android emulator), and a Supabase project.

```bash
git clone https://github.com/ManavParekh13/elderease.git
cd elderease
npm install
npx expo start
```

Then press `a` for Android or scan the QR code with Expo Go. Some features, such as scheduled notifications, work
best in a development build (`eas build --profile development`).

**Supabase setup**: create a project, copy `.env.example` to `.env` and fill in its URL and **anon** key. The anon key is
designed to be public, but only if Row Level Security is enabled on every table, so enable it and add per-user
policies. Never put the `service_role` key in the app.

## Security notes

- Every table should have Row Level Security enabled so each user can read and write only their own rows.
- Credentials are currently set directly in `lib/supabase.js`. Moving them to Expo environment variables
  (`EXPO_PUBLIC_*`) is on the roadmap.

## Roadmap

- Voice interaction (speech input and spoken prompts), the main accessibility goal, which is **not built yet**
- Persist medicines and events in Supabase (with Row Level Security) instead of local state
- Real in-app calling (for example Agora or Jitsi); today SOS uses the phone's dialer
- Caregiver dashboard so family members can see reminders and activity
- Emotional check-ins and activity insights
- Configurable escalation delay, and tests for the reminder and escalation logic

## Credits

ElderEase was first built for the AfterMath 2026 hackathon by **Team VybeCoderz** (Manav Parekh and Tanish Shetty)
in the [team repository](https://github.com/AfterMath-2026/AfterMath_VybeCoderz_Humanity). That hackathon
prototype (the screens, onboarding flow, Supabase profile insert and the first reminder/escalation timer) is
team work; this repository keeps its full commit history so contributions stay visible.

Everything in this repository after the split (December 2026) is my own work: moving config to environment
variables, the database schema and Row Level Security, persisting medicines and events, the configurable
escalation, tests, CI and deployment.
