# Experimental deployment
Node.js 22 or newer. From repository root run `node server/demo.mjs`.
Set QP_FULL_BANK=1 for the full catalog, QP_IDENTITY_SECRET to a private random secret of at least 32 characters, QP_HISTORY_FILE and QP_ROOMS_FILE to separate files on a persistent private volume. PORT defaults to 8787. GET /health checks process availability only.
The server binds to loopback intentionally. Do not expose it publicly before implementing Firebase authentication, rate limiting, establishment isolation, private question storage, HTTPS and a recovery policy. Never commit secrets or runtime data. File adapters are single-process only. No paid infrastructure is authorized by this document.
