# Spec: Leerspel, a Dutch spelling game for groep 3

Status: ready-for-agent

Vocabulary follows `GLOSSARY.md` (woord, klank, tegel, vakje, afleider, level, ronde, fout, herhaalstapel, oefenwoord, sticker, speler).

## Problem Statement

Sam is 6, in groep 3, and learning to read and write with Veilig Leren Lezen. She has learned nearly all klanken, but she needs lots of playful practice turning a spoken word into the right klanken in the right order. Existing apps are mostly English, don't follow how Dutch schools teach klanken (`aa`, `oe`, `ij` as one sound), or are full of ads and text she can't read yet. Her parents want a simple, calm game she can play on a phone or a laptop. It should get harder as she gets better, and it should bring back the words she gets wrong until they stick. Siblings should be able to play it too, each with their own progress.

## Solution

A Dutch spelling game that runs in the web browser on a phone or a laptop. A speler picks themselves on the start screen and chooses a level. In each ronde of 8 woorden they see a picture and a row of empty vakjes, one per klank, plus shuffled tegels showing klanken (sometimes with afleiders). They tap tegels into the vakjes and press ✓.

Wrong tegels are marked and go back, and the speler gets one more try. After that, the correct woord is shown. Woorden with a fout are played once more at the end of the ronde (the herhaalstapel) and come back at the start of later rondes as oefenwoorden. A good ronde unlocks the next of 12 levels. Every finished ronde earns a sticker for the speler's stickerboek.

The game is in Dutch, uses minimal text and big icons, and needs no reading to play. The first version runs locally by opening the page on the laptop. Hosting on GitHub Pages and syncing progress across devices come later.

## User Stories

### Spelers

1. As a speler, I want to see a start screen with a big button for every speler, so that I can start playing by tapping my own name.
2. As a speler, I want my button to show my name and an animal picture I chose, so that I can recognise my button without reading.
3. As a parent, I want to add a new speler with a "+" button by typing a name, so that a sibling can also play.
4. As a new speler, I want to choose an animal picture for myself, so that the game feels like mine.
5. As a speler, I want my own levels, oefenwoorden and stickerboek, separate from other spelers, so that my sibling's progress doesn't mix with mine.
6. As a parent, I want to delete a speler with a long press and a confirmation, so that progress can't be wiped with a single accidental tap.
7. As a speler, I want the game to remember my progress when I close and reopen it on the same device, so that I don't have to start over.

### Choosing a level

8. As a speler, I want to see all 12 levels with the locked ones clearly locked, so that I know what I can play and what is still coming.
9. As a speler, I want to pick any unlocked level, so that I can play an easier level again when I want to feel confident.
10. As a new speler, I want level 1 to be unlocked from the start, so that I can play right away.
11. As a speler, I want to clearly see which level I've reached, so that I feel proud of my progress.

### Playing a woord

12. As a speler, I want to see a big, clear picture of the woord, so that I know which word to spell.
13. As a speler, I want to see one empty vakje per klank, so that I know how many sounds the word has.
14. As a speler, I want each tegel to show one klank (like `aa` or `oe` as one tegel), so that it matches how I learn at school.
15. As a speler, I want all tegels in lowercase, in a font where the letters look like the ones I write, so that I'm not confused by capitals or unfamiliar letter shapes.
16. As a speler, I want the tegels shuffled, so that I really have to think about the order.
17. As a speler, I want to tap a tegel to put it in the first empty vakje, so that placing tegels is easy with small fingers.
18. As a speler, I want to tap a placed tegel to send it back, so that I can fix a mistake before pressing ✓.
19. As a speler, I want to also be able to drag a tegel to a specific vakje, so that I can place it where I want.
20. As a speler, I want the ✓ button to only be usable when all vakjes are filled, so that I don't check a half-finished word.
21. As a speler, I want the woord to be checked only when I press ✓, so that I can think about and fix the whole word myself first.
22. As a speler, I want a happy animation when my word is right, so that I feel rewarded.
23. As a speler, I want wrong tegels to turn red and go back while the right ones stay, so that I can see what to fix and try again.
24. As a speler, I want to see the correct word in a friendly way after my second wrong try, so that I learn it and am not stuck.
25. As a speler, I never want to see a score go down, a buzzer or a "fail" message, so that the game stays fun and safe.
26. As a speler in a harder level, I want afleiders among the tegels, so that I have to really know which klanken belong in the word.

### Rondes

27. As a speler, I want a ronde to have 8 woorden, so that it's short enough to finish.
28. As a speler, I want to see how far I am in the ronde, so that I know when it ends.
29. As a speler, I want to play the woorden I got wrong once more right after the 8 woorden (the herhaalstapel), so that I practise them while they're fresh.
30. As a speler, I want the herhaalstapel to be played only once and not repeat endlessly, so that a ronde doesn't drag on.
31. As a speler, I want a sticker at the end of every finished ronde, so that I have something to collect.
32. As a speler, I want to see my stickerboek, so that I can look at all the stickers I've earned.
33. As a speler, I want to be able to stop a ronde halfway and go back home, so that I'm not trapped in a game.

### Oefenwoorden

34. As a speler, I want a woord I got wrong to come back at the start of later rondes, so that I keep practising it until I know it.
35. As a speler, I want at most 3 oefenwoorden at the start of a ronde, so that a ronde isn't only hard words.
36. As a speler, I want oefenwoorden from any level I've played to come back, even when I play another level, so that I don't forget them.
37. As a speler, I want an oefenwoord to stop coming back after I've spelled it right twice in a row on the first try, so that words I've learned leave the list.
38. As a speler, I want a woord I get wrong again to stay an oefenwoord and start counting from zero, so that it really sticks before it disappears.

### Levels and progress

39. As a speler, I want the next level to unlock when I finish a ronde with at most 1 fout, so that I go up when I'm ready.
40. As a speler, I want the game to continue straight into the newly unlocked level, so that I feel I'm moving forward.
41. As a speler, I want only my first attempt at each of the 8 woorden to count towards unlocking, so that the herhaalstapel and second tries don't change whether I passed.
42. As a speler, I want to replay a level I didn't pass without losing anything, so that I can try again.
43. As a speler, I want the levels to slowly get harder: short vowels, long vowels, two-letter klanken, afleiders, consonant clusters, sch/ng/nk/ch, longer words, two-syllable words, so that each step is only a little bit harder.
44. As a speler, I want woorden within a level not to repeat inside one ronde (apart from the herhaalstapel), so that every woord in the 8 is different.

### Interface and devices

45. As a speler who is still learning to read, I want to be able to play without reading any text, so that I can play on my own.
46. As a parent, I want all text in the game to be in Dutch, so that it fits how Sam learns.
47. As a speler, I want the game to fit a phone screen held upright, with big tap targets, so that it's comfortable on a phone.
48. As a speler, I want the game to also work on a laptop with a mouse, so that I can play there too.
49. As a parent, I want to open the game on the laptop by just opening the page, with no installation, so that it's easy to start.
50. As a parent, I want no ads, no accounts and no internet needed to play locally, so that it's safe and simple.

### Woordenlijst

51. As a parent, I want every woord to be a simple Dutch noun that a 6-year-old knows and that has a clear picture, so that the picture leaves no doubt about the word.
52. As a parent, I want each level's woorden to only use the klanken and patterns of that level, so that the difficulty matches the level.
53. As a developer, I want a check that every woord has a picture and that its klanken together spell the woord, so that broken entries are caught before Sam sees them.

## Implementation Decisions

- **Platform and language**: A static website in plain HTML, CSS and JavaScript. There is no framework and no build step, so the game runs by opening the page in a browser (also from the local file system) and can later be put on GitHub Pages unchanged. Python was considered but doesn't fit: Python in the browser (Pyodide) is too heavy for a phone, and a Python server rules out free static hosting.
- **Modules**:
  - **Spel (game core)**: owns all rules and state of a speler's game: building a ronde, placing and removing tegels, checking on ✓, the second-try rule, the herhaalstapel, oefenwoord bookkeeping, level unlocking and sticker awarding. It contains no screen or browser code. Its interface is small and action-shaped, roughly: start a ronde for a speler at a level; place a tegel; remove a tegel; press ✓ (returns the outcome: correct, try again with the wrong vakjes marked, or shown-correct); move to the next woord; finish the ronde (returns the sticker earned and whether a level unlocked). It can also be asked for the current state to render.
  - **Opslag (storage)**: loads and saves all spelers and their progress. It is passed into the spel module from outside. Version 1 stores everything in the browser's local storage, as one versioned record so that it can be migrated later. A Firebase-backed version can replace it later behind the same interface without changes to the spel module.
  - **Woordenlijst (word list data)**: per level, a list of woorden. Each woord has its spelling, its klanken in order, and its picture. The data lives in a plain data file, separate from code.
  - **Scherm (UI)**: renders screens (speler choice, level choice, playing a woord, end of ronde, stickerboek) from spel state, and turns taps and drags into spel actions. It's kept thin.
  - **Randomness**: the spel module takes its source of randomness (for picking and shuffling woorden and tegels) from outside, so rondes can be reproduced in tests.
- **Rules (settled)**:
  - A ronde is 8 woorden: first up to 3 oefenwoorden (from any level, oldest first), then new woorden from the chosen level. No woord appears twice among the 8.
  - The ✓ check happens only when all vakjes are full. Tegels in the wrong vakje are marked and returned and correct ones stay. A second wrong ✓ shows the correct woord. A woord is a fout if the first ✓ was wrong.
  - Because tegels carry klanken, two identical tegels (e.g. two `p` tegels) are interchangeable. Correctness compares the klank in each vakje, not tegel identity.
  - Afleiders: none in levels 1 to 3, 1 in level 4, then increasing to 3 in level 12, per the level table. Afleiders are klanken from the same level that don't occur in the woord.
  - After the 8 woorden, the herhaalstapel (this ronde's fouten) is played exactly once. Its results don't affect unlocking.
  - The next level unlocks when a ronde had at most 1 fout among the first attempts of its 8 woorden. The game then continues into the new level.
  - An oefenwoord has a streak counter. A correct first try raises it, a fout resets it to 0, and at 2 it stops being an oefenwoord.
  - Every finished ronde (including its herhaalstapel) earns one sticker. A ronde abandoned halfway earns none and doesn't unlock anything, but fouten made so far do become oefenwoorden.
- **Level ladder** (12 levels, about 20 to 30 woorden each; more can be added later):
  1. 3 klanken, short vowels (kat, vis, bal, pop)
  2. 3 klanken, long vowels aa/ee/oo/uu (maan, boom, vuur)
  3. 3 klanken, oe/ie/ui/eu/ij/ei (voet, muis, ijs, geit)
  4. Levels 1 to 3 mixed, 1 afleider
  5. Consonant cluster at the end (kast, tent, wolf)
  6. Consonant cluster at the start (slak, krab, step)
  7. Both, up to 5 klanken (klok, fiets, trein)
  8. sch-, -ng, -nk, ch (schoen, ring, bank)
  9. 4 to 6 klanken, 2 afleiders
  10. Two-syllable words (konijn, tomaat, ballon)
  11. Longer words (olifant, banaan, paraplu)
  12. Mixed hard words, 3 afleiders
- **Klanken**: tegels follow Veilig Leren Lezen: multi-letter klanken (aa, ee, oo, uu, oe, ie, ui, eu, ij, ei, ou, au, ch, sch where taught as a unit, ng, nk) are one tegel. Single-letter tegels may appear in a later version but are out of scope now.
- **Pictures**: Microsoft Fluent Emoji (3D style, MIT license), bundled with the game so every device shows the same picture. Woorden without a fitting picture are left out of the list. The source can be swapped later (e.g. AI-generated images) because each woord refers to its picture through the woordenlijst.
- **Speler data**: each speler has an id, a name, an animal picture, the highest unlocked level, their oefenwoorden (woord plus streak) and their stickers. There is no password and no parent lock. Deleting needs a long press and a confirmation.
- **Interface**: Dutch, minimal text, icons for actions (✓, ←, 🏠). Portrait phone layout first, also usable with a mouse. Large tap targets. Tap to place is the main interaction and drag-and-drop is supported. A child-friendly font with single-storey `a` and `g`.
- **Rewards**: stickers are animal or fun pictures from the same picture set, collected in a stickerboek per speler.

## Testing Decisions

- **What a good test is**: tests use the spel module's public interface the way a speler would. They start a ronde, place and remove tegels, press ✓ and finish rondes. Then they assert on outcomes the speler would notice: was the woord right, which vakjes were marked wrong, what's on the herhaalstapel, which oefenwoorden open the next ronde, did a level unlock, was a sticker earned. Tests don't reach into internal data structures or private helpers, so the inside can be refactored freely.
- **One seam**: the spel module is the only automated test seam. Tests pass in an in-memory opslag and a fixed randomness source, so every ronde is reproducible and no browser is needed.
- **Key scenarios to cover**: a perfect ronde unlocks the next level; a ronde with 2 fouten doesn't unlock; second tries and the herhaalstapel don't count towards unlocking; the herhaalstapel contains exactly the fouten and is played once; oefenwoorden open the next ronde (at most 3, any level); the streak reset and removal after 2 correct first tries; interchangeable identical klanken; ✓ is rejected while vakjes are empty; an abandoned ronde gives no sticker; progress survives a reload through opslag; spelers' progress stays separate.
- **Test runner**: JavaScript tests run with Node's built-in test runner. Node.js is installed on the development laptop as a development-only tool, and the game itself needs nothing. If installing Node is not wanted, the fallback is a test page opened in the browser.
- **Woordenlijst checks**: a small Python script with pytest checks the data: every woord has a picture file, its klanken joined together spell the woord, there are no duplicates, every level has enough woorden for a ronde, and the early levels only use the klanken patterns they allow. (The mixed levels deliberately reuse woorden: level 4 from levels 1 to 3, level 9 the 4-6 klank woorden of levels 5 to 8, and level 12 the hardest woorden of levels 10 and 11. No other woord is in two levels.)
- **Not automatically tested**: the screen code (layout, animations, tap and drag handling). It's checked by hand in a phone-sized and a laptop browser window.
- **Prior art**: none. This is a new project.

## Out of Scope

- Sound: no spoken words, no klank sounds, no sound effects (planned for later, e.g. a 🔊 button).
- Hosting on GitHub Pages (planned for after the game works locally).
- Syncing progress across devices, Firebase or any account system (planned later, behind the opslag interface).
- Single-letter tegels and spelling rules like open/closed syllables (bomen/boom) or -d/-t endings.
- AI-generated or custom pictures.
- A parent dashboard, statistics or progress reports.
- Capital letters, sentences, or handwriting input.
- Offline installation as an app (PWA manifest and offline cache).
- Languages other than Dutch.

## Further Notes

- The project folder is synced by OneDrive. It isn't a git repository yet; turning it into one is part of the later GitHub Pages step.
- The parent (a data scientist working mainly in Python) does not intend to edit the woordenlijst by hand. It is maintained by the developer (agent), but it must stay a readable data file.
- Woorden must be unambiguous from the picture alone, since there's no sound yet (e.g. avoid a cat picture that could be *kat* or *poes*; pick one and use it consistently, preferring the word Veilig Leren Lezen uses).
- Ideas parked for later: tile sounds via recorded clips, a speaker button with Dutch speech, letter-tile levels for spelling rules, nicer or AI-generated pictures.
