# Glide Lines Training

A mobile-first, offline Progressive Web App for a December to March winter training programme before returning to urban inline skating in spring. No backend, no login, no tracking: every session, test and badge is stored on the phone in IndexedDB.

## Edit the programme

Everything lives in `src/data/`, so you can change the plan without touching components:

- `exercises.ts`: exercises, coaching cues, default sets/reps, knee-friendly variants
- `plan.ts`: session templates, monthly phases, the trial phase and the weekly template
- `poses.ts`: stick-figure animations as keyframes of joint angles
- `rewards.ts`: XP values, levels and badges
- `tests.ts`: monthly fitness tests and targets

## Develop

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
```

Add `?date=2027-02-02` to the URL to preview the app on another day.

## Deploy

The repository deploys to Vercel (free Hobby plan): import it at vercel.com/new, keep the detected Vite settings, deploy. Every push to `main` redeploys. Any static host (Netlify, GitHub Pages) works too: serve the `dist/` folder.

## Install on your phone

**iPhone (Safari):** open the link, tap Share, then **Add to Home Screen**. Open it once online so it can cache itself; after that it works offline.

**Android (Chrome):** open the link, tap the menu, then **Install app** or **Add to Home screen**.

Your data stays on that phone. Use Settings → Export JSON for a backup now and then, especially before changing phones or clearing Safari data.
