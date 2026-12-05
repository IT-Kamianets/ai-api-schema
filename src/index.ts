/**
 * ai-api-schema: the contract between an AI ITKP agent and its apps.
 *
 * The JSON Schema files in schemas/ are the source of truth. This entry point exports the
 * TypeScript types generated from them, the schema objects for validators, and the endpoint list.
 * https://ai.itkamianets.com/packages/ai-api-schema
 */

export * from './types.generated.js';
export { schemas } from './schemas.generated.js';

/** The npm name of this package. */
export const packageName = '@wawjs/ai-api-schema';

/**
 * The schema version this package describes, major.minor. Agents put it in every response and
 * event as schemaVersion; an app built for an older major version should refuse to talk.
 */
export const SCHEMA_VERSION = '0.2';

/** The HTTP endpoints of the agent API. Every path is under the agent's base URL. */
export const endpoints = [
	{ method: 'GET', path: '/v1/info', request: null, response: 'AgentInfo' },
	{ method: 'GET', path: '/v1/models', request: null, response: 'ModelList' },
	{ method: 'GET', path: '/v1/sessions', request: null, response: 'SessionList' },
	{ method: 'POST', path: '/v1/sessions', request: 'CreateSessionRequest', response: 'Session' },
	{ method: 'GET', path: '/v1/sessions/{id}', request: null, response: 'Session' },
	{ method: 'PATCH', path: '/v1/sessions/{id}', request: 'UpdateSessionRequest', response: 'Session' },
	{ method: 'DELETE', path: '/v1/sessions/{id}', request: null, response: null },
	{
		method: 'POST',
		path: '/v1/sessions/{id}/messages',
		request: 'SendMessageRequest',
		response: 'text/event-stream of Event',
	},
	{ method: 'POST', path: '/v1/sessions/{id}/approvals', request: 'Approval', response: null },
	{ method: 'POST', path: '/v1/sessions/{id}/cancel', request: null, response: null },
	{ method: 'GET', path: '/v1/projects', request: null, response: 'ProjectList' },
	{ method: 'POST', path: '/v1/projects', request: 'CreateProjectRequest', response: 'Project' },
	{ method: 'PATCH', path: '/v1/projects/{id}', request: 'UpdateProjectRequest', response: 'Project' },
	{ method: 'DELETE', path: '/v1/projects/{id}', request: null, response: null },
] as const;

export type Endpoint = (typeof endpoints)[number];

/**
 * Whether an agent speaking `agentVersion` is compatible with an app built for `appVersion`:
 * the same major version, and for 0.x the same minor version too.
 */
export function isCompatible(agentVersion: string, appVersion: string = SCHEMA_VERSION): boolean {
	const [aMajor, aMinor] = agentVersion.split('.').map(Number);
	const [bMajor, bMinor] = appVersion.split('.').map(Number);
	if (!Number.isInteger(aMajor) || !Number.isInteger(bMajor)) return false;
	if (aMajor !== bMajor) return false;
	return aMajor === 0 ? aMinor === bMinor : true;
}
