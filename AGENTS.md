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
- Published to npm as `@wawjs/ai-api-schema` only from pull requests (see "Pull requests and releases"). Other packages
  depend on it at an exact version (`"@wawjs/ai-api-schema": "0.2.1"`, owner decision 2026-12-20: never `^`, `~` or `||`).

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

## Pull requests and releases (agents open them)

Follow `CONTRIBUTING.md`. The owner reviews and merges; agents never merge a pull request, never merge the release
pull request and never tag, publish or create a GitHub release by hand.

1. `git switch master && git pull`, then `git switch -c <type>/<topic>` (`fix/`, `feat/`, `docs/`, `chore/`).
2. Make the change with its tests and docs; run `npm test`.
3. Write the changeset by hand as `.changeset/<topic>.md` (`'@wawjs/ai-api-schema': patch|minor` and one or two sentences for
   the developers who use the package). `src/`, `schemas/`, `examples/`, `package.json`, `README.md`, `AI.md`, `BREAKING.md`, `LICENSE` ship; a change to them needs a changeset, or an
   empty one (`npx changeset --empty`) when it ships nothing for users. CI, tests and repository docs need none.
4. Commit in conventional style with a plain message, push the branch, and open the pull request with
   `gh pr create --base master` and a body that follows `.github/PULL_REQUEST_TEMPLATE.md`. Request the Copilot
   review.
5. Watch CI and fix failures on the branch. The Changeset job fails when shipped files changed without a
   changeset; the Preview job publishes a pkg.pr.new build (never commit its URL).
6. After the owner merges, the Release workflow opens or updates "chore(release): publish". Check its version bump
   and `CHANGELOG.md` entry and tell the owner; merging it releases.

How a release works: `.github/workflows/release.yml` runs `changesets/action` with `scripts/release.mjs` as the
publish script. It builds, publishes `./` when the version is not on npm yet with `npm publish --provenance`
(trusted publishing over OIDC, no npm token in the repository), creates the tag `@wawjs/ai-api-schema@<version>` and
writes it to `CHANGESETS_OUTPUT`; the action pushes the tag and creates the GitHub release from `CHANGELOG.md`.
`npm run release:dry-run` shows what would be published. The package's trusted publisher on npmjs.com is
`IT-Kamianets/ai-api-schema` with `release.yml`. `AI.md` and `BREAKING.md` ship with the package: keep `AI.md` in step with the
public API.

## Next steps

- Version 1 with the first `ai-core` release, after the HTTP API security questions are answered.
- Pairing: how an app gets the agent's token (today the agent prints it).

## Writing and commits

- Never use the em dash in any text: code, comments, docs or commit messages.
- Commit messages carry no Co-Authored-By or other AI attribution.
- When the API or status changes, update the catalog of the site repository
  (https://github.com/IT-Kamianets/ai.itkamianets.com, `src/data/catalog/packages.json` and `src/i18n/ua.json`) and the package docs
  in webart-work.
