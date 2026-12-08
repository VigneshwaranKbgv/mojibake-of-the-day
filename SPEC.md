# Mojibake of the Day (Reddit Game of the Day entry)

**Pitch:** Every day a message arrives mangled ("Ã©â€™" gibberish). Name the wrong encoding that broke it, then decode the original. Streaks, and a share comment.

## Judging fit (equal weights)
- Delightful UX: one-screen game, 3 taps to first play, contextual hints.
- Polish: Devvit Rules compliant, README, public test subreddit.
- Reddity: everyone has seen garbled text; comment thread = "I decoded it in N tries".
- Daily content: deterministic puzzle per UTC day (`src/game/daily.ts`), ~10 sentences now, grow to 30+.

## Done
- Pure game logic (garble, daily selection) with tests. Uses the built-in TextDecoder, so no hand-made tables.

## Not done (needs a Devvit account at developers.reddit.com)
- Devvit Web wiring (use the official Devvit Web starter), Interactive Post UI (React), Redis for streaks and stats, scheduled daily post, test subreddit, README for judges.
- Demo video < 1 min, text description, app link, test post link.

## Submission checklist (deadline Dec 8 2026 6:00 PM PT = Dec 9 7:30 AM IST)
App link, test subreddit and post (public, < 200 members), README.md in app root, description, optional video, optional public repo, optional feedback survey ($200 prize), optional Devvit Helpers ($500 prize).
