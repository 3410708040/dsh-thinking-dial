/**
 * Headless smoke test for the built client bundle.
 *
 *   node scripts/smoke-client.mjs
 *
 * Loads lib/client.js with the smallest possible stubs for the DSH module
 * loader, react and react/jsx-runtime, then drives apply() through a fake
 * context. It catches the failure modes that only show up at load time —
 * a missing export, a factory that forgets to return, a crash inside apply —
 * without needing the app running.
 */
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function reactStub() {
	return {
		useState: (initial) => [typeof initial === "function" ? initial() : initial, () => {}],
		useEffect: () => {},
		useCallback: (fn) => fn,
		useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot()
	};
}

const loaded = [];
const globalWindow = {
	__ModuleLoader__: {
		load: (definition) => loaded.push(definition),
		addEventListener: () => {},
		removeEventListener: () => {}
	},
	sessionStorage: {
		getItem: () => null,
		setItem: () => {}
	},
	setTimeout,
	clearTimeout
};
globalThis.window = globalWindow;
globalThis.document = undefined;

const source = await readFile(resolve(ROOT, "lib/client.js"), "utf8");
new Function("window", "document", "require", "fetch", source)(globalWindow, undefined, (specifier) => {
	if (specifier === "react") return reactStub();
	if (specifier === "react/jsx-runtime") return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
	throw new Error(`unexpected require: ${specifier}`);
}, () => Promise.reject(new Error("offline by design")));

if (loaded.length !== 1) throw new Error(`expected one module registration, got ${loaded.length}`);
const definition = loaded[0];
if (definition.id !== "dsh-thinking-dial") throw new Error(`unexpected id: ${definition.id}`);
const exported = definition.factory((specifier) => {
	if (specifier === "react") return reactStub();
	if (specifier === "react/jsx-runtime") return { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
	throw new Error(`unexpected require: ${specifier}`);
});
// The factory returns module.exports itself, so accept either shape.
const api = exported && typeof exported.apply === "function" ? exported : exported && exported.exports;
if (!api || typeof api.apply !== "function") throw new Error("apply is not exported");
if (!Array.isArray(api.inject)) throw new Error("inject is not exported");

// Drive apply() with a fake context that mirrors the services the plugin touches.
const registrations = [];
const ctx = {
	inject: (services, factory) => {
		const scope = {
			modelDirectories: {
				directoryFor: () => ({ store: { subscribe: () => () => {}, getSnapshot: () => ({ current: undefined }) } })
			},
			sessions: { subagentAddress: () => undefined },
			slots: {
				inject: (name, register) => register(),
				register: (registration) => {
					registrations.push(registration);
					return { dispose: () => {} };
				}
			}
		};
		return factory(scope);
	}
};

api.apply(ctx, { offsetX: 402, offsetY: -122, height: 176, checkUpdates: false });
if (registrations.length !== 1) throw new Error(`expected one slot registration, got ${registrations.length}`);
const registration = registrations[0];
if (registration.name !== "conversation.input.right") throw new Error(`unexpected slot: ${registration.name}`);

// The injector must survive a directory lookup failure instead of throwing.
const injected = registration.inject("session-1");
if (typeof injected !== "object") throw new Error("inject returned nothing");

console.log("smoke ok: loaded, exported apply/inject, registered slot, injected props");
