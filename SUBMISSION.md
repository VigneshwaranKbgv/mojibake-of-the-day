# Glitch Exorcist: submission drafts

## Devpost fields

**Project name:** Glitch Exorcist

**Tagline (short):** A 60-second daily arcade game where text corruption is the monster.

**Description (paste into Devpost):**

You have seen text like `cafÃ©` where a word got mangled by the wrong text encoding. It is called mojibake, and in Glitch Exorcist it is the enemy.

Every day a new post drops a 60-second run. Words rain down the screen. Some are corrupted (`cafÃ©`, `seÃ±or`), some are clean (`café`, `señor`). Tap the corrupted ones to purge them and watch the original word float back. Tap a clean one and you take damage. All blocks look identical, so you win by reading, not by colour: corruption always leaves a trace of `Ã`, `Â` or `â`.

**What makes it fun**
- Four escalating levels: Warm-up, Swarm, Sway & Boss, Chaos
- A boss at 38 seconds that takes 10 hits
- Swipe to slice several blocks in one move
- Combo multipliers, plus a chain reaction on every 10th purge in a row
- Power-ups: UTF-8 blast (clears all corruption), SLOW, 2X score, SHIELD
- Synth sound effects and phone haptics, with a mute button

**Why it works as a daily game**
- Everyone gets the same seeded run each UTC day, so scores compare fairly
- A rotating daily twist (Turbo, Chill, Drought, Fortified, Swamp, Swarm, Titan) changes the rules each day
- A daily leaderboard with crowns for the top three
- A community purge bar that fills with everyone's purges
- A spoiler-free emoji result card for pasting in the comments (`🟩🟩🟩🟩🟩🟩⬛⬛⬛⬛`)

**How it is built:** Devvit Web with React, a single canvas game loop, Hono server routes, and Redis for the leaderboard, plays and the community counter. The corruption is real: each word is encoded as UTF-8 and decoded as Windows-1252, so the game teaches something true about text. A scheduled task creates the daily post at 00:00 UTC.

**Known limit:** scores are reported by the client and the server only caps them, so the leaderboard is casual, not anti-cheat.

## Demo video script (under 60 seconds)

Record on a phone-sized window. Screen-record, add captions (no voice needed, or a short voiceover).

| Time | Show | Caption / voiceover |
|------|------|---------------------|
| 0:00 to 0:05 | Reddit feed with the Glitch Exorcist post, tap PLAY | "Text is rotting. Can you exorcise it?" |
| 0:05 to 0:12 | Intro screen: twist banner, rules | "A new twist every day" |
| 0:12 to 0:25 | Level 1 gameplay: tap `cafÃ©`, restored word floats up, combo builds | "Tap corrupted words. Leave clean ones alone." |
| 0:25 to 0:35 | Swipe slicing several, grab a UTF-8 blast or shield | "Swipe to slice. Power-ups clear the screen." |
| 0:35 to 0:45 | Boss warning and boss fight, screen shake | "Survive the boss." |
| 0:45 to 0:55 | Result screen: score, leaderboard crowns, community bar, Copy result | "Same run for everyone. Climb the daily board." |
| 0:55 to 1:00 | Title card with subreddit name | "Glitch Exorcist. New run every day." |

**Tips:** turn sound on for the recording, start from a fresh post so the leaderboard shows a few names (play 2 or 3 runs first), and keep level 1 to one clean take.

## Submission checklist

- [ ] App link (from `devvit upload`, listing page)
- [ ] Public test subreddit link (r/mojibake_daily, under 200 members) and the post link
- [ ] README.md in the app root (done)
- [ ] Description above, demo video link (optional)
- [ ] Public repo link (optional, needs your OK to push)
- [ ] Feedback survey ($200 prize) and Devvit Helpers ($500 prize), both optional
- [ ] Deadline: Dec 8, 6:00 PM PT = Dec 9, 7:30 AM IST
