# 23: Online on GitHub Pages

**What to build:** The game is published at one fixed address on GitHub Pages, so updates never move it and Sam can play on the phone. The game asks the browser for persistent storage. Because the new address has its own browser storage, progress played from the local file does not carry over; the parent decides when to switch.

See `SPEC.md` (user story 80; Second version → Hosting).

**Blocked by:** none (best done after 14–22)

**Status:** ready-for-human (needs the parent's GitHub account and the choice of repository name and visibility)

- [ ] GitHub repository created and the local repo pushed (parent's decision and approval)
- [ ] GitHub Pages serves the game at a fixed address
- [ ] The game requests persistent storage
- [ ] Checked by hand on the phone, including dragging (the open check from ticket 13)
- [ ] README says where the game lives and that progress is per address and browser
