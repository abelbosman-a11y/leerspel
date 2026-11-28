# 3. Sync through a secret gezinscode, merging by growth

Date: 2026-11-28

## Status

Accepted

## Context

Progress was kept per device and browser. The parent wants one shared progress for the whole family across phone and laptop. The child has no mail address, the parent wants it as simple as possible, the game must keep working offline, and it is a static site on GitHub Pages with no build step.

## Decision

- One Firestore document per gezin, named by a long random gezinscode. There are no accounts: the code in a link or QR code is the only key. Database rules allow getting and writing a document by id but never listing.
- Firestore is called with plain `fetch` on its REST API, not the Firebase SDK.
- Each device keeps playing from its own record and syncs by read, merge, conditional write. Merging assumes progress only grows (highest level, highest sticker count), with two explicit exceptions that must win over growth: deleted speler ids and a per-spel "started over" count.

## Alternatives considered

- Firebase or Supabase with mail login (magic link): safer, but needs a login on every device; rejected as too complicated.
- Supabase: free projects pause after a week without use, which would silently stop syncing after a holiday.
- A manual "verhuiscode" to copy progress: no database, but never automatic.
- Last-write-wins on the whole record: simpler, but two devices playing at the same time would lose progress.

## Consequences

- Anyone who gets the link can see and change the gezin's progress (names, dieren, levels, stickers). Accepted for this data.
- A sticker earned at the same moment on two offline devices can be lost.
- Speler ids must be unique across devices, which needs opslag version 3.
- Every new piece of progress needs a merge rule; a field that can shrink needs an explicit counter like "started over".
