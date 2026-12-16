#!/usr/bin/env node
/**
 * Build lib/client.js from src/client.js by inlining the four portraits as data URLs.
 *
 *   node scripts/build.mjs
 *
 * assets/faces/{sleep,half,open,burn}.webp are the single source of truth for the
 * artwork; the shipped module embeds them so no runtime asset route is needed.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MOODS = ["sleep", "half", "open", "burn"];

async function main() {
	const faces = {};
	for (const mood of MOODS) {
		const bytes = await readFile(resolve(ROOT, "assets", "faces", `${mood}.webp`));
		faces[mood] = `data:image/webp;base64,${bytes.toString("base64")}`;
	}

	const template = await readFile(resolve(ROOT, "src", "client.template.js"), "utf8");
	if (!template.includes("__FACES_JSON__")) {
		throw new Error("src/client.template.js is missing the FACES placeholder");
	}

	const manifest = JSON.parse(await readFile(resolve(ROOT, "package.json"), "utf8"));
	const repoUrl = String(manifest.repository && manifest.repository.url ? manifest.repository.url : manifest.homepage)
		.replace(/^git\+/, "")
		.replace(/\.git$/, "");
	const releasesUrl = `${repoUrl}/releases`;
	const replacements = {
		__FACES_JSON__: JSON.stringify(faces, null, "\t"),
		__VERSION__: String(manifest.version),
		__RELEASES_URL__: releasesUrl
	};
	let output = template;
	for (const [placeholder, value] of Object.entries(replacements)) {
		output = output.split(placeholder).join(value);
	}
	for (const placeholder of Object.keys(replacements)) {
		if (output.includes(placeholder)) {
			throw new Error(`${placeholder} survived the build`);
		}
	}

	await mkdir(resolve(ROOT, "lib"), { recursive: true });
	const target = resolve(ROOT, "lib", "client.js");
	await writeFile(target, output, "utf8");

	const kb = (Buffer.byteLength(output, "utf8") / 1024).toFixed(1);
	console.log(`built lib/client.js (${kb} KB, ${MOODS.length} portraits inlined)`);
}

main().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});