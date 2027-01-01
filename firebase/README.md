# Firestore rules

Security rules for the `careb-a472b` project, based on issues #12 and #13.
The document types used by the app are in `mobile/src/data/schema.ts`: change both together.

```bash
npm install
npm test        # runs the rules on a local emulator (needs Java 21+), never touches the real project
npm run deploy  # needs `npx firebase login` and access to the project
```

**`npm run deploy` replaces the rules that are in the Firebase console.** Compare them first.
