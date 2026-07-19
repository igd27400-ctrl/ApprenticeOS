# ApprenticeOS architecture

## Closed-loop data flow

```mermaid
flowchart TD
  T[Five fictional expert examples] --> P1[policy.v1.json]
  P1 --> E29[29 baseline evals]
  E29 --> S1{29 / 29?}
  S1 -->|yes| N[New peanut request]
  N --> W[Wrong v1 decision]
  W --> C[Expert correction]
  C --> R30[regression-030.json]
  R30 --> S2{Run 30 on v1}
  S2 -->|29 / 30| PATCH[repair.patch.json]
  PATCH --> P2[policy.v2.json]
  P2 --> S3{Run all 30}
  S3 -->|any failure| BLOCK[Deployment blocked]
  BLOCK --> PATCH
  S3 -->|30 / 30| V[Re-evaluate original request]
  V --> G[Deployment gate]
  G --> ZIP[Agent Pack ZIP]
```

## Runtime request path

```mermaid
sequenceDiagram
  participant UI as Demo workspace
  participant API as Next.js server route
  participant State as Demo state adapter
  participant Engine as Local policy engine
  participant Evals as Evaluation runner

  UI->>API: Save correction
  API->>State: Persist correction + regression #30
  State->>Evals: Run baseline + regression on v1
  Evals->>Engine: Classify each message
  Engine-->>Evals: Zod-validated decisions
  Evals-->>State: 29 passed / 30 total
  State-->>UI: Deployment blocked
  UI->>API: Generate minimal repair
  API->>State: Validate and apply patch
  State->>Evals: Run all 30 on v2
  Evals-->>State: 30 passed / 30 total
  State-->>UI: Ready to deploy
```

## Trust boundaries

- Browser code never imports or receives the OpenAI API key.
- The Responses API is called only in a server route.
- Every online model response is parsed by `decisionSchema`.
- The deterministic policy result overwrites safety-critical model fields.
- The evaluation runner, not UI state, computes pass/fail counts.
- The ZIP builder checks the 30/30 gate again independently.
- Codex is never exposed as a public web execution endpoint.

## Storage

Local development writes generated correction artifacts to `.runtime/`. In
read-only deployments the same structure is retained in process memory and is
included in the downloadable ZIP. Long-term, multi-user persistence is
deliberately outside this Build Week scope.
