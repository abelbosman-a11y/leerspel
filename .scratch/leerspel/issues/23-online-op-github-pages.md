# 23: Online on GitHub Pages

**What to build:** The game is published at one fixed address on GitHub Pages, so updates never move it and Sam can play on the phone. The game asks the browser for persistent storage. Because the new address has its own browser storage, progress played from the local file does not carry over; the parent decides when to switch.

See `SPEC.md` (user story 80; Second version → Hosting).

**Blocked by:** none (best done after 14–22)

**Status:** ready-for-human (only the check on the phone is left)

- [x] GitHub repository created and the local repo pushed (parent's decision and approval)
- [x] GitHub Pages serves the game at a fixed address
- [x] The game requests persistent storage
- [ ] Checked by hand on the phone, including dragging (the open check from ticket 13)
- [x] README says where the game lives and that progress is per address and browser

## Comments

- Public repository `leerspel`, at https://abelbosman-a11y.github.io/leerspel/. Before publishing, the history was rewritten: the child's name is replaced by Sam everywhere (also the storage key, now `leerspel`), and commits use the GitHub noreply address.
- Because the storage key changed, progress saved by the local file under the old key is not read any more.
