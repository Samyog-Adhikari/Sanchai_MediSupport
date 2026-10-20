# System Architecture

Product: Rx Reader
Version: 1.0
Date: 2026-10-19
Read with: PRD.md, TRD.md

---

## 1. Context

The system has one human actor, the user, and a set of external services. There are no accounts. A browser holds an anonymous workspace cookie.

```mermaid
flowchart LR
    U[User in browser] -->|HTTPS, workspace cookie| W[Next.js web app]
    W -->|HTTPS, typed client| A[FastAPI API]
    A --> DB[(Supabase PostgreSQL)]
    A --> ST[(Supabase Storage, private)]
    A --> Q[(Redis queue)]
    Q --> WK[Python workers]
    WK --> DB
    WK --> ST
    WK --> E1[Document OCR engine A]
    WK --> E2[Document OCR engine B]
    WK --> E3[Vision-language model A]
    WK --> E4[Vision-language model B]
    A --> T[Cloudflare Turnstile]
```

## 2. Containers

| Container | Technology | Responsibility | Holds secrets |
|---|---|---|---|
| Web app | Next.js, React, TypeScript | Presentation, capture, crop, review UI. Static public pages | No |
| API | FastAPI, Pydantic | Workspace sessions, validation, authorization, signed URLs, matching, job creation | Yes |
| Worker | Python, ARQ | Recognition pipeline, scheduled cleanup, exports | Yes |
| Database | Supabase PostgreSQL | System of record, constraints, triggers, fuzzy search | Managed |
| Object storage | Supabase Storage | Private images, raw OCR outputs, exports | Managed |
| Queue and rate limits | Redis | Jobs, idempotency locks, sliding-window limits | Yes |
| Recognition engines | Third-party APIs | Transcription and extraction | Keys in API and worker only |
| Evaluation stack | Separate Supabase project, harness | Reference dataset, reports | Separate keys |

## 3. Trust boundaries

```
 Zone 1: Untrusted           Zone 2: Edge                Zone 3: Trusted backend        Zone 4: Third parties
 -------------------         -------------------         ------------------------       ---------------------
 Browser, user files   -->   CDN, WAF, Turnstile   -->   API, workers, Redis     -->    OCR and VLM providers
 Image contents                Rate limit                  Database, Storage             (no training, DPA, region)
 Text inside images            Header policy               Secrets
```

Rules:

1. Nothing in Zone 1 is trusted, including text that appears inside an image.
2. Only Zone 3 holds credentials. The browser cannot call the database, storage admin, or any provider.
3. Responses from Zone 4 are validated against schemas before they enter Zone 3 state.
4. Data leaves Zone 3 to Zone 4 only after the quality gate passes, and only the image and a fixed prompt are sent.

## 4. Primary flow: scan a prescription

```mermaid
sequenceDiagram
    participant B as Browser
    participant API as FastAPI
    participant S as Storage
    participant Q as Queue
    participant W as Worker
    participant E as Engines
    participant DB as PostgreSQL

    B->>B: Capture, crop, quality check, resize
    B->>API: POST /prescriptions (Idempotency-Key)
    API->>DB: Insert prescription (status created)
    API-->>B: Signed upload URL
    B->>S: Upload normalized image
    B->>API: POST /prescriptions/{id}/process
    API->>API: Validate file, hash, quality gate
    API->>Q: Enqueue process_prescription
    API-->>B: job_id
    B->>API: GET /jobs/{id}/events (SSE)
    W->>S: Fetch image
    W->>W: Normalize, segment lines
    par Parallel transcription
        W->>E: Engine A and B (document OCR)
        W->>E: Model A and B (vision-language)
    end
    W->>W: Fuse, score agreement
    W->>DB: Catalogue candidates (trigram, phonetic)
    W->>W: Plausibility and LASA rules
    W->>E: Second look on low-agreement crops
    W->>DB: Persist items, candidates, flags (one transaction)
    W-->>API: Job complete
    API-->>B: SSE complete
    B->>API: GET /prescriptions/{id}/items
    API-->>B: Items, flags, signed image URL
```

## 5. Review and confirmation flow

```mermaid
stateDiagram-v2
    [*] --> unverified: extracted
    unverified --> needs_review: engines disagree, LASA, weak catalogue match, ambiguous abbreviation
    unverified --> confirmed: user confirms
    needs_review --> confirmed: user selects candidate or corrects, then confirms
    needs_review --> unreadable: user or system marks unreadable
    unverified --> unreadable
    confirmed --> needs_review: user edits a critical field
    unreadable --> needs_review: user supplies a reading
    confirmed --> [*]
```

Only user-originated requests can enter `confirmed`. The database trigger rejects any other source.

## 6. Matching flow

```mermaid
flowchart TD
    A[Confirmed prescription items] --> B{Any unresolved critical flag?}
    B -- yes --> U[Result: Prescription unclear]
    B -- no --> C[Resolve prescribed product]
    C --> D[Load non-archived, non-expired inventory]
    D --> E{Identity, strength, form, release, route all equal and inventory verified?}
    E -- yes --> M[Result: Matching medicine found]
    E -- no --> F{Same ingredient or high name similarity?}
    F -- yes --> P[Result: Possible match, verify]
    F -- no --> N[Result: Not found in inventory]
    M --> R[Attach reason codes and explanation]
    P --> R
    N --> R
    U --> R
    R --> S[(medicine_matches with rules_version)]
```

## 7. Medicine package scan flow

```mermaid
flowchart TD
    A[Photo or camera frame] --> B{Barcode readable?}
    B -- yes --> C[Decode barcode]
    C --> D{Found in catalogue packages?}
    D -- yes --> V[Prefill verified product, user confirms quantity and expiry]
    D -- no --> T
    B -- no --> T[Printed text recognition]
    T --> G{Name, strength, form read with agreement?}
    G -- yes --> H[Catalogue candidates, user confirms]
    G -- no --> I[Ask for another photo or manual entry]
    H --> V
    I --> M[Manual entry marked user_entered]
    V --> INV[(inventory_items)]
    M --> INV
```

## 8. Deployment topology

```mermaid
flowchart TB
    subgraph Edge
        CDN[CDN and WAF]
    end
    subgraph Web hosting
        WEB[Next.js static and server rendering]
    end
    subgraph Backend platform
        API[FastAPI containers, autoscaled]
        WRK[Worker containers, autoscaled by queue depth]
        RED[(Managed Redis)]
    end
    subgraph Supabase production project
        PG[(PostgreSQL)]
        OBJ[(Storage)]
    end
    subgraph Supabase evaluation project
        EPG[(Eval database)]
        EOBJ[(Eval storage)]
    end
    CDN --> WEB
    CDN --> API
    WEB --> API
    API --> PG
    API --> OBJ
    API --> RED
    WRK --> RED
    WRK --> PG
    WRK --> OBJ
```

- Regions for the database, storage, API, and workers are chosen together to keep image and text processing in the agreed jurisdiction.
- The evaluation project has separate credentials and no network path from the production API.

## 9. Recognition pipeline as a module

```
apps/api/src/pipeline/
  intake.py            validation, quality gate, hashing
  normalize.py         perspective, orientation, deskew, variants
  layout.py            line and entry segmentation
  engines/
    base.py            Engine protocol: transcribe(image, hints) -> EngineResult
    gdocai.py
    azure_read.py
    vlm_primary.py
    vlm_secondary.py
    specialist.py      optional
  extract.py           schema-constrained structured extraction
  fuse.py              alignment, voting, agreement scoring
  catalogue.py         candidate generation and scoring
  rules.py             plausibility, LASA, abbreviation, status assignment
  second_look.py       crop re-run cascade
  persist.py           single-transaction write
  calibrate.py         score calibration loaded from evaluation output
```

Engine protocol:

```python
class Engine(Protocol):
    name: str
    version: str
    async def transcribe(self, image: PreparedImage, hints: Hints) -> EngineResult: ...

@dataclass
class EngineResult:
    lines: list[Line]          # text, bbox, per-token confidence if available
    raw: dict                  # provider payload, stored privately, expires
    latency_ms: int
    cost_micros: int
```

Engines register through configuration, so adding or removing one needs no change in `fuse.py` or `rules.py`.

## 10. Failure modes and behavior

| Failure | Detection | System behavior | User sees |
|---|---|---|---|
| One engine times out | Timeout, circuit breaker | Continue with remaining engines, mark reduced coverage, raise review bias | Normal review screen with more items flagged |
| All engines fail | Job error | Job `failed`, no items created | Plain error and a retry button |
| Malformed model output | Pydantic validation | One retry, then entry unreadable for that engine | Entry flagged |
| Image too blurry | Quality gate | Reject before paid calls | Specific retake message with the reason |
| Duplicate submit | Idempotency key and hash | Return the existing job | No duplicates |
| Rate limit reached | Redis limiter | HTTP 429 with retry time | Message with wait time |
| Cost ceiling reached | Cost counter | Block new processing | Message that daily capacity is reached |
| Database unavailable | Health check | HTTP 503, queue retains jobs | Error with retry |
| Storage cleanup fails | Cleanup job alert | Retry, alert operator | None |
| Catalogue has no candidate | Score floor | Keep raw text, no suggestion | Manual entry offered |

## 11. Scalability and cost control

- API is stateless. Workers scale by queue depth.
- Engine calls run in parallel to keep latency near the slowest engine, and the second look is capped per entry.
- The cheapest rejection runs first: type, size, blank, blur, duplicate hash.
- Per-engine cost is recorded per run, and the evaluation harness reports cost per prescription for each engine combination.
- The catalogue is queried with indexed trigram search, and hot catalogue entries are cached in the worker process.

## 12. Mobile readiness

- The OpenAPI contract is versioned (`/api/v1`). Breaking changes go to `/api/v2`.
- Workspace sessions work with cookies on web. For native clients a token transport option is added to the same workspace model in Phase 15, with no change to the data model.
- The pipeline and matching logic have no web-specific code.

## 13. Architecture decision records to create

Stored in `/docs/adr`.

1. Anonymous workspaces instead of accounts.
2. Backend-only database access with deny-all RLS.
3. Multi-engine fusion with catalogue-constrained resolution.
4. Deterministic matching with no language model in the decision.
5. ARQ and Redis for jobs.
6. SSE for job progress.
7. Upload compression policy for handwriting.
8. Engine selection results from the bake-off.
9. Catalogue source for the launch country.
10. Retention periods.
