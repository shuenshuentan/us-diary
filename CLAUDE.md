# Notes for working on Us

- Secrets: whenever a new hidden or playful feature goes in (something you discover rather than see),
  add it to `SECRETS` in app.js and call `findSecret('<key>')` where it happens. Settings lists them all.
- New games go in `GAMES` in app.js (the Juegos page). The swing game stays a logo easter egg, not a Juegos card.
- Ship by bumping `VERSION` in sw.js.
- Universal by default: every change applies to iPhone and iPad (portrait and landscape), adapted to each, unless Shuen says otherwise.
