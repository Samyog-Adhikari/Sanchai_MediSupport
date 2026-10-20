# Technical Requirements Document

Product: Rx Reader
Version: 1.0
Date: 2026-10-19
Read with: PRD.md, ARCHITECTURE.md, DESIGN.md, AGENT.md

---

## 1. Engineering principles

1. Safety logic lives in the backend. The interface reflects it and cannot override it.
2. AI output is untrusted input. Validate with schemas, then check against the catalogue, then show to a human.
3. Every recognition engine sits behind an adapter. Swapping an engine is a configuration change.
4. Matching is deterministic code over verified data. No model decides a match.
5. No secret ever reaches the browser. The browser never talks to the database or to AI providers.
6. Measure before choosing. Engines, prompts, and thresholds are selected on the reference dataset, not on demos.
7. Budgets are enforced in CI: performance, bundle size, accessibility, and design rules.

## 2. Technology stack

| Layer | Choice | Reason |
|---|---|---|
| Web framework | Next.js (current stable, App Router), React, TypeScript strict | Server components keep client JavaScript small. Static rendering for public pages. |
| Styling | Tailwind CSS v4 with a custom token theme, Radix UI primitives for behavior | Own look, accessible behavior. Do not ship the default shadcn theme. |
| Forms and validation | React Hook Form, Zod | Shared schemas with the API client. |
| Client state | Server state through TanStack Query, local state through React | No global store needed. |
| Icons | Phosphor Icons (Regular weight), imported per icon, plus a few custom SVGs | Replaces Lucide. Capped at 14 glyphs (DESIGN.md section 8). |
| Fonts | Source Serif 4, Atkinson Hyperlegible Next, IBM Plex Mono, self-hosted woff2 | Legibility for medical text, none of the banned families. |
| Image handling in browser | Canvas and `createImageBitmap`, OpenCV.js only in a lazy worker for edge detection | Crop, rotate, quality checks without a large initial bundle. |
| Barcode | Native `BarcodeDetector` where available, `zxing-wasm` lazy fallback | Zero cost when unused. |
| Backend API | Python 3.12, FastAPI, Pydantic v2, uvicorn | Strong OCR and image ecosystem, typed contracts. |
| Python tooling | uv, ruff, mypy strict, pytest | Fast, reproducible. |
| Image processing | OpenCV, Pillow, pillow-heif, pypdfium2, scikit-image | Preprocessing and PDF rasterization. |
| Database | Supabase PostgreSQL with extensions `pg_trgm`, `fuzzystrmatch`, `unaccent`, `pgcrypto`, optional `vector` | Relational integrity, fuzzy name search in SQL. |
| File storage | Supabase Storage, private buckets, signed URLs under 5 minutes | Images stay private. |
| Migrations | Supabase CLI SQL migrations in `/supabase/migrations` | Versioned, reviewable. |
| Job queue | Redis with ARQ | Async-native Python workers, retries, idempotency. |
| Realtime job status | Server-Sent Events from FastAPI, polling fallback | Simple, proxy-friendly, no extra service. |
| Bot and abuse protection | Cloudflare Turnstile, per-IP and per-workspace rate limits in Redis | Stands in for accounts. |
| Observability | Structured JSON logs with redaction, OpenTelemetry traces, Sentry with scrubbing | Never logs image content or extracted text. |
| Testing | pytest, Hypothesis, Vitest, Playwright, axe-core, Lighthouse CI | Unit, property, end to end, accessibility, performance. |
| Hosting | Frontend on a managed Next.js host, API and worker on a managed container platform, Redis managed | Independent scaling and secrets. Regions chosen in Phase 0. |
| CDN and edge | Cloudflare in front, or the host CDN | Static caching, Brotli, HTTP/3. |

## 3. Repository layout

```
/apps
  /web                Next.js app
  /api                FastAPI app, workers, pipeline
/packages
  /contracts          OpenAPI spec and generated TypeScript client
  /design-tokens      Single source of truth for colors, type, spacing
/supabase
  /migrations         SQL migrations
  /seed               Dev seed data (synthetic only)
  /tests              pgTAP tests for constraints and access
/eval
  /datasets           Manifests only. Images are never committed.
  /harness            Metrics, runners, report generation
/docs
  /adr                Architecture decision records
  /perf               Lighthouse JSON and before/after reports
  PRD.md TRD.md ARCHITECTURE.md DESIGN.md
/scripts              Lint rules, CI helpers
AGENT.md
```

## 4. Anonymous workspace model

There is no authentication. Every record is scoped to a workspace.

### 4.1 Creation

1. User accepts the terms on the consent screen.
2. Browser posts to `POST /api/v1/workspaces` with a Turnstile token.
3. API generates a 256-bit random secret, stores only its SHA-256 hash with a per-row salt, and returns the secret once as an httpOnly, Secure, SameSite=Strict, `__Host-` prefixed cookie. Path `/`, 90-day sliding expiry.
4. The workspace id is a UUID that is not a secret and carries no meaning.

### 4.2 Request authorization

- Every protected request carries the cookie. A FastAPI dependency resolves it to a `workspace_id` using a constant-time comparison.
- All queries filter by `workspace_id`. Repository functions require it as an argument, so a missing filter fails type checking.
- The service role key lives only in the API and worker environment.

### 4.3 Database access policy

- Row Level Security is enabled on every table.
- No policies are granted to `anon` or `authenticated` roles. Direct client access is denied by default.
- The API connects as a dedicated role with `BYPASSRLS` limited to the application schema, and pgTAP tests assert that `anon` cannot read or write any table.
- Storage buckets are private with no public policies. Downloads use signed URLs created by the API after checking workspace ownership.

### 4.4 Recovery code

- Optional. The API generates a 12-word code from a fixed wordlist, shows it once, stores an Argon2id hash.
- `POST /api/v1/workspaces/recover` exchanges a valid code for a new session cookie. Attempts are rate limited and logged.

### 4.5 Consequences to state in the interface

- Clearing cookies without a recovery code loses access. The data then expires under the retention rules.
- Shared devices share a workspace. The settings page offers "Delete everything on this device".

## 5. Data model

All primary keys are UUIDs (`gen_random_uuid()`). All tables have `created_at timestamptz not null default now()`. Foreign keys are enforced. Deleting a workspace cascades to every dependent row, and a storage cleanup job removes the files.

### 5.1 Core DDL

```sql
create extension if not exists pg_trgm;
create extension if not exists fuzzystrmatch;
create extension if not exists unaccent;

create type review_status as enum ('unverified','needs_review','confirmed','unreadable');
create type prescription_status as enum ('created','uploaded','processing','ready','failed','deleted');
create type match_status as enum ('matched','possible','not_found','unclear');
create type verification_status as enum ('verified','user_entered','unverified');

create table workspaces (
  id uuid primary key default gen_random_uuid(),
  secret_hash bytea not null,
  secret_salt bytea not null,
  recovery_hash text,
  locale text not null default 'en',
  consent_version text not null,
  consent_at timestamptz not null,
  last_seen_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '90 days',
  created_at timestamptz not null default now()
);

create table prescriptions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  status prescription_status not null default 'created',
  idempotency_key text not null,
  page_count int not null default 0 check (page_count between 0 and 10),
  header jsonb not null default '{}',
  image_expires_at timestamptz,
  created_at timestamptz not null default now(),
  unique (workspace_id, idempotency_key)
);

create table prescription_pages (
  id uuid primary key default gen_random_uuid(),
  prescription_id uuid not null references prescriptions(id) on delete cascade,
  page_number int not null check (page_number > 0),
  storage_path text not null,
  width int not null, height int not null,
  sha256 text not null,
  quality jsonb not null default '{}',
  unique (prescription_id, page_number)
);

create table ocr_runs (
  id uuid primary key default gen_random_uuid(),
  prescription_id uuid not null references prescriptions(id) on delete cascade,
  engine text not null,               -- e.g. gdocai, azure_read, vlm_a, vlm_b, crop_review
  model_version text not null,
  prompt_version text,
  status text not null,
  latency_ms int,
  cost_micros bigint,
  raw_output_path text,               -- stored privately, expires
  raw_expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table prescription_items (
  id uuid primary key default gen_random_uuid(),
  prescription_id uuid not null references prescriptions(id) on delete cascade,
  page_id uuid references prescription_pages(id) on delete set null,
  position int not null,
  bbox jsonb,                          -- normalized page coordinates
  raw_text text not null,              -- fused transcription, never overwritten by edits
  engine_readings jsonb not null,      -- per engine reading for this line
  normalized_name text,
  catalogue_id uuid references medicine_catalogue(id),
  strength_value numeric, strength_unit text,
  form text, route text,
  dose_raw text, frequency_raw text, frequency_code text,
  duration_raw text, quantity_raw text,
  agreement_score numeric check (agreement_score between 0 and 1),
  flags text[] not null default '{}',  -- LASA, ABBREV_AMBIGUOUS, STRENGTH_IMPLAUSIBLE ...
  review_status review_status not null default 'unverified',
  confirmed_at timestamptz,
  unique (prescription_id, position)
);

create table item_edits (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references prescription_items(id) on delete cascade,
  field text not null,
  old_value text, new_value text,
  source text not null check (source in ('user','candidate','system')),
  created_at timestamptz not null default now()
);

create table medicine_catalogue (
  id uuid primary key default gen_random_uuid(),
  generic_name text not null,
  brand_name text,
  active_ingredients jsonb not null,   -- [{name, strength_value, strength_unit}]
  strength_value numeric, strength_unit text,
  form text not null,
  release_type text not null default 'immediate',  -- immediate, extended, delayed ...
  route text,
  manufacturer text,
  atc_code text,
  country text not null,
  source text not null, source_id text,
  search_text text generated always as (lower(unaccent(coalesce(brand_name,'') || ' ' || generic_name))) stored,
  updated_at timestamptz not null default now()
);
create index on medicine_catalogue using gin (search_text gin_trgm_ops);

create table inventory_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  catalogue_id uuid references medicine_catalogue(id),
  display_name text not null,
  strength_value numeric, strength_unit text,
  form text, release_type text,
  quantity numeric not null check (quantity >= 0),
  quantity_unit text,
  expiry_date date,
  verification verification_status not null default 'unverified',
  archived_at timestamptz,
  created_at timestamptz not null default now()
);

create table medicine_matches (
  id uuid primary key default gen_random_uuid(),
  prescription_item_id uuid not null references prescription_items(id) on delete cascade,
  inventory_item_id uuid references inventory_items(id) on delete set null,
  status match_status not null,
  reason_codes text[] not null,
  explanation jsonb not null,
  rules_version text not null,
  created_at timestamptz not null default now()
);
```

### 5.2 Remaining tables

| Table | Purpose and key columns |
|---|---|
| `medicine_aliases` | `catalogue_id`, `alias`, `alias_type` (brand, generic, spelling, abbreviation), trigram index |
| `lasa_pairs` | `name_a`, `name_b`, `source`, `severity`. Look-alike sound-alike pairs, forces review |
| `abbreviation_dictionary` | `token`, `expansion`, `ambiguous bool`, `context`, `locale` |
| `item_candidates` | `item_id`, `catalogue_id`, `rank`, `score`, `score_parts jsonb` |
| `medicine_packages` | `inventory_item_id`, `barcode`, `package_size`, `batch_number`, `photo_path` |
| `inventory_events` | `inventory_item_id`, `event_type`, `quantity_delta`, `note` |
| `audit_events` | `workspace_id`, `event_type`, `resource_type`, `resource_id`, `actor` (`user` or `system`), `metadata` |
| `consent_records` | `workspace_id`, `document`, `version`, `accepted_at` |
| `jobs` | `id`, `workspace_id`, `kind`, `status`, `attempt`, `idempotency_key`, `error_code` |
| `eval_samples` | `id`, `split`, `difficulty`, `language`, `reference_json`, `storage_path` (evaluation store, separate project) |
| `eval_runs` | `id`, `config_hash`, `engines`, `started_at`, `git_sha` |
| `eval_results` | `run_id`, `sample_id`, `field`, `predicted`, `reference`, `correct`, `flagged` |

Evaluation data lives in a separate Supabase project and storage bucket from production data.

### 5.3 Constraints enforced in the database

- `prescription_items.review_status = 'confirmed'` requires `confirmed_at` and at least one `item_edits` or confirmation audit row (trigger).
- `medicine_matches` rows can be inserted only for items whose status is `confirmed` (trigger).
- `inventory_items.quantity` never negative. Events are append-only.
- `raw_text` and `engine_readings` are immutable after insert (trigger). Corrections go in new columns and `item_edits`.

## 6. Storage

| Bucket | Content | Access | Retention |
|---|---|---|---|
| `prescriptions` | Normalized page images | Private, signed URL 5 min | 30 days default, user can delete any time |
| `packages` | Medicine package photos | Private, signed URL 5 min | Until inventory item deleted, max 180 days |
| `ocr-raw` | Raw engine outputs for debugging and evaluation | Private, API only | 7 days |
| `exports` | Generated export ZIPs | Private, signed URL 10 min | 24 hours |

Object keys: `{workspace_id}/{prescription_id}/{page}.{ext}`. A scheduled job deletes expired objects and orphaned files, and logs counts only.

## 7. Recognition pipeline

This is the part of the system that decides whether the product is useful and safe. It is a staged cascade, built for accuracy first, then cost.

### 7.1 Engine candidates

The pipeline calls several independent engines and fuses their output. Exact model versions are chosen in the Phase 0 bake-off on the reference dataset, then pinned and re-benchmarked on every change.

| Role | Candidates | Strength | Risk |
|---|---|---|---|
| E1 Document OCR with layout | Google Document AI OCR (handwriting capable) or Cloud Vision `DOCUMENT_TEXT_DETECTION` | Word and line boxes, per-word confidence | Weak on compressed cursive |
| E2 Document OCR with layout | Azure AI Document Intelligence Read | Independent errors from E1, good line geometry | Same class of weakness |
| E3 Vision-language model, primary | Best frontier VLM from the bake-off (candidates: latest Claude Opus and Sonnet vision models, latest Gemini Pro class, latest GPT vision class) | Uses context, abbreviations, and drug-name knowledge to read hard handwriting | Fluent wrong answers, so never trusted alone |
| E4 Vision-language model, secondary | A model from a different vendor than E3 | Independent error profile | Cost |
| E5 Specialist handwriting engine | A handwriting-focused OCR or a fine-tuned TrOCR-class model once data exists | May beat general models on target scripts | Privacy terms, maintenance |
| E6 Printed text engine | Same OCR as E1 or E2 in printed mode, plus barcode decoding | Package scanning | Not for handwriting |

Selection rule: choose the combination with the lowest false exact-match rate and highest uncertainty recall at an acceptable cost, not the best single-engine accuracy. The pipeline must be able to run with any engine removed.

Data protection precondition: before any real prescription goes to a provider, confirm in writing the zero-retention or no-training terms, the processing region, and a data processing agreement. Providers without such terms are excluded.

### 7.2 Stages

```
Stage 0  Intake and quality gate
Stage 1  Normalization and variant generation
Stage 2  Layout and line segmentation
Stage 3  Parallel multi-engine transcription
Stage 4  Structured extraction with schema-constrained VLM
Stage 5  Fusion and agreement scoring
Stage 6  Catalogue-constrained resolution
Stage 7  Targeted second look on low-agreement fields
Stage 8  Safety rules and status assignment
Stage 9  Persist, then present for human review
```

### Stage 0. Intake and quality gate

- Validate MIME by content sniffing, not extension. Strip EXIF after reading orientation. Convert HEIC and PDF pages to images at 300 dpi equivalent.
- Compute quality metrics: Laplacian variance (blur), mean and clipped luminance (dark or glare), text-region estimate, resolution. Reject or ask for retake below configurable thresholds before any paid call.
- Hash the image (SHA-256) for idempotency and duplicate detection.

### Stage 1. Normalization and variant generation

- Page detection and perspective correction (contour-based, with a VLM fallback for corners).
- Orientation fix, deskew, shadow removal, local contrast (CLAHE), mild denoise.
- Generate variants: color corrected, grayscale high-contrast, and adaptive-threshold binarized. Engines receive the variant that tested best for them in the bake-off. Binarized variants are never the only input, because binarization can destroy faint pen strokes.
- Scale so the median text height is within the range engines perform best at (set during the bake-off).

### Stage 2. Layout and line segmentation

- Use E1 and E2 geometry to find text lines and printed versus handwritten regions.
- Segment the medication list region. Group lines into medicine entries using position, numbering, and indentation (for example "1.", "Tab", "Cap", "Syp", "Inj" prefixes).
- Each entry gets a normalized bounding box. These boxes drive the highlight in the review screen and the crops for Stage 7.

### Stage 3. Parallel multi-engine transcription

- Run E1, E2, E3, E4 concurrently with timeouts and per-engine retries with jitter.
- The VLM prompts require: verbatim transcription of exactly what is visible, preserve line order, mark unclear characters with `[?]`, never complete a word from a guess, never expand abbreviations in the transcription field.
- Every engine output is stored raw in `ocr_runs` and `engine_readings`.

### Stage 4. Structured extraction

- A schema-constrained VLM call (JSON schema enforced, temperature 0) receives the image, the line boxes, and the engine transcriptions as hints, and returns per entry: name as written, strength value and unit, form, route, dose, frequency, duration, quantity, plus up to three alternative readings of the name with a rationale.
- Pydantic validates the result. Invalid or truncated JSON is retried once, then the entry is marked `unreadable` for that engine. No repair by guessing.
- Run two prompts with different framings (line-by-line versus whole-page) and compare. Self-consistency across runs is an input to the agreement score.

### Stage 5. Fusion and agreement scoring

- Align engine outputs per entry using box overlap and edit distance.
- Medicine names: character-level voting across engines, ROVER-style, weighted by each engine's measured per-field accuracy from the dataset (not by self-reported confidence).
- Numbers and units: exact-match voting only. Any disagreement on a digit, decimal point, or unit sets the field to `needs_review`. Decimals (for example 0.5 versus 5) and units (mg versus mcg versus g) are treated as critical.
- Agreement score per field combines: cross-engine agreement, run-to-run stability, catalogue support (Stage 6), and image quality in the region. The score is calibrated on the reference dataset with isotonic regression and reported with its reliability diagram. Until calibrated, the interface shows only the status, never a percentage.

### Stage 6. Catalogue-constrained resolution

The goal is to turn a noisy reading into a short list of real products, not to force one.

1. Candidate generation, union of:
   - Trigram similarity (`pg_trgm`) on brand, generic, and aliases.
   - Phonetic keys (Double Metaphone and Soundex) on tokens.
   - Handwriting-aware edit distance with a confusion cost matrix learned from the dataset, for example `n/u`, `rn/m`, `cl/d`, `l/1/I`, `0/o`, `a/o`, `e/c`, `t/f`, `g/q`, `vv/w`. Substitutions that handwriting commonly produces cost less than arbitrary ones.
   - Each engine's alternative readings from Stage 4.
2. Candidate scoring: weighted combination of the above, plus a prior from the strength and form written on the entry.
3. Plausibility checks. The written strength must exist for the candidate product (a 750 mg tablet of a drug that only exists as 500 mg is a red flag). The written form and route must exist for the candidate. Frequency must be in the abbreviation dictionary or parse as a plain-language instruction.
4. Look-alike sound-alike check against `lasa_pairs`. If the top candidate belongs to a pair and its partner is also within a score margin, set flag `LASA` and force `needs_review` with both shown side by side.
5. Output: ranked candidates with `score_parts`. The top candidate is pre-selected only as a suggestion, never as confirmed. If no candidate passes the floor, the entry keeps the raw reading and is `needs_review` or `unreadable`.

Constraining to the catalogue improves accuracy when the drug is in the catalogue and is dangerous when it is not, so the catalogue floor and the "medicine not in catalogue" path (raw text kept, manual entry offered) are mandatory.

### Stage 7. Targeted second look

For entries where agreement is below threshold, or a critical field disagrees:

- Crop the entry region at higher resolution with padding, and re-run E3 and E4 on the crop with a prompt that shows the top candidates and asks which letters are visible, not which drug is likely.
- Re-run a different preprocessing variant on the crop.
- Cap the cascade at two extra calls per entry to bound cost.
- If it still disagrees, the entry stays `needs_review` and the interface shows the candidates and a pharmacist handoff panel.

### Stage 8. Safety rules and status assignment

Rules run in code after all engines finish. They can only make an item more cautious.

| Rule | Effect |
|---|---|
| Any engine marked part of the name unreadable | Name `needs_review` |
| Engines disagree on name and top candidate margin below threshold | Name `needs_review` with candidates |
| Digit, decimal, or unit disagreement | Strength `needs_review` |
| Strength not available for candidate product | `needs_review`, flag `STRENGTH_IMPLAUSIBLE` |
| Ambiguous abbreviation (for example "U" for units, "QD" versus "QID") | `needs_review`, flag `ABBREV_AMBIGUOUS` |
| LASA pair | `needs_review`, flag `LASA` |
| Missing quantity or duration | Stays empty. Never filled in. |
| Any field below calibrated floor | `needs_review` |

No rule can set `confirmed`. Only `PATCH /prescription-items/{id}` with an explicit user confirmation can.

### Stage 9. Persist and present

- Write items, candidates, flags, and engine readings in one transaction.
- Emit job completion over SSE. The review screen loads items with signed image URLs.

### 7.3 Prompts and versioning

- Prompts live in `/apps/api/prompts/` as versioned files. `prompt_version` is stored on each `ocr_run`.
- A prompt change requires a full evaluation run and a comparison report before merge.
- Prompt inputs contain no patient names unless the owner has enabled header extraction.

### 7.4 Learning from corrections

- User edits are stored locally as `item_edits`. They are not used for training unless the user has opted in on a separate consent screen.
- With opt-in, de-identified crops and corrected text can enter an expansion dataset after reviewer confirmation. Fine-tuning a handwriting model is considered only after the reference set is large enough to hold out a test split, and only if the bake-off shows a gap general engines cannot close.

### 7.5 Printed package recognition

- Barcode first (decode, look up in catalogue packages).
- Printed text OCR for name, strength, form, manufacturer, batch, expiry.
- Parse expiry formats (MM/YYYY, EXP, EXP DATE, localized variants) with explicit patterns and ask the user to confirm the date.
- Unknown barcode or low-quality text: ask for another photo or manual entry. No confirmed match.

## 8. Matching engine

Deterministic rules. Version stored as `rules_version` on every result.

Input: confirmed prescription item, workspace inventory (non-archived, non-expired).

```
1  If item is not confirmed: refuse (HTTP 409).
2  If item has unresolved critical flag (LASA unresolved, strength unresolved): result = unclear.
3  Resolve prescribed product P (catalogue id, or ingredient set plus strength plus form plus release type).
4  For each inventory item I:
     identity    = same catalogue id, or same ingredient set
     strength    = same value and unit after unit normalization
     form        = same form
     release     = same release type
     route       = same route when both known
   exact   if identity and strength and form and release and route all equal and I.verification = verified
   possible if identity equal but any of strength, form, release, route differs or is unknown,
              or I.verification is not verified,
              or name similarity high but identity not established
5  Choose best result per prescription item: matched > possible > not_found.
6  Attach reason_codes and a plain-language explanation for each inventory item considered.
```

Reason codes (examples): `SAME_PRODUCT`, `SAME_INGREDIENT_DIFFERENT_STRENGTH`, `SAME_INGREDIENT_DIFFERENT_FORM`, `RELEASE_TYPE_DIFFERS`, `INVENTORY_UNVERIFIED`, `INVENTORY_EXPIRED_EXCLUDED`, `NO_RECORD`, `PRESCRIPTION_UNCONFIRMED`, `LASA_UNRESOLVED`.

Output language rules: the explanation says what was compared and what differed. It never uses "you can take", "use this instead", or "no need to buy".

Property tests (Hypothesis) assert: a strength mismatch can never yield `matched`, an unconfirmed item can never be matched, and an expired item can never be `matched`.

## 9. API

Base path `/api/v1`. JSON. OpenAPI generated from FastAPI and used to generate the TypeScript client in `/packages/contracts`. All endpoints except workspace creation require the workspace cookie.

| Endpoint | Method | Purpose |
|---|---|---|
| `/workspaces` | POST | Create workspace after consent and Turnstile check |
| `/workspaces/me` | GET, DELETE | Read workspace summary. Delete everything |
| `/workspaces/me/recovery-code` | POST | Generate recovery code |
| `/workspaces/recover` | POST | Restore access with a recovery code |
| `/workspaces/me/export` | POST | Start export job |
| `/prescriptions` | POST | Create with `Idempotency-Key`, returns upload URLs |
| `/prescriptions/{id}` | GET, DELETE | Read status. Delete with files |
| `/prescriptions/{id}/process` | POST | Start or retry processing, returns `job_id` |
| `/prescriptions/{id}/items` | GET | Items, candidates, flags, image regions |
| `/prescription-items/{id}` | PATCH | Edit fields, accept candidate, confirm, mark unreadable |
| `/jobs/{id}` | GET | Status |
| `/jobs/{id}/events` | GET (SSE) | Progress stream |
| `/medicines/scan` | POST | Identify a package from photo or barcode |
| `/medicines/search` | GET | Catalogue search for manual entry |
| `/inventory` | GET, POST | List. Add |
| `/inventory/{id}` | PATCH, DELETE | Update. Remove |
| `/inventory/{id}/events` | GET | History |
| `/prescriptions/{id}/match` | POST | Run matching on confirmed items |
| `/prescriptions/{id}/matches` | GET | Stored results with explanations |
| `/health` | GET | Liveness and dependency status, no sensitive data |

Conventions: RFC 9457 problem details for errors, stable machine-readable error codes, cursor pagination, ETags on reads, `Idempotency-Key` on all creating POSTs, request size limits, strict Pydantic models with `extra = forbid`.

## 10. Background jobs

- ARQ workers consume `process_prescription`, `scan_package`, `export_workspace`, `cleanup_expired`.
- Each job is idempotent on `(workspace_id, idempotency_key)`. Retrying creates no duplicate items.
- Retry policy: exponential backoff with jitter, max 3 attempts for transient provider errors, none for validation errors.
- Circuit breaker per provider. When open, the pipeline continues with remaining engines and records reduced coverage. If fewer than the minimum engines respond, processing fails with a clear message and no partial guess is presented as complete.
- Scheduled jobs: delete expired images and raw OCR outputs, delete expired workspaces, purge orphaned storage objects.

## 11. Security and abuse protection

### 11.1 Secrets and keys (requirement 31)

- All provider keys, the Supabase service role key, and the database URL exist only in the API and worker environments, loaded from the host secret manager.
- Frontend environment variables prefixed `NEXT_PUBLIC_` may contain only public values (site URL, Turnstile site key).
- CI runs `gitleaks` on every commit and a build-output scan that fails if any known secret pattern appears in `.next` output or client bundles.
- Keys are scoped to the minimum permission and rotated on a schedule. A runbook exists for revocation.
- Local development uses `.env.local` that is git-ignored, with a committed `.env.example` that has no values.

### 11.2 Abuse protection without accounts

- Turnstile on workspace creation and on first processing in a session.
- Rate limits (Redis, sliding window): per IP and per workspace, separately for upload, process, and scan endpoints.
- Daily cost ceiling per workspace and global, with a visible message when reached.
- Reject early: file type, size, page count, blank image, duplicate hash within a short window.
- Provider calls are only made after the quality gate passes.

### 11.3 Transport and headers

- HTTPS only, HSTS with preload, TLS 1.2 or higher.
- CSP with nonces, no inline scripts, `frame-ancestors 'none'`, `Referrer-Policy: no-referrer`, `Permissions-Policy` allowing only the camera for the app origin, `X-Content-Type-Options: nosniff`.
- CORS restricted to the web origin. Cookies are `__Host-` prefixed.
- CSRF: SameSite=Strict plus a custom header requirement on mutating requests.

### 11.4 Application security

- Input validation with Pydantic. Output encoding in React. No `dangerouslySetInnerHTML` for extracted text.
- Prompt injection: text inside a prescription image can contain instructions. The VLM runs with no tools, outputs only schema-validated JSON, and output never triggers actions. Extracted text is displayed as plain text.
- Dependency scanning (pip-audit, pnpm audit, Dependabot), SAST, container image scan.
- Logs redact bodies, filenames, and extracted text. Error tracking scrubs request data.

## 12. Privacy engineering

- Data minimization: patient and prescriber names are not extracted unless enabled. If enabled, they are stored only on the prescription and included in exports.
- Retention defaults: images 30 days, raw OCR outputs 7 days, audit events 12 months without content, inactive workspaces 90 days. User can delete earlier.
- Deletion is real: rows, storage objects, and queued jobs. Backups roll off on their normal cycle, and the privacy policy states the period.
- Export contains JSON and original images.
- Provider terms are recorded in `/docs/providers.md` with date reviewed, region, retention, and training-use position.
- No third-party analytics that set cookies or fingerprint. If analytics is used, it is cookieless, aggregate, and self-hosted or privacy-focused.

## 13. Frontend engineering and performance

### 13.1 Budgets (enforced in CI with Lighthouse CI and a bundle analyzer)

| Metric | Budget on public pages, mobile, throttled slow 4G, mid-range Android profile |
|---|---|
| Lighthouse performance, accessibility, best practices, SEO | 95 or higher each |
| LCP | Under 2.0 s |
| CLS | Under 0.05 |
| INP | Under 150 ms |
| TBT | Under 150 ms |
| JavaScript on landing route | Under 110 KB gzip |
| JavaScript on app routes, initial | Under 180 KB gzip |
| Total landing page weight | Under 500 KB excluding the demo assets loaded on interaction |

### 13.2 Rendering strategy

- Public pages (`/`, `/accuracy`, `/safety`, `/terms`, `/privacy`) are statically generated with revalidation. They contain no client state.
- App pages render shells on the server and hydrate only interactive islands.
- Heavy libraries (OpenCV.js, zxing-wasm, image viewer with zoom) are loaded through dynamic import only when the feature opens, in web workers where possible.

### 13.3 Reducing JavaScript and unused code (requirements 41, 42, 43)

- No UI kit with a large runtime. Radix primitives are imported individually.
- Avoid client-side date, utility, and animation libraries. Use `Intl` and small helpers.
- `@next/bundle-analyzer` report is committed per release. A budget check fails the build when a route exceeds its limit.
- Remove dead code with `knip` and `ts-prune` in CI. Remove unused CSS through Tailwind's content scanning.
- Third-party scripts: only Turnstile, loaded on the routes that need it, with `defer`, and not on the landing page until the user starts the demo.
- Audit each script with the Lighthouse "unused JavaScript" report and the Chrome coverage tool, and record the result.

### 13.4 Images

- Marketing and documentation images: AVIF with WebP fallback, generated at build time, `srcset` and `sizes`, explicit `width` and `height`, `decoding="async"`, lazy loaded below the fold, the LCP image preloaded with `fetchpriority="high"`.
- Screenshots are real product screenshots, exported at 1x and 2x, then compressed (target under 60 KB each).
- User uploads: resized client-side so the long edge is at most 3000 px, JPEG quality 0.9 with 4:4:4 chroma where supported (or lossless WebP), strip EXIF after orientation. Handwriting needs fine strokes, so upload compression is deliberately milder than marketing image compression. The compression setting is part of the bake-off, and a more aggressive setting is accepted only if accuracy does not drop on the dataset.
- Thumbnails for lists are generated server-side in WebP at 240 px.

### 13.5 Fonts (requirement 45)

- Self-hosted woff2, Latin subset by default, extended subsets loaded by `unicode-range`.
- Variable fonts where available. Maximum three families and four files on first paint.
- `font-display: swap`, preload only the body regular and heading files, and fallback metrics via `size-adjust`, `ascent-override`, and `descent-override` so the swap does not move layout.

### 13.6 Layout stability (requirement 38)

- Every image, video, and embed has intrinsic dimensions or an aspect-ratio box.
- Skeleton loaders match the final element sizes exactly.
- No content is injected above existing content after load. Banners reserve their space.
- Fonts are swapped with metric-matched fallbacks.
- CLS is measured in Lighthouse CI and in a Playwright trace on every route.

### 13.7 Interaction delay (requirement 40)

- Long tasks are split with `scheduler.yield` or chunking. Heavy image work runs in workers.
- Event handlers are small. Large lists are virtualized.
- Use `useTransition` for non-urgent updates. No layout thrash from reading and writing layout in loops.
- INP is tested in Playwright with CPU throttling 4x.

### 13.8 Caching (requirement 35)

| Asset | Cache-Control |
|---|---|
| Hashed JS, CSS, fonts, images in `/_next/static` | `public, max-age=31536000, immutable` |
| Public HTML pages | `public, max-age=0, s-maxage=3600, stale-while-revalidate=86400` |
| API responses with personal data | `private, no-store` |
| Signed image URLs | `private, max-age=300` |
| `sitemap.xml`, `robots.txt` | `public, max-age=3600` |

Brotli for text assets, HTTP/3 where available. A service worker is optional and, if used, caches only the static shell, never personal data.

### 13.9 Slow-connection testing (requirement 33)

- Playwright suite runs the core flows under Chrome DevTools throttling profiles: Slow 4G, Fast 3G, and offline-then-online.
- Test cases: upload resumes or fails cleanly on a dropped connection, the review screen loads without blocking on images, progress is accurate, retry works, and no duplicate records are created.
- Manual check on a real mid-range Android device on a throttled network before each release.

### 13.10 Lighthouse process (requirements 36, 37, 44)

1. Run Lighthouse (mobile and desktop, 5 runs, median) on every public route and the app shell routes. Save JSON in `/docs/perf/baseline/`.
2. Write the prioritized fix list from the report. One fix per commit.
3. After each fix, re-run and save to `/docs/perf/after-<fix-id>/`.
4. Maintain `/docs/perf/REPORT.md` with a before and after table: metric, before, after, change, fix reference, commit. Include screenshots of the Lighthouse summaries and filmstrips.
5. Lighthouse CI blocks merges that regress any budget.

## 14. Technical SEO (requirements 47 to 52)

Applies to indexable public pages. App routes are `noindex, nofollow`.

| Item | Specification |
|---|---|
| `<title>` | Unique per page, 50 to 60 characters, primary phrase first, brand last |
| Meta description | Unique, 120 to 155 characters, plain language |
| `<h1>` | Exactly one per page, matches the page intent, followed by an ordered h2 and h3 outline with no skipped levels |
| Canonical URL | `<link rel="canonical">` with the absolute https URL. Redirect trailing-slash and www variants to the canonical form |
| `sitemap.xml` | Generated at build, public routes only, `lastmod` from content changes, referenced in `robots.txt` |
| `robots.txt` | Allow public pages, disallow `/app`, `/api`, and signed asset paths, include the sitemap line |
| Schema markup | `WebApplication` (applicationCategory HealthApplication, operatingSystem Any, offers omitted since the product is free or not priced), `Organization`, `BreadcrumbList` on inner pages, `FAQPage` only where the FAQ is visible on the page. No `MedicalDevice` or medical claims. Validate with the Rich Results test |
| Open Graph and Twitter tags | Real image, correct dimensions, unique per page |
| Language and hreflang | `lang` on `html`, hreflang only when localized pages exist |
| Internal links | Descriptive anchor text, footer links to terms, privacy, safety, accuracy |
| Core Web Vitals | Field and lab data tracked, see budgets |

## 15. Observability

- Metrics: per-engine latency, success, cost, circuit breaker state, job duration, queue depth, rate-limit hits, flag frequencies by type.
- Safety telemetry: share of items by review status, rate of user edits that move away from every candidate, LASA flags. Counts only, no content.
- Alerts: provider error rate, queue backlog, cost ceiling approached, storage cleanup failure.
- Traces carry job ids and no content.

## 16. Testing strategy

| Level | Tooling | Focus |
|---|---|---|
| Unit | pytest, Vitest | Preprocessing, fusion, scoring, rules, parsers |
| Property | Hypothesis | Matching invariants, status transitions, unit normalization |
| Contract | Schemathesis against OpenAPI | Error codes, validation, idempotency |
| Database | pgTAP | Constraints, triggers, deny-by-default access |
| Security | Custom test suite | Workspace isolation (workspace A cannot read B), signed URL expiry, rate limits |
| End to end | Playwright | Core flows, slow network, mobile viewports |
| Accessibility | axe-core in Playwright, manual screen reader pass | WCAG 2.2 AA |
| Performance | Lighthouse CI, bundle budgets | Section 13 |
| Design lint | Custom scripts | DESIGN.md section 15 |
| Evaluation | `/eval/harness` | Section 17 |
| Resilience | Fault injection | Provider timeout, malformed output, partial failure |

## 17. Evaluation harness

- Dataset manifest schema: image id, split (dev, test, safety), difficulty, language, reference transcription per field, reviewers, agreement.
- Splits: dev for prompt and threshold tuning, test for reporting, a locked safety set that is never used for tuning.
- Runner executes the full pipeline offline against the dataset and writes `eval_results`.
- Metrics: CER, WER, name exact match, strength exact match, dose and frequency accuracy, false exact-match rate, uncertainty recall and precision, abstention rate, calibration error, latency, cost.
- Reports are broken down by difficulty, engine combination, and language, with confidence intervals (bootstrap).
- Every pipeline change must attach a harness report. A regression on a safety gate blocks release.
- The accuracy page on the public site is generated from the latest approved report.

## 18. Environments and delivery

- Environments: local, preview (per pull request, synthetic data only), staging, production. Separate Supabase projects, keys, buckets, and provider keys for each.
- CI: lint, typecheck, unit, contract, pgTAP, security tests, Playwright, Lighthouse CI, bundle budgets, design lint, gitleaks, dependency audit.
- CD: migrations applied before the API deploy. Backward compatible migrations only (expand, migrate, contract).
- Backups: Supabase point-in-time recovery enabled. Restore drill each quarter.
- Feature flags for engine combinations and thresholds, stored in config, changed with a logged review.

## 19. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Confident wrong medicine reading | Patient harm | Multi-engine fusion, abstention, no auto confirm, LASA rules, pharmacist handoff |
| Catalogue gap forces a wrong "closest" match | Wrong suggestion | Floor on candidate score, raw reading preserved, manual entry path |
| Provider changes model behavior | Silent regression | Pinned versions, scheduled re-benchmark, alerts on flag rate shifts |
| Provider privacy terms insufficient | Legal exposure | Contractual review before use, exclusion of non-compliant providers |
| Abuse and cost blowout without accounts | Financial loss | Turnstile, rate limits, cost ceilings, cheap rejection before paid calls |
| Lost access after clearing cookies | User frustration | Recovery code, clear messaging, export |
| Prompt injection from image text | Wrong output | No tools, schema validation, plain text rendering |
| Handwriting in unsupported languages | Poor accuracy | Language gating until validated, clear message |
| Evaluation set too small or unrepresentative | False confidence | Minimum sizes, difficulty stratification, report confidence intervals |
