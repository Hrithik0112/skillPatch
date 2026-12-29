# SkillPatch

<img src="src/app/icon.svg" width="64" height="64" alt="SkillPatch mark" />

**Practice debugging by reproducing a failure, explaining its cause, and verifying a repair.** SkillPatch has 67 browser-based labs across eight software engineering categories. Each lab includes a repeatable scenario, a trace or result preview, two implementations to compare, and checks that show whether the repair works.

Start with the [practice library](https://skillpatch.vercel.app/labs) or read the [field guide](https://skillpatch.vercel.app/docs) for the problem, repair, and a reference for every lab.

## What you can do

1. Run the original implementation and inspect what went wrong.
2. Write or record your diagnosis. With a Sarvam API key configured, the coach assesses four concepts and asks a follow-up question. You can request feedback in English, Hindi, or Hinglish and play a spoken hint with synchronized word highlighting.
3. Choose a repair, replay the scenario, and run verification against multiple cases.

The simulations use deterministic teaching models. They do not run a real database, make external requests, or execute model-selected tools. The Sarvam coaching and voice features are separate live services.

## Sarvam products used

| Product | Model | Role in SkillPatch |
| --- | --- | --- |
| Sarvam 105B | `sarvam-105b` | Assesses the learner's explanation against four lesson concepts and returns feedback plus a follow-up question in the selected language. |
| Saaras | `saaras:v4` | Transcribes recorded explanations into editable text and produces word timestamps for generated hints. |
| Bulbul | `bulbul:v4-flash` | Generates spoken coaching hints in English, Hindi, and Hinglish. |

The player prepares the complete hint transcript before playback and uses Saaras timestamps to highlight each spoken word. A prepared hint normally uses two provider requests: speech generation and transcription. If timing is unavailable, the audio remains playable with static text. API credentials stay in server environment variables.

## Lab library

| Category | Labs |
| --- | ---: |
| Frontend and application state | 11 |
| Databases and data access | 5 |
| APIs and external services | 10 |
| Caching and performance | 8 |
| Concurrency and distributed systems | 10 |
| Security and access control | 8 |
| Deployment and production reliability | 6 |
| AI engineering | 9 |

## Run locally

Requires Node.js 22+ and npm.

```bash
git clone https://github.com/Hrithik0112/skillPatch.git
cd skillPatch
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Labs, traces, repairs, and verification work without an API key.

To enable live coaching, transcription, and spoken hints, copy the example configuration and replace the placeholder key:

```bash
cp .env.example .env.local
```

Set `SARVAM_API_KEY` in `.env.local`, then restart the development server. Never commit `.env.local` or put provider credentials in client-side code.

## Configuration

| Variable | Purpose |
| --- | --- |
| `SARVAM_API_KEY` | Enables the live coach, speech transcription, and spoken hints. |
| `SARVAM_CHAT_MODEL` | Coach model; defaults to `sarvam-105b`. |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST endpoint for shared request quotas. |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token; keep it server-side. |
| `SARVAM_DAILY_REQUEST_LIMIT` | Total Sarvam-backed requests allowed per day across coaching and voice routes; defaults to `100`. |
| `ALLOW_IN_MEMORY_QUOTA` | Set to `1` only for a private Vercel preview without Redis. Keep `0` for a shared deployment. |

Local development can use the in-memory quota when Upstash is not configured. On Vercel, configure both Upstash variables for a shared quota across instances. With `ALLOW_IN_MEMORY_QUOTA=0`, missing Upstash configuration makes the live service routes unavailable while the labs continue to work. See [.env.example](.env.example) for the complete template.

## Deploy on Vercel

Import this repository into Vercel, then add the server environment variables under the project settings. `SARVAM_API_KEY` enables coaching and voice; `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` provide the shared quota store. Set `ALLOW_IN_MEMORY_QUOTA=0` for production. Redeploy after changing environment variables.

The app uses the standard `next build` command. No database or migration is needed for the labs.

## Project structure

| Path | What it contains |
| --- | --- |
| [`src/lib/labs/`](src/lib/labs/) | Scenario data, deterministic simulators, and tests. |
| [`src/components/`](src/components/) | Lab workspaces, repair controls, voice UI, and category icons. |
| [`src/lib/docs-content.ts`](src/lib/docs-content.ts) | Field guide entries and external references. |
| [`src/lib/sarvam/`](src/lib/sarvam/) | Coach request validation and provider integration. |
| [`src/app/api/`](src/app/api/) | Coach, transcription, and speech endpoints. |
| [`src/lib/provider-quota.ts`](src/lib/provider-quota.ts) | Per-minute and shared daily limits for live services. |

The app is built with Next.js, React, TypeScript, Vitest, shadcn-style UI components, and React Bits components. The React Bits components carry their own [license](src/components/react-bits/LICENSE.md).

## Development

```bash
npm test       # simulator, guide, quota, and coach contract tests
npm run lint   # ESLint
npm run build  # production build and TypeScript checks
```

To contribute, open an issue describing the bug or lab idea, make a focused branch, and include a failing scenario plus its repair when adding a lab. Update the field guide entry and run the three checks above before opening a pull request.

## License

A repository-wide license has not been declared yet. The React Bits components have a separate [license](src/components/react-bits/LICENSE.md); review it before reusing those files.
