# Glitch Exorcist

A 60-second daily arcade game for Reddit. You have seen text like `cafÃ©` where a word got mangled by the wrong text encoding. In Glitch Exorcist that corruption is a monster. Corrupted words rain down; tap them to purge them. Clean words like `café` fall too, and tapping those hurts you.

Built with Devvit Web (React, canvas, Hono, Redis) for Reddit's Game of the Day hackathon.

## How to play

1. Open the daily post and tap **PLAY**.
2. Tap **corrupted** blocks (red, jittering, for example `cafÃ©`) to exorcise them. The purged word floats up restored (`café`).
3. Do **not** tap **clean** blocks (cyan). That costs 12 integrity and breaks your combo.
4. Corrupted blocks that reach the bottom cost integrity. At zero, the system is corrupted and the run ends.
5. Every 5 purges in a row raises your combo multiplier. At 38 seconds a **boss** appears and takes 10 taps.
6. Survive 60 seconds for a bonus based on remaining integrity. Retry as often as you like; your best score of the day counts.

Everyone plays the same seeded run each UTC day, so scores are comparable. A **community purge bar** fills as everyone's purges add up. **Copy result** gives a spoiler-free line for the comments.

## How it works

- The corruption is real mojibake: each word is encoded as UTF-8 and decoded with Windows-1252 through the platform `TextDecoder` (`src/shared/game/mojibake.ts`). The restored word is the original.
- The run is deterministic from the day number (`seededRandom` in `src/shared/game/glitch.ts`), so spawn order is identical for all players.
- Rendering is a single canvas loop (`src/client/engine.ts`): particles, screen shake, chromatic text split, scanlines, glitch slices at low integrity, a boss with a health bar.
- Redis stores the daily leaderboard (sorted set), per-user plays and the community counter (`src/server/core/daily.ts`). The server clamps submitted scores to a maximum; scores are client-reported, so this is a casual leaderboard, not anti-cheat.
- A scheduled task creates a new post every day at 00:00 UTC. Moderators can also create today's post from the subreddit menu.

## Project layout

- `src/shared/` seeded RNG, word list, API types
- `src/server/` Hono routes `/api/state`, `/api/run`, plus scheduler and menu endpoints
- `src/client/` `splash.tsx` (feed card), `game.tsx` (UI shell), `engine.ts` (game loop and drawing), `components.tsx`

## Develop

```
npm install
npm run build
npm run test:types
npx devvit playtest <your-test-subreddit>
```
