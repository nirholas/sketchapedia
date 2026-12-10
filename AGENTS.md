# AGENTS.md

Operating notes for AI coding agents (Claude Code, Codex, Cursor, Copilot and others) working in this repository. Everything here is derived from the files in the tree, so trust it over guesses and update it when the facts change.

## What this repository is

Sketchapedia is an experimental Model-as-a-Renderer SDK: a generative image and video model paints a web UI on a canvas while an invisible DOM overlay of real elements keeps input and accessibility working. It is a pnpm and Turborepo monorepo under strict TypeScript, plus Python services for model inference.

Be accurate about maturity. Most packages are still scaffold stubs that export a package-name constant, and their READMEs say so. Implemented today: `packages/model-vision` (FastAPI service and TypeScript client), `packages/security` (`jwt.ts` and policies), the host-agnostic layer in `packages/client-react/src/impl.ts`, and the legacy flipbook sketch in `src/`. `packages/model-image-server` has only a spec and two tests. Do not describe a stub as a working feature.

- Live pages: https://nirholas.github.io/sketchapedia/ (root `index.html`, the legacy flipbook demo) and `/docs/` (`docs/index.html`), published from `main` at `/`.
- License: all rights reserved (see `LICENSE`). Package manifests under `packages/` and `apps/` say `Apache-2.0`, which contradicts it; that is an open owner decision, do not "fix" either side.

## Layout

- `packages/`: 18 packages (`protocol`, `cache-keys`, `client-core`, `client-react`, `server-gateway`, `server-orchestrator`, `model-llm`, `model-image`, `model-image-server`, `model-video`, `model-vision`, `cache-server`, `edge-worker`, `gpu-dispatcher`, `devtools`, `observability`, `security`, `cli`).
- `apps/`: `docs` and four example apps (`examples-eiffel`, `examples-ice-water`, `examples-times-square`, `examples-dashboard`).
- `prompts/`: the canonical build-plan specs (00 to 34). Each package README names its prompt.
- `tests-e2e/`: Playwright end-to-end suite. `infra/`: Pulumi notes. `benchmarks/`: perf harness notes.
- `src/`, `sketchapedia/`, `demo/`, `index.html`, `legacy.html`, `img/`: the pre-monorepo flipbook and canvid prototype. Informative, not canonical.
- `docs/`: static docs page. `llms.txt` and `llms-full.txt`: LLM-facing summaries; keep them in step with `README.md`.

## Commands

| Task | Command |
|---|---|
| install | `pnpm install` (Node `^22.20.0` or `>=24.5.0`, see `.nvmrc`; Bun 1.1+ for server packages) |
| build | `pnpm build` |
| test | `pnpm test` |
| lint | `pnpm lint` (Biome) |
| typecheck | `pnpm typecheck` |
| format | `pnpm format` |

Run lint, typecheck, build and test before you finish a change. Version bumps use Changesets.

## Rules

- Follow `CONTRIBUTING.md` and `.editorconfig`. TypeScript is strict (`noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`).
- Keep `README.md`, `llms-full.txt` and package READMEs honest about what is implemented.
- Credentials come from environment variables. `.env` files are gitignored; never commit secrets.
- Do not add or edit anything under `.github/workflows/`.
- No TODO comments, stubs presented as features, sample data or commented-out code.
- Commit messages follow `type(scope): summary` and describe the change.

## Where to raise things

- Bugs and feature requests: https://github.com/nirholas/sketchapedia/issues
- Security issues: see `SECURITY.md`; report privately, never in a public issue.
