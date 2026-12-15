# AI usage guide for @wawjs/ai-api-schema

Context for Codex, Claude Code, Cursor and other coding agents in a project that talks to an AI ITKP agent (an app,
a client, or an agent implementation) and depends on `@wawjs/ai-api-schema`.

## What it is

The contract between an agent of the IT Kamianets AI Framework and its apps: HTTP endpoints, streaming events,
sessions, projects and tool calls as JSON Schema (draft 2020-12), with TypeScript types generated from it. The
JSON files are the source of truth and work from any stack. `@wawjs/ai-core` implements the schema.

## Agent instructions

Copy these notes into the project's `AGENTS.md` or `CLAUDE.md`:

```md
- The agent API is defined by `@wawjs/ai-api-schema`. Import the types (`Event`, `Session`, `Message`, `Approval`,
  `AgentInfo`, ...) from it; do not rewrite them by hand. Other stacks read `schemas/*.json`
  (`@wawjs/ai-api-schema/schemas/event.json`).
- Every JSON response and every event carries `schemaVersion`. Check it once with
  `isCompatible(info.schemaVersion)` after `GET /v1/info` and refuse to talk to an incompatible agent. Before 1.0
  the same minor version is required.
- Every request needs `Authorization: Bearer <token>`. `POST /v1/sessions/{id}/messages` answers with
  `text/event-stream`: one JSON `Event` per `data:` line, numbered by `seq` from 0, always ending with `done`.
- When an `approval_request` event arrives, show its `summary` and `access`, then answer with
  `POST /v1/sessions/{id}/approvals` (an `Approval`). A tool with `needsApproval` waits for it.
- To change the contract, change the JSON Schema in this package first, then the `ai-core` HTTP API.
```

## Public API

| Export | Use |
|---|---|
| Types generated from the schemas | `AgentInfo`, `ModelList`, `ModelInfo`, `ToolInfo`, `Access`, `ErrorCode`, `ErrorResponse`, `Session`, `SessionSummary`, `SessionList`, `Message`, `Part`, `TextPart`, `ToolCallPart`, `ToolResultPart`, `Event` and its seven kinds (`MessageStartEvent`, `TextEvent`, `ToolCallEvent`, `ApprovalRequestEvent`, `ToolResultEvent`, `ErrorEvent`, `DoneEvent`), `Usage`, `Approval`, `Project`, `ProjectList`, `CreateSessionRequest`, `UpdateSessionRequest`, `SendMessageRequest`, `CreateProjectRequest`, `UpdateProjectRequest`. |
| `schemas` | The schema objects keyed by file name, for any validator (Ajv 2020-12). |
| `endpoints` | The list of HTTP endpoints with method, path, request and response type names. |
| `SCHEMA_VERSION` | The version this package describes (`major.minor`, now `0.2`). |
| `isCompatible(agentVersion, appVersion?)` | Same major, and for 0.x the same minor. |
| `schemas/*.json`, `examples/*.json` | The raw JSON Schema files and a valid example of every event and object. |

Endpoints: `GET /v1/info`, `GET /v1/models` (optional, 404 when the agent has none), sessions (`GET`, `POST`,
`GET`, `PATCH`, `DELETE /v1/sessions[/{id}]`), `POST /v1/sessions/{id}/messages`, `/approvals`, `/cancel`, and
projects (`GET`, `POST`, `PATCH`, `DELETE /v1/projects[/{id}]`). Deleting a project keeps its sessions, in no
project.

Events: `message_start`, `text`, `tool_call`, `approval_request`, `tool_result`, `error`, `done`
(`stopReason`: `end`, `cancelled`, `error` or `max_steps`).

## Validate with Ajv

```ts
import { schemas } from '@wawjs/ai-api-schema';
import Ajv2020 from 'ajv/dist/2020.js';

const ajv = new Ajv2020();
for (const [file, schema] of Object.entries(schemas)) ajv.addSchema(schema, file);
const validateEvent = ajv.compile({ $ref: 'event.json' });
```

## Traps

- Never edit `src/*.generated.ts` in this repository: `npm run generate` writes them from `schemas/`, and CI fails
  when the committed files are out of date.
- Type names are unique across all schema files (the generator merges them); every schema compiles in Ajv strict
  mode and every event type has an example in `examples/`.
- A breaking change is a new major version; before 1.0 every minor may break, so apps compare the minor too.
- A request without the agent's token gets 401. How apps get the token (pairing) is an open framework question.

## Boundaries

- The implementation of the HTTP API: `@wawjs/ai-core`.
- This package has no runtime dependencies and only a tiny runtime (`endpoints`, `SCHEMA_VERSION`,
  `isCompatible`, the schema objects).
