# ai-api-schema

The contract between an agent and its apps: HTTP endpoints, streaming events, sessions and tool calls as JSON Schema.

Part of the [IT Kamianets AI Framework](https://ai.itkamianets.com) (AI ITKP), layer **Schemas**.
Package page: https://ai.itkamianets.com/packages/ai-api-schema

> Status: **initialized**. The repository, build, tests and CI are set up; the API below is planned
> and not written yet. Names and APIs may still change. Not published to npm yet.

Apps that drive an agent, such as web, phone and desktop clients, are often written by other developers in other stacks. This package describes the `ai-core` HTTP API as JSON Schema, with TypeScript types generated from it, so an app can be built and checked without reading the agent's code. `ai-core` implements the schema; apps validate against it. It is the framework's only schema package: tool inputs are already JSON Schema inside each tool, and skills are Markdown.

## Planned API

| API | What it does |
|---|---|
| `schemas/session.json` | A session: id, agent, model, created and updated time, and its messages. |
| `schemas/message.json` | One message from the user or the agent, with text and attachments. |
| `schemas/event.json` | One streamed event, told apart by its `type` field: text, tool call, tool result, approval request, error, done. |
| `schemas/approval.json` | The user's answer to a tool call that needs approval. |

## Depends on / used by

- Depends on: nothing
- Used by: `ai-core`, `ai-constructor-app`

## Development

Node.js 24 LTS, TypeScript, ESM only.

```bash
npm install
npm test      # builds to dist/ and runs node --test
```

To work on it next to an agent, clone it, `npm link` it and link it in the agent
(see [Build an agent](https://ai.itkamianets.com/docs/build-an-agent)).

## License

MIT
