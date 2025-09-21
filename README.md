# Treasure Hunt Broadcast (Vercel-ready)

A tiny static webapp that simulates ship/command/unknown broadcasts with a typewriter effect. 
Use step tokens to **gate progress** so players can’t jump ahead.

## Features
- Three channels (Command, Ship, Unknown) with badges and retro styling
- Typewriter “broadcast” effect with per-message speeds
- **No skipping ahead**: each step unlocks only with your code token
- Instructions shown only after the broadcast finishes
- Progress is saved in `localStorage` (Survives refresh)
- `?reset=1` query param or **Reset** button clears progress
- Fully static (HTML/CSS/JS) — deploy anywhere (Vercel, GitHub Pages, etc.)

## Quick Start
1. Edit `messages.json` — set your tokens, messages, and instructions.
2. (Optional) Change `index.html` title and header.
3. Deploy the folder on Vercel (New Project → Import → drag/upload).

## File Notes
- `index.html` loads `app.js` and (optionally) `messages.json`.
- If `messages.json` is missing, a default script is embedded in `app.js` as a fallback.
- CSS lives in `style.css`.

## Author Tips
- Give each location a **token** (e.g., a word/number they can find on-site).
- Players enter the token to unlock the broadcast and receive the next instruction.
- Keep tokens simple and robust against casing/spacing (the app uppercases input).

## Resetting
- Click **Reset** or open the page with `?reset=1` to clear progress.

## Troubleshooting
- If messages don’t load, make sure `messages.json` is in the same folder as `index.html`.
- Vercel static deploy needs no config. If you add routing, you can include a `vercel.json` (not necessary here).
