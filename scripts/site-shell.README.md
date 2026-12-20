# Moved: the published site shell

`scripts/site-shell.html` was retired on 2026-12-20. The published site is now the React app in
`web/` (direction B, "soft orbs + glass"), built by Vite into `web/dist/` and copied into `docs/`
by `scripts/build-site.js`. The old single-file shell is kept at
`scripts/_archive/site-shell-2026-12-20.html` for reference only; nothing reads it.

Why: Phoebe asked for a modern React design with real art; the vanilla shell could not carry it.
The encrypted `payload.json` format and the passphrase flow are unchanged.
