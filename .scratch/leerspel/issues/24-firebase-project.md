# 24: Firebase project for the gezin

**What to build:** The parent creates a free Firebase project once, following a step-by-step guide from the developer: a Firestore database in Europe, no billing, no sign-in methods. The developer then adds the database rules (`firestore.rules`: get and write one `gezinnen/{code}` document by id when the id is at least 24 characters, never list, limited size) and a settings file `data/firebase.js` with the project id (strict JSON in a script, ADR 0001), and checks from the laptop that a test document can be written and read but the collection can't be listed.

See `SPEC.md` (user story 90; Third version → Gezin and gezinscode, Talking to Firebase, Firebase setup) and `docs/adr/0003`.

**Blocked by:** none

**Status:** done

- [x] Step-by-step guide written for the parent (Dutch, what to click)
- [x] Firebase project with Firestore in Europe created by the parent; project id handed over
- [x] `firestore.rules` written and published; get/write by id works, listing and short ids are refused (checked with `fetch`/curl)
- [x] `data/firebase.js` with the project id (no API key needed for the REST API)

## Comments

- Project `leerspel-50433`. The Firestore REST API works without an API key: the rules decide what is allowed. So there is no key to restrict either.
- `firestore.rules` is in the repository; the parent pastes it into Firebase → Firestore Database → Rules and presses Publish. On 2026-11-28 every request was still refused (rules not published yet).
- Rules published by the parent. Checked with curl: an unknown long code reads as 404; create, conditional update, and both kinds of lost race (409 ALREADY_EXISTS, 400 FAILED_PRECONDITION) behave as the code expects; extra fields, short codes, listing and deleting are refused (403); the PATCH preflight from GitHub Pages is allowed.
