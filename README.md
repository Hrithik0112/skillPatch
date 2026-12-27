# SkillPatch

Interactive debugging labs. Reproduce a bug, inspect its trace, choose a repair, and verify it against fixed scenarios.

Browse `/labs` in the running app. The `/docs` field guide explains every problem, fix, and reference.

## Run locally

Requires Node.js 22+ and npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Open [localhost:3000](http://localhost:3000). Labs and verification work without an API key. Set `SARVAM_API_KEY` in `.env.local` for AI coaching, transcription, and speech.

## Deploy

On Vercel, set `SARVAM_API_KEY`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN` as server environment variables. See [.env.example](.env.example) for optional quota settings. Keep `.env.local` private.

## Check

```bash
npm test
npm run lint
npm run build
```
