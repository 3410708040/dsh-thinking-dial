# Changelog

## 0.2.1

- Publish via npm Trusted Publishing (GitHub Actions OIDC), no long-lived token
- Provenance attestation for every release
- Workflow also runs from a `[publish]` marked commit on `main`, for networks where `git push` over 443 is blocked

## 0.2.0

- First public release: whale-maid portrait beside the DSH composer
- Four states (sleep / half / open / burn) driven by the reasoning effort level
- Per-state motion, warm halo on the highest tier, read-only (never writes effort)
- Faces inlined into the built client, no static asset route needed
