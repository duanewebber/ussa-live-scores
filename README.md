# ussa-live-scores
Live results site for the USSA Beach Volleyball Championships 2026 (https://ussa.complyos.co.za), built to be reused for any beach or indoor volleyball tournament.

## How it fits together
| Piece | Where | Changes need a Netlify deploy? |
|---|---|---|
| Page code (`index.html`, `sw.js`, icons, manifest) | Netlify site `ussa-complyos`, bundled as `site/ussa-site.zip` | Yes (about 15 credits) |
| Fixtures, teams, players and event settings | `site/schedule.json` (read live by the page) | No |
| Scores | `scores.json` (read live, checked every 45 s) | No |

## What the page does
- On court now: every court with the live match, referee and next match.
- Follow my team: a visitor picks a team once; the page leads with its next match, court, time, refereeing duty and record.
- Team pages (`#team/<slug>`): players, ranking, pool place, seed, final place and ranking points, every match and refereeing duty.
- Match pages (`#m/<number>`): score, referee, and where the winner and loser go next.
- Shareable result cards: an Instagram-sized image for any finished match, shared straight to WhatsApp, Instagram and so on.
- Visual brackets for the championship and all placement brackets, built automatically from the "Winner Mxx" links.
- Works offline: after one visit the page opens with no signal and shows the last scores it loaded, clearly marked "Offline".
- Install as an app (Android shows an Install button; iPhone uses Share, Add to Home Screen).
- Sponsor strip and "Presented by" slot, controlled from `schedule.json`.

## schedule.json
- `M`: matches, `[number, day, wave, "HH:MM", court, "M"|"W", stage, teamA, teamB, referee]`. Team slots can be a team name, `Seed N`, `Winner Mxx`, `Loser Mxx` or `Men B4` style pool places. Stage names that matter: `Pool X`, `FINAL`, `Bronze (3rd/4th)`, `5th place`, `7th place` and so on.
- `T`: teams, `["M"|"W", team label, pool, national rank, player 1, player 2]`.
- `E`: event settings:
  - `kicker`, `title`, `sub`: hero text. `short`: name on share cards. `url`: public address.
  - `days`: day labels, e.g. `["Mon 30 Nov","Tue 1 Dec"]`.
  - `rankPts`: ranking points per player by final place, `{"M":[...],"W":[...]}`.
  - `presenting`: `{"name":"...","url":"...","logo":"https://.../logo.png"}` or null.
  - `sponsors`: list of `{"name","url","logo"}`. A logo is optional; the name shows if there is none.
  - `partner`: `{"text":"Partner with us","url":"mailto:..."}` or null.
  - `hashtag`: optional, printed on share cards.
  - `oneSet`: match numbers played as one set (a 1–0 result closes them).
  - `dff`: match numbers not played because both teams forfeited (double forfeit). They show as closed, "Not played: double forfeit", with no winner; set the shared place in `places`.
  - `places`: final-place overrides per gender, `[[place, team, shared place], ...]`, for places no match decides.

## scores.json
`{"updated":"Mon 30 Nov, 15:10 SAST","s":{"12":[21,17,21,19,null,null]},"n":[12]}`. `s` holds set scores per match (A,B,A,B,A,B); `n` holds the matches to flag as NEW.

## Running a new event
1. Copy this repo, or reuse it, and clear `scores.json` to `{"updated":"","s":{},"n":[]}`.
2. Write the new `site/schedule.json` (matches, teams, event settings).
3. In `index.html`, change `REPO` if the repo name changed, and update the `<title>`, description and `og:` tags and `og.png` for link previews.
4. Zip `index.html sw.js manifest.webmanifest *.png` and deploy the zip to the Netlify site (Deploys, then drag and drop).
5. Point a scheduled task at the results Sheet to write `scores.json` during play.
