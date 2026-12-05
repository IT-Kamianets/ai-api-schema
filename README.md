# ai-api-schema

The contract between an agent of the [IT Kamianets AI Framework](https://ai.itkamianets.com) (AI ITKP)
and its apps: HTTP endpoints, streaming events, sessions and tool calls as JSON Schema, with TypeScript
types generated from it. Layer **Schemas**.

> Status: **0.2.0, draft**. On npm as `@wawjs/ai-api-schema`. The schema may change until version 1, which comes
> with the first `ai-core` release.

Apps that drive an agent (web, phone and desktop clients) are often written by other developers in other
stacks. With this package they build and check an app without reading the agent's code. `ai-core`
implements the schema; apps validate against it.

## Install


```bash
npm install @wawjs/ai-api-schema
```

Or copy the files in `schemas/` into a project in any language.

## Schema files

| File | Describes |
|---|---|
| `schemas/agent.json` | `AgentInfo` (GET /v1/info), `ModelList` and `ModelInfo` (GET /v1/models), `ToolInfo`, `Access`, `ErrorCode`, `ErrorResponse`. |
| `schemas/session.json` | `Session`, `SessionSummary`, `SessionList`, `SchemaVersion`. |
| `schemas/message.json` | `Message` and its parts: `TextPart`, `ToolCallPart`, `ToolResultPart`. |
| `schemas/event.json` | `Event`, one of seven streamed events told apart by `type`, and `Usage`. |
| `schemas/approval.json` | `Approval`, the user's answer to an approval request. |
| `schemas/requests.json` | `CreateSessionRequest`, `SendMessageRequest`. |

`examples/` has a valid example of every event and object; the tests validate them.

## Endpoints

All paths are under the agent's base URL, by default `http://127.0.0.1:<port>`. Every JSON response
and every event carries `schemaVersion`.

| Method and path | Body | Answer |
|---|---|---|
| `GET /v1/info` | | `AgentInfo` |
| `GET /v1/models` | | `ModelList` (optional: an agent without it answers 404) |
| `GET /v1/sessions` | | `SessionList` |
| `POST /v1/sessions` | `CreateSessionRequest` | `Session` (201) |
| `GET /v1/sessions/{id}` | | `Session` |
| `PATCH /v1/sessions/{id}` | `UpdateSessionRequest` (title, project) | `Session` |
| `DELETE /v1/sessions/{id}` | | 204 |
| `POST /v1/sessions/{id}/messages` | `SendMessageRequest` | `text/event-stream` of `Event` |
| `POST /v1/sessions/{id}/approvals` | `Approval` | 204 |
| `POST /v1/sessions/{id}/cancel` | | 204 |
| `GET /v1/projects` | | `ProjectList` |
| `POST /v1/projects` | `CreateProjectRequest` | `Project` (201) |
| `PATCH /v1/projects/{id}` | `UpdateProjectRequest` | `Project` |
| `DELETE /v1/projects/{id}` | | 204 (its sessions stay, in no project) |

Projects are named groups of sessions kept by the agent, so a terminal user and every app see the same
ones. A session names its project in `projectId`.

Errors answer with an HTTP status and an `ErrorResponse`. A request without the agent's token gets 401
(how apps get the token is an open security question of the framework; today the agent prints it).

## The event stream

`POST /v1/sessions/{id}/messages` answers with Server-Sent Events, one JSON `Event` per `data:` line,
numbered by `seq` from 0:

```text
data: {"schemaVersion":"0.2","sessionId":"s_01","seq":0,"type":"message_start","messageId":"m_02"}

data: {"schemaVersion":"0.2","sessionId":"s_01","seq":1,"type":"text","delta":"I will put a red cube on the table."}

data: {"schemaVersion":"0.2","sessionId":"s_01","seq":2,"type":"tool_call","callId":"c_01","tool":"unity.object.create","input":{"primitive":"Cube"},"needsApproval":false}
```

| `type` | Meaning |
|---|---|
| `message_start` | The agent starts a new assistant message. |
| `text` | A piece of reply text (`delta`) to append. |
| `tool_call` | The model asked for a tool; `needsApproval` says whether it waits for the user. |
| `approval_request` | The tool waits: show `summary` and `access`, answer with `POST .../approvals`. |
| `tool_result` | The tool finished, failed or was denied (`isError`). |
| `error` | Something went wrong; a `done` with `stopReason: "error"` follows. |
| `done` | Always last: `stopReason` is `end`, `cancelled`, `error` or `max_steps`. |

## Use it in TypeScript

```ts
import { type Event, isCompatible, SCHEMA_VERSION, schemas } from '@wawjs/ai-api-schema';
import Ajv2020 from 'ajv/dist/2020.js';

const ajv = new Ajv2020();
for (const [file, schema] of Object.entries(schemas)) ajv.addSchema(schema, file);
const validateEvent = ajv.compile<Event>({ $ref: 'event.json' });

const info = await (await fetch(`${baseUrl}/v1/info`, { headers })).json();
if (!isCompatible(info.schemaVersion)) throw new Error(`agent speaks ${info.schemaVersion}, app ${SCHEMA_VERSION}`);
```

The package exports the generated types, `schemas` (the schema objects keyed by file name, for any
validator), `endpoints`, `SCHEMA_VERSION` and `isCompatible(agentVersion, appVersion?)`.

## Versions

`SCHEMA_VERSION` is `major.minor`. A breaking change is a new major version. Before 1.0 every minor
version may break, so `isCompatible` requires the same minor version for `0.x`.

## Development

```bash
npm install
npm test   # generates the types from schemas/, builds, validates every example
```

Change a schema file, never `src/*.generated.ts`: the build writes them, and CI fails when the committed
generated files are out of date.

## License

MIT
