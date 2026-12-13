# Autonomous multiplayer service

The engine and command layer are pure modules, not a deployed service. Existing Firebase rules and public multiplayer remain unchanged.

Production requirements:
- Authenticate Firebase ID tokens server-side; never trust a client-supplied UID or timestamp.
- Store private question bank outside public GitHub Pages assets; existing public questions cannot be used for prize-bearing secure competition.
- Atomically persist room state with version checks and enforce one active room per creator, creation rate limits and expiry.
- Server-owned scheduling for deadlines, recovery after restart and venue closure.
- Expose only sanitized views; deny direct client writes to authoritative state.
- Record question appearances once per launched question.
- Run integration tests for concurrent commands and quota limits.

Firebase Spark does not provide a deployed trusted Node runtime for this engine. Do not enable billing or deploy an external service without checking its terms, quotas and credentials. GitHub Actions is CI, not a real-time game server.

Until deployment, solo preview is recreational and existing hosted multiplayer is unchanged.
