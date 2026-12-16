/**
 * dsh-thinking-dial — client half.
 *
 * Shows a whale-maid portrait beside the composer. The portrait swaps pose with
 * the reasoning effort of the model the session is routed to, so the level is
 * readable at a glance without opening the model menu.
 *
 * The artwork is inlined at build time (`npm run build`) from assets/faces/*.webp
 * into the FACES constant below, so the shipped module needs no extra requests
 * and no server-side asset route.
 */
window.__ModuleLoader__.load({
	id: "dsh-thinking-dial",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		const react = require("react");
		const jsx = require("react/jsx-runtime").jsx;

		/** Portrait per mood, as data URLs. Replaced by scripts/build.mjs. */
		const FACES = __FACES_JSON__;

		/** Shipped version and its releases page; filled in by scripts/build.mjs. */
		const VERSION = "__VERSION__";
		const RELEASES_URL = "__RELEASES_URL__";

		/**
		 * Update check. Asks the npm registry for the latest published version at most
		 * once per six hours per browser, and only ever renders an unobtrusive chip:
		 * installing is still an explicit `dsh plugin update`, never something this
		 * plugin does behind the user's back.
		 */
		const UPDATE_TTL_MS = 6 * 60 * 60 * 1000;
		const UPDATE_CACHE_KEY = "dsh-thinking-dial/update";
		const update = { latest: null, started: false };

		/** Whether the chip may ask the registry at all; set from `config.checkUpdates`. */
		let updateEnabled = true;

		/** Numeric-ish semantic comparison, ignoring prerelease/build suffixes. */
		function isNewer(candidate, current) {
			if (typeof candidate !== "string" || typeof current !== "string") return false;
			const split = (value) => String(value).split(/[.+-]/).filter((part) => /^\d+$/.test(part)).slice(0, 3).map(Number);
			const a = split(candidate);
			const b = split(current);
			for (let i = 0; i < 3; i += 1) {
				const left = a[i] === undefined ? 0 : a[i];
				const right = b[i] === undefined ? 0 : b[i];
				if (left > right) return true;
				if (left < right) return false;
			}
			return false;
		}

		/**
		 * Resolve the latest published version, cached in session storage.
		 * @param onResult - called once when a version newer than VERSION is known.
		 */
		function checkForUpdate(onResult) {
			if (update.latest !== null && isNewer(update.latest, VERSION)) {
				onResult(update.latest);
				return;
			}
			if (update.started) return;
			update.started = true;
			try {
				const cached = window.sessionStorage.getItem(UPDATE_CACHE_KEY);
				if (cached !== null) {
					const parsed = JSON.parse(cached);
					if (parsed !== null && typeof parsed === "object" && typeof parsed.at === "number" && Date.now() - parsed.at < UPDATE_TTL_MS) {
						update.latest = typeof parsed.latest === "string" ? parsed.latest : null;
						if (isNewer(update.latest, VERSION)) onResult(update.latest);
						return;
					}
				}
			} catch (error) {
				/* session storage blocked: fall through to the network path */
			}
			if (typeof fetch !== "function") return;
			Promise.resolve()
				.then(() => fetch("https://registry.npmjs.org/dsh-thinking-dial/latest", { headers: { accept: "application/json" } }))
				.then((response) => (response.ok ? response.json() : null))
				.then((body) => {
					const latest = body !== null && typeof body === "object" && typeof body.version === "string" ? body.version : null;
					update.latest = latest;
					try {
						window.sessionStorage.setItem(UPDATE_CACHE_KEY, JSON.stringify({ at: Date.now(), latest }));
					} catch (error) {
						/* storage is optional */
					}
					if (isNewer(latest, VERSION)) onResult(latest);
				})
				.catch(() => {
					/* offline or blocked: no chip, no error */
				});
		}

		/** Defaults; overridable per install through the plugin entry's `config`. */
		const DEFAULTS = {
			/** Horizontal offset from the composer's right edge, in px. */
			offsetX: 402,
			/** Vertical offset from the composer's top edge, in px (negative = upwards). */
			offsetY: -122,
			/** Rendered portrait height, in px. */
			height: 176
		};

		const CSS = `
.tdial-anchor{position:relative;display:inline-block;width:0;height:0;flex:none;pointer-events:none;z-index:60}
.tdial-art{position:absolute;bottom:0;left:50%;z-index:60;height:var(--tdial-h,176px);width:auto;pointer-events:none;transform-origin:50% 100%;transform:translate(calc(-50% + var(--tdial-tx,402px)),var(--tdial-ty,-122px));filter:drop-shadow(0 4px 10px rgba(0,0,0,.38));transition:opacity .35s ease,filter .35s ease}
.tdial-anchor[data-mood="sleep"] .tdial-art{opacity:.8;filter:drop-shadow(0 4px 10px rgba(0,0,0,.3)) saturate(.82) brightness(.94);animation:td-a-sleep 5.4s ease-in-out infinite}
.tdial-anchor[data-mood="half"] .tdial-art{opacity:.94;filter:drop-shadow(0 4px 10px rgba(0,0,0,.34)) saturate(.94);animation:td-a-half 4.4s ease-in-out infinite}
.tdial-anchor[data-mood="open"] .tdial-art{animation:td-a-open 3.6s ease-in-out infinite}
.tdial-anchor[data-mood="burn"] .tdial-art{filter:drop-shadow(0 4px 16px rgba(226,190,122,.55));animation:td-a-burn 2.4s ease-in-out infinite}
.tdial-badge{position:absolute;left:50%;bottom:calc(var(--tdial-h) - var(--tdial-ty) + 4px);transform:translateX(calc(-50% + var(--tdial-tx,402px)));z-index:61;pointer-events:auto;display:inline-flex;align-items:center;gap:4px;padding:2px 7px;border-radius:9px;background:rgba(24,26,32,.82);border:1px solid rgba(226,190,122,.45);color:#e9dcc0;font:500 11px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;white-space:nowrap;text-decoration:none;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.35);backdrop-filter:blur(4px);transition:background .2s ease,border-color .2s ease,opacity .3s ease;opacity:.92}
.tdial-badge:hover{background:rgba(34,36,44,.94);border-color:rgba(226,190,122,.72);opacity:1}
.tdial-badge::before{content:"↑";font-size:10px;opacity:.9}
@keyframes td-a-sleep{0%,100%{transform:translate(calc(-50% + var(--tdial-tx,402px)),var(--tdial-ty,-122px)) scale(1) rotate(0deg)}50%{transform:translate(calc(-50% + var(--tdial-tx,402px)),calc(var(--tdial-ty,-122px) - 1.5px)) scale(1.004) rotate(-.7deg)}}
@keyframes td-a-half{0%,100%{transform:translate(calc(-50% + var(--tdial-tx,402px)),var(--tdial-ty,-122px)) rotate(-.7deg)}50%{transform:translate(calc(-50% + var(--tdial-tx,402px)),calc(var(--tdial-ty,-122px) - 3px)) rotate(.7deg)}}
@keyframes td-a-open{0%,100%{transform:translate(calc(-50% + var(--tdial-tx,402px)),var(--tdial-ty,-122px)) scale(1)}50%{transform:translate(calc(-50% + var(--tdial-tx,402px)),calc(var(--tdial-ty,-122px) - 2px)) scale(1.006)}}
@keyframes td-a-burn{0%,100%{transform:translate(calc(-50% + var(--tdial-tx,402px)),var(--tdial-ty,-122px)) scale(1) rotate(-1deg)}50%{transform:translate(calc(-50% + var(--tdial-tx,402px)),calc(var(--tdial-ty,-122px) - 6px)) scale(1.014) rotate(1deg)}}
@media (prefers-reduced-motion: reduce){.tdial-anchor .tdial-art{animation:none!important}}
`;

		const STYLE_ID = "dsh-thinking-dial/thinking-dial.css";

		/** Install the stylesheet plus the per-install position variables, once. */
		function installStyle(options) {
			if (typeof document === "undefined") return;
			const vars =
				":root{--tdial-tx:" + options.offsetX + "px;--tdial-ty:" + options.offsetY + "px;--tdial-h:" + options.height + "px}";
			const previous = document.querySelector('style[data-plugin-css="' + STYLE_ID + '"]');
			if (previous !== null) {
				previous.textContent = CSS + vars;
				return;
			}
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-thinking-dial";
			tag.dataset.pluginCss = STYLE_ID;
			tag.textContent = CSS + vars;
			document.head.appendChild(tag);
		}

		/** Coerce the plugin entry's `config` into the option shape, ignoring junk. */
		function normalizeOptions(config) {
			const options = { offsetX: DEFAULTS.offsetX, offsetY: DEFAULTS.offsetY, height: DEFAULTS.height, checkUpdates: true };
			if (config === undefined || config === null || typeof config !== "object") return options;
			for (const key of ["offsetX", "offsetY", "height"]) {
				const value = config[key];
				if (typeof value === "number" && Number.isFinite(value)) options[key] = value;
			}
			if (config.checkUpdates === false) options.checkUpdates = false;
			if (options.height < 40) options.height = 40;
			if (options.height > 720) options.height = 720;
			return options;
		}

		/** Adapter effort ids mapped to short Chinese labels; unknown ids fall back to the adapter name. */
		const EFFORT_ZH = {
			minimal: "极速",
			none: "极速",
			low: "轻思",
			medium: "标准",
			mid: "标准",
			standard: "标准",
			high: "深思",
			xhigh: "极限",
			veryhigh: "极限",
			ultra: "极限",
			max: "极限",
			maximum: "极限"
		};

		/**
		 * Resolve the caption for one effort level.
		 * @param effort - adapter-published level ({ id, name }).
		 * @param index - position in the level list.
		 * @returns short label used for the hover title.
		 */
		function labelOf(effort, index) {
			if (effort === undefined) return "档位 " + (index + 1);
			const id = String(effort.id === undefined ? "" : effort.id).toLowerCase();
			if (EFFORT_ZH[id] !== undefined) return EFFORT_ZH[id];
			const name = String(effort.name === undefined ? "" : effort.name);
			const key = name.toLowerCase();
			if (EFFORT_ZH[key] !== undefined) return EFFORT_ZH[key];
			return name !== "" && name.length <= 6 ? name : "档位 " + (index + 1);
		}

		/** Pick the model entry the session is currently routed to. */
		function modelOf(snapshot, current) {
			if (snapshot === undefined || current === null || current === undefined) return undefined;
			const groups = snapshot.groups === undefined ? [] : snapshot.groups;
			for (const group of groups) {
				if (group.id !== current.provider) continue;
				for (const model of group.models === undefined ? [] : group.models) {
					if (model.id === current.model) return model;
				}
			}
			return undefined;
		}

		/**
		 * Portrait beside the composer. Renders nothing when the model publishes
		 * fewer than two reasoning levels (or none at all), and in sub-agent
		 * sessions, so the layout never shifts for models without reasoning.
		 * @param props - { available, directory } injected by the session slot.
		 */
		function ThinkingArt(props) {
			const directory = props.directory;
			const [latest, setLatest] = react.useState(null);
			react.useEffect(() => {
				if (updateEnabled !== true) return undefined;
				let alive = true;
				checkForUpdate((version) => {
					if (alive) setLatest(version);
				});
				return () => {
					alive = false;
				};
			}, []);
			if (directory === undefined || directory === null || typeof directory.subscribe !== "function" || typeof directory.getSnapshot !== "function") return null;
			const snapshot = react.useSyncExternalStore(
				react.useCallback((listener) => directory.subscribe(listener), [directory]),
				react.useCallback(() => directory.getSnapshot(), [directory])
			);
			const current = snapshot === undefined ? undefined : snapshot.current;
			const model = modelOf(snapshot, current);
			const reasoning = model === undefined ? undefined : model.reasoning;
			const efforts = reasoning !== undefined && Array.isArray(reasoning.efforts) ? reasoning.efforts : [];
			const count = efforts.length;
			if (props.available !== true || count < 2) return null;

			const wanted = current === undefined ? undefined : current.reasoningEffort;
			let index = efforts.findIndex((level) => level.id === wanted);
			if (index < 0) {
				const fallback = reasoning.defaultEffort;
				index = efforts.findIndex((level) => level.id === fallback);
				if (index < 0) index = 0;
			}
			const ratio = Math.min(1, Math.max(0, index / (count - 1)));
			const mood = ratio >= 0.995 ? "burn" : ratio >= 0.45 ? "open" : ratio >= 0.12 ? "half" : "sleep";

			const art = jsx("img", {
				className: "tdial-art",
				src: FACES[mood],
				alt: "",
				draggable: false,
				"data-mood": mood
			}, "art");
			const badge = latest !== null && isNewer(latest, VERSION)
				? jsx("a", {
					className: "tdial-badge",
					href: RELEASES_URL,
					target: "_blank",
					rel: "noreferrer noopener",
					title: "新版 " + latest + " 已发布（当前 " + VERSION + "）· 卸载后重新安装即可升级",
					children: "v" + latest
				}, "badge")
				: null;

			return jsx("span", {
				className: "tdial-anchor",
				"data-mood": mood,
				title: "思考强度：" + labelOf(efforts[index], index) + (latest !== null && isNewer(latest, VERSION) ? "（有新版本 " + latest + "）" : ""),
				children: badge === null ? art : [art, badge]
			});
		}

		/**
		 * Required client services. `modelDirectories` is deliberately absent: it is
		 * published by the model-selection plugin, so it is awaited inside apply
		 * instead of gating activation (the same split the official plugins use).
		 */
		const inject = ["slots", "sessions", "remote", "remote.session"];

		/**
		 * Register the portrait in the composer's right seat, bound to the shared
		 * per-session model directory (the same store the model menu writes to,
		 * so switching the reasoning level in the menu moves the portrait).
		 * @param ctx - client root context.
		 * @param config - optional plugin entry config ({ offsetX, offsetY, height }).
		 */
		function apply(ctx, config) {
			try {
				applyInner(ctx, config);
			} catch (error) {
				console.error("dsh-thinking-dial: apply failed", error);
				throw error;
			}
		}

		/** Body of {@link apply}, isolated so a throw is traceable. */
		function applyInner(ctx, config) {
			const options = normalizeOptions(config);
			updateEnabled = options.checkUpdates !== false;
			installStyle(options);
			ctx.inject(["slots", "modelDirectories"], (scope) => {
				const models = scope.modelDirectories;
				const sessions = scope.sessions;
				scope.slots.inject("conversation.input.right", () => {
					const handle = scope.slots.register({
						id: "thinking-art",
						name: "conversation.input.right",
						inject: (sessionId) => {
							try {
								const directory = models.directoryFor(sessionId);
								const available = sessions === undefined || sessions.subagentAddress(sessionId) === undefined;
								return { available, directory: directory.store };
							} catch (error) {
								return { available: false };
							}
						}
					}, ThinkingArt);
					return handle;
				});
			});
		}

		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});