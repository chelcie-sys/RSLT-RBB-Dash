# RBB Dashboard (static export)

Static export of the Rousselot Business Building dashboard, taken from the live
claude.ai version on 11 Dec 2026. No build step, no server.

## Files
- `index.html`: the dashboard (all views: overview, draft shortlist, ventures, capsule scoring, shared work, market watch, decision log, intake, rhythm)
- `seed.js`: snapshot of the dashboard's data on 11 Dec 2026
- `store.js`: local data layer; keeps changes in the browser's localStorage

## Deploy on Vercel
1. Push this folder to a GitHub repo (the files at the repo root).
2. In Vercel: Add New, Project, import the repo.
3. Framework preset: Other. Leave the build command and output directory empty.
4. Deploy.

## How data works
- Everyone opens the page on the 11 Dec snapshot.
- Shortlisting, triage, scoring, weights, the January plan, decisions, intake forms,
  signal notes and workstream owners all work and save in **that browser only**.
- **Data** (top right): set your name for scoring, export the current data as JSON,
  import an export, or reset to the snapshot.
- To publish a new baseline for everyone: export, then replace the object in
  `seed.js` (`window.RBB_SEED = …`) with the exported JSON, commit and push.
  Visitors with local changes keep theirs until they reset.

## Note on access
The page holds client-confidential material. On Vercel, turn on Deployment
Protection (password or Vercel Authentication) before sharing the URL.
