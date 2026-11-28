# 24: Firebase project for the gezin

**What to build:** The parent creates a free Firebase project once, following a step-by-step guide from the developer: a Firestore database in Europe, no billing, no sign-in methods. The developer then adds the database rules (`firestore.rules`: get and write one `gezinnen/{code}` document by id when the id is at least 24 characters, never list, limited size) and a settings file `data/firebase.js` with the public project id and API key (strict JSON in a script, ADR 0001), and checks from the laptop that a test document can be written and read but the collection can't be listed.

See `SPEC.md` (user story 90; Third version → Gezin and gezinscode, Talking to Firebase, Firebase setup) and `docs/adr/0003`.

**Blocked by:** none

**Status:** ready-for-human (the parent's Google account; the developer writes the guide first)

- [ ] Step-by-step guide written for the parent (Dutch, what to click)
- [ ] Firebase project with Firestore in Europe created by the parent; project id and web API key handed over
- [ ] `firestore.rules` written and published; get/write by id works, listing and short ids are refused (checked with `fetch`/curl)
- [ ] `data/firebase.js` with the public settings, and the API key restricted to the GitHub Pages address
