# SkillPatch

SkillPatch is an interactive debugging lesson about asynchronous search races. The learner sees two simulated requests complete out of order, explains the behavior, and can request rubric-based feedback from Sarvam 105B.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
cp .env.example .env.local
# Set SARVAM_API_KEY in .env.local
npm run dev
```

Open http://localhost:3000. Select **Start debugging** to open the lab, then click **Reproduce the bug**: Delhi starts first, Mumbai starts 150 ms later and resolves at 350 ms, then Delhi resolves at 900 ms and overwrites the result. Enter an explanation and select **Get coach feedback** to make a live Sarvam request. The provider key stays on the server. No fixture coaching is displayed as live.

## Setup and scope

- `SARVAM_API_KEY` is required for model feedback.
- `SARVAM_CHAT_MODEL` defaults to `sarvam-105b`.
- The browser sends only the lesson ID, explanation and selected output locale. Lesson rubric and model settings stay server-side.
- Current checkpoint slice: simulator and typed coaching. Patch verification, transfer, voice, persistent progress, shared quotas and public deployment are not implemented yet.
- The coach is advisory. This slice does not verify a repair or grant a lesson pass.
