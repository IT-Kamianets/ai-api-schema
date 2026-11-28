# Agent Guide: ai-api-schema

`ai-api-schema` is the **Schemas** package of the IT Kamianets AI Framework (AI ITKP):
The contract between an agent and its apps: HTTP endpoints, streaming events, sessions and tool calls as JSON Schema.

The framework documentation is the source of truth for what this package does:

- Package page: https://ai.itkamianets.com/packages/ai-api-schema
- All packages, as Markdown for agents: https://ai.itkamianets.com/packages.md
- Architecture: https://ai.itkamianets.com/docs/architecture
- Security: https://ai.itkamianets.com/docs/security

Status: initialized. `src/index.ts` only exports `packageName`; the planned API is in `README.md`.

## Stack and commands

- Node.js 24 LTS, TypeScript 7, ESM only, as few runtime dependencies as possible.
- `npm test` builds `src/` to `dist/` and runs `node --test` on `test/**/*.test.js`. Tests import from `dist/`.
- CI (`.github/workflows/ci.yml`) runs `npm test` on every push to `master` and on pull requests.
- Release: set `version` in `package.json`, push an annotated tag `vX.Y.Z`, create a GitHub release with
  notes. `.github/workflows/publish.yml` publishes to npm with provenance when the `NPM_TOKEN` secret exists.

## Framework rules

- Layers, from generic to specific: schemas (`ai-*-schema`), core (`ai-core`), providers (`ai-<provider>`),
  integrations (`ai-<service>`), constructors (`ai-constructor-*`), agent packages (`<agent>-*`).
  Each layer uses only the layers above it.
- Depends on: nothing. Add a framework dependency only when code first uses it.
- Every tool declares what it touches; the user approves privileged actions.
- Secrets stay on the agent host and never reach the model or apps.

## Rules for this package

- The JSON Schema files are the source of truth; TypeScript types are generated from them, never written by hand.
- Every breaking change is a new major version. Every response carries the schema version.
- No runtime code beyond the generated types: the schema must be usable from any stack that reads JSON.

## Next steps

- Draft `session`, `message`, `event` and `approval` together with the first `ai-core` HTTP API.
- Generate TypeScript types from the schema in the build.
- An example for every event, validated in the tests.
- Version 1 with the first `ai-core` release.

## Writing and commits

- Never use the em dash in any text: code, comments, docs or commit messages.
- Commit messages carry no Co-Authored-By or other AI attribution.
- When the API or status changes, update the catalog of the site repository
  (https://github.com/IT-Kamianets/ai.itkamianets.com, `src/data/catalog/packages.json` and `src/i18n/ua.json`) and the package docs
  in webart-work.
