# Changelog

## 0.3.0

- The portrait can now notice a newer release: it asks the npm registry for the latest version at most once per six hours and, when one exists, shows a small `vX.Y.Z ↑` chip above the portrait linking to the release notes
- The check is silent by design — offline, blocked registry, or a failed request all render nothing, and the plugin never installs or updates itself
- Structured feedback: issue forms for bugs and feature requests, plus auto-triage that labels and acknowledges every new issue
- A reading of the maintenance side in the README: how users update, how feedback flows in

## 0.2.1

- Publish via npm Trusted Publishing (GitHub Actions OIDC), no long-lived token
- Provenance attestation for every release
- Workflow also runs from a `[publish]` marked commit on `main`, for networks where `git push` over 443 is blocked

## 0.2.0

- First public release: whale-maid portrait beside the DSH composer
- Four states (sleep / half / open / burn) driven by the reasoning effort level
- Per-state motion, warm halo on the highest tier, read-only (never writes effort)
- Faces inlined into the built client, no static asset route needed
