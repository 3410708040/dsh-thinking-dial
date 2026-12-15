/**
 * dsh-thinking-dial — host half.
 *
 * The visible part of this plugin is the browser module shipped at ./client,
 * which the DSH web app loads once it is listed in the bundle patch. The host
 * half exists so the package has a valid entry point; there is nothing to do
 * on the server (no routes, no services, no storage).
 */
export function apply() {}