# 13: Drag-and-drop placement

**What to build:** Besides tapping, a speler can drag a tegel onto a specific vakje, with a finger on a phone or a mouse on a laptop. Dropping on a filled vakje returns the tegel that was there (or swaps them); dropping outside any vakje returns the dragged tegel. Tap-to-place remains the main interaction and keeps working exactly as before.

This is mostly screen code: it turns drags into spel actions, like taps do. It's checked by hand in a phone-sized and a laptop browser window.

See `SPEC.md` (user story 19; Implementation Decisions → Interface; Testing Decisions → Not automatically tested).

**Blocked by:** 01 (Walking skeleton: play one level-1 ronde)

**Status:** ready-for-agent

- [ ] A tegel can be dragged into a chosen vakje by touch and by mouse
- [ ] Dropping onto a filled vakje handles the existing tegel sensibly (it returns to the pool or swaps)
- [ ] Dropping outside a vakje returns the tegel
- [ ] Tap-to-place and tap-to-return still work unchanged
- [ ] If the spel module needs a "place tegel in a specific vakje" action, it is added and covered by a test
- [ ] Checked by hand in a phone-sized and a laptop browser window
