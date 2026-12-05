# Agent Guide: ai-api-schema

`ai-api-schema` is the **Schemas** package of the IT Kamianets AI Framework (AI ITKP):
The contract between an agent and its apps: HTTP endpoints, streaming events, sessions and tool calls as JSON Schema.

The framework documentation is the source of truth for what this package does:

- Package page: https://ai.itkamianets.com/packages/ai-api-schema
- All packages, as Markdown for agents: https://ai.itkamianets.com/packages.md
- Architecture: https://ai.itkamianets.com/docs/architecture
- Security: https://ai.itkamianets.com/docs/security

Status: 0.2.1 draft (0.2 adds projects and session update/delete to 0.1; 0.2.1 adds the optional `GET /v1/models`). Seven schema files in `schemas/`, generated types and schema objects in `src/*.generated.ts`,
an example of every event and object in `examples/`, validated by `test/schema.test.js` with Ajv (2020-12).

## Stack and commands

- Node.js 24 LTS, TypeScript 7, ESM only, as few runtime dependencies as possible.
- `npm run generate` writes `src/types.generated.ts` and `src/schemas.generated.ts` from `schemas/`.
- `npm test` generates, builds `src/` to `dist/` and runs `node --test` on `test/**/*.test.js`. Tests import from `dist/`.
- CI (`.github/workflows/ci.yml`) runs `npm test` on every push to `master` and on pull requests.
- Do not publish, tag or create releases: the owner releases. Other packages depend on this one through
  `github:IT-Kamianets/ai-api-schema`; the `prepare` script builds it on install.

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
- Runtime code stays tiny: generated types and schema objects, `endpoints`, `SCHEMA_VERSION`, `isCompatible`.
  The schema must stay usable from any stack that reads JSON.
- Every schema file compiles in Ajv strict mode; every event type has an example in `examples/`.
- Type names are unique across all schema files (the generator merges them).
- Change a schema here first, then the `ai-core` HTTP API, and bump `SCHEMA_VERSION` with every breaking change.

## Next steps

- Version 1 with the first `ai-core` release, after the HTTP API security questions are answered.
- Pairing: how an app gets the agent's token (today the agent prints it).

## Writing and commits

- Never use the em dash in any text: code, comments, docs or commit messages.
- Commit messages carry no Co-Authored-By or other AI attribution.
- When the API or status changes, update the catalog of the site repository
  (https://github.com/IT-Kamianets/ai.itkamianets.com, `src/data/catalog/packages.json` and `src/i18n/ua.json`) and the package docs
  in webart-work.
