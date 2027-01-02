# Firestore rules

Security rules for the `careb-a472b` project, based on issues #12 and #13.
The document types used by the app are in `mobile/src/data/schema.ts`: change both together.

```bash
npm install
npm test        # runs the rules on a local emulator (needs Java 21+), never touches the real project
npm run deploy  # needs `npx firebase login` and access to the project
```

**`npm run deploy` replaces the rules that are in the Firebase console.** Compare them first.

## Emulators for the app (bookings)

Bookings are stored in `bookings/{id}` (see `mobile/src/data/schema.ts`). The rules only accept a new
booking if the caregiver has a `caregivers/{id}` document that is approved and has payments enabled.
Clients in the app pick caregivers from `mobile/src/data/mock.ts`, so for local development those
people are copied into the local emulators:

```bash
npm install
npm run emulators   # terminal 1: Auth (9099) + Firestore (8080), project careb-a472b
npm run seed        # terminal 2: mock caregivers + their login accounts (safe to re-run)
```

`seed.mjs` writes only to the emulators (`127.0.0.1`), never to the real project:

- `users/{id}` and `caregivers/{id}` for the 6 mock caregivers (`mb`, `ev`, `jc`, `sa`, `lg`, `nf`).
  `mb`, `ev`, `jc` and `lg` are approved with `chargesEnabled: true`; `sa` and `nf` stay pending,
  so booking them is refused (same as the "not verified" badge in the app).
- a Firebase Auth account for each one: `<id>@careb.test`, password `careb1234`, uid = the id.
  Log in as e.g. `mb@careb.test` to see the requests sent to Maria Borg, accept them, check in and out.

Point the app at the emulators with an env file (not committed, leave it out for the real project):

```bash
cd ../mobile
echo "EXPO_PUBLIC_FIREBASE_EMULATOR_HOST=localhost" > .env.local
# 10.0.2.2 for the Android emulator, your computer's LAN IP for a physical phone
npx expo start
```

Emulator data lives in memory, so run `npm run seed` again after restarting the emulators.
The real project has no caregiver documents yet; until they are added there, booking a mock
caregiver in the app shows "This caregiver can't take bookings yet."
