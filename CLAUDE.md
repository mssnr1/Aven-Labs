# Aven Labs Portal: notes for Claude

- Owner is Jan, he writes German: reply in German. Docs German, code and comments English.
- This is the launcher of the app family (Fluo `mssnr1/atmen`, Fayo `mssnr1/Fayo`, Tono planned). Design rules come
  from `mssnr1/anima-lab-design` (`docs/01-marke-und-designsystem.md`): night default, neutral controls, colour only
  as each app's signature light, Figtree with light headlines, type 13/15/17/19 px.
- Apps, links and copy live in `src/apps.ts`. Routines (exercises from several apps played in one flow inside the
  portal) live in `src/routines.ts`; the pure timeline is `src/routine/timeline.ts` (tested), the player
  `src/routine/RoutinePlayer.tsx`. Exercise texts follow Fluo and Fayo; keep them in step when the apps change.
  Stills in `public/routine/` are rendered with `scripts/routine-frames/` (runs inside a Fayo checkout).
- Preview images in `public/figures/` are renders of the apps' 3D figure; keep the CC BY-SA credit in the footer.
- Every push to `main` publishes to https://mssnr1.github.io/Aven-Labs/. Before a PR: `npm test` and `npm run build`.
