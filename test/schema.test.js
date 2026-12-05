import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';
import { schemas, endpoints, isCompatible, SCHEMA_VERSION, packageName } from '../dist/index.js';

const ajv = new Ajv2020({ strict: true, allErrors: true });
addFormats(ajv);
for (const [file, schema] of Object.entries(schemas)) ajv.addSchema(schema, file);

const ref = (file, def) => ({ $ref: def ? `${file}#/$defs/${def}` : file });
const validator = (file, def) => ajv.compile(ref(file, def));

// Example file -> the schema it must match.
const exampleSchemas = {
	'session.json': ['session.json'],
	'session-list.json': ['session.json', 'SessionList'],
	'agent-info.json': ['agent.json'],
	'approval.json': ['approval.json'],
	'error-response.json': ['agent.json', 'ErrorResponse'],
	'create-session.request.json': ['requests.json', 'CreateSessionRequest'],
	'send-message.request.json': ['requests.json', 'SendMessageRequest'],
	'update-session.request.json': ['requests.json', 'UpdateSessionRequest'],
	'create-project.request.json': ['requests.json', 'CreateProjectRequest'],
	'update-project.request.json': ['requests.json', 'UpdateProjectRequest'],
	'project.json': ['project.json'],
	'project-list.json': ['project.json', 'ProjectList'],
	'model-list.json': ['agent.json', 'ModelList'],
};

const examplesDir = new URL('../examples/', import.meta.url);
const exampleFiles = (await readdir(examplesDir)).filter((f) => f.endsWith('.json'));
const readExample = async (file) => JSON.parse(await readFile(new URL(file, examplesDir), 'utf8'));

test('the entry point exports the package name', async () => {
	const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
	assert.equal(packageName, pkg.name);
});

test('every schema compiles in strict mode', () => {
	for (const file of Object.keys(schemas)) assert.ok(ajv.getSchema(file), `${file} did not compile`);
});

test('every event type has an example', () => {
	const types = schemas['event.json'].oneOf.map((r) => r.$ref.split('/').pop());
	const consts = types.map((t) => schemas['event.json'].$defs[t].properties.type.const);
	for (const type of consts) assert.ok(exampleFiles.includes(`${type}.event.json`), `no example for ${type}`);
});

for (const file of exampleFiles) {
	test(`example ${file} is valid`, async () => {
		const target = file.endsWith('.event.json') ? ['event.json'] : exampleSchemas[file];
		assert.ok(target, `no schema mapped for ${file}`);
		const validate = validator(...target);
		const data = await readExample(file);
		assert.ok(validate(data), JSON.stringify(validate.errors, null, 2));
		if (data.schemaVersion) assert.equal(data.schemaVersion, SCHEMA_VERSION);
	});
}

test('invalid events are rejected', async () => {
	const validate = validator('event.json');
	const text = await readExample('text.event.json');
	assert.equal(validate({ ...text, type: 'unknown' }), false, 'unknown type');
	assert.equal(validate({ ...text, delta: undefined }), false, 'missing delta');
	assert.equal(validate({ ...text, extra: 1 }), false, 'extra property');
	assert.equal(validate({ ...text, schemaVersion: 'one' }), false, 'bad schema version');
	const approval = await readExample('approval_request.event.json');
	assert.equal(validate({ ...approval, access: ['everything'] }), false, 'unknown access');
});

test('every endpoint names schema types that exist', () => {
	const names = new Set();
	for (const schema of Object.values(schemas)) {
		if (schema.title) names.add(schema.title);
		for (const name of Object.keys(schema.$defs ?? {})) names.add(name);
	}
	for (const e of endpoints) {
		for (const name of [e.request, e.response]) {
			if (name && !name.startsWith('text/event-stream')) assert.ok(names.has(name), `${e.path}: ${name}`);
		}
		assert.match(e.path, /^\/v1\//);
	}
});

test('isCompatible follows the version rules', () => {
	assert.equal(isCompatible('0.1', '0.1'), true);
	assert.equal(isCompatible('0.2', '0.1'), false);
	assert.equal(isCompatible('0.2', '0.2'), true);
	assert.equal(isCompatible('1.4', '1.0'), true);
	assert.equal(isCompatible('2.0', '1.9'), false);
	assert.equal(isCompatible('x', '0.1'), false);
	assert.equal(isCompatible(SCHEMA_VERSION), true);
});
