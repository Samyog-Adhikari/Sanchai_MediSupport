# Agent Build Plan

Product: Rx Reader
Version: 1.0
Date: 2026-10-19
Read with: PRD.md, TRD.md, ARCHITECTURE.md, DESIGN.md

---

## How to use this file

Each phase has an exit gate. A phase is complete only when every task in it is checked and the exit gate passes. Phases are sequential: do not begin Phase N+1 until Phase N is fully checked off, unless a task explicitly says it can run in parallel.

Mark a task done by changing `[ ]` to `[x]`.

---

## Phase 0: Project bootstrap, repository, and environment

**Goal:** A working local dev environment, empty app shells, database running, CI green on an empty project.

### 0.1 Repository and tooling

- [x] Create the monorepo root with `package.json` (pnpm workspaces) and `pyproject.toml` (uv)
- [x] Set up the directory structure per TRD section 3:
  - [x] `/apps/web` (Next.js app)
  - [x] `/apps/api` (FastAPI app, workers, pipeline)
  - [x] `/packages/contracts` (OpenAPI spec and generated TypeScript client)
  - [x] `/packages/design-tokens` (colors, type, spacing)
  - [x] `/supabase/migrations`
  - [x] `/supabase/seed`
  - [x] `/supabase/tests`
  - [x] `/eval/datasets`
  - [x] `/eval/harness`
  - [x] `/docs/adr`
  - [x] `/docs/perf`
  - [x] `/scripts`
- [x] Initialize Git, create `.gitignore` for Node, Python, `.env.local`, IDE files
- [x] Create `.env.example` with all required keys (no values)
- [x] Create `.env.local` (git-ignored) with local development values

### 0.2 Frontend shell

- [x] Initialize Next.js (current stable, App Router) in `/apps/web` with TypeScript strict
- [x] Install and configure Tailwind CSS v4 with custom token theme (no default shadcn theme)
- [x] Install Radix UI primitives (individual imports only)
- [x] Install Motion (`motion/react`) & Motion AI Kit skills
- [x] Install beUI animated components (attachment-upload, animated-badge, bouncy-accordion, text-scramble)
- [x] Set up self-hosted fonts and modern typography
- [x] Create minimal `layout.tsx` with metadata and responsive viewport
- [x] Create Sanchai Studio workbench layout with interactive bounding box canvas, extracted medicines list, and home cabinet matcher
- [x] Position mandatory medical disclaimer banner prominently below the report/results
- [x] Verify the dev server starts and renders without errors (verified HTTP 200 on port 3000)

### 0.3 Backend shell

- [ ] Initialize Python 3.12 project in `/apps/api` with uv
- [ ] Install FastAPI, Pydantic v2, uvicorn, ARQ, Redis client
- [ ] Install image processing: OpenCV, Pillow, pillow-heif, pypdfium2, scikit-image
- [ ] Configure ruff, mypy (strict mode), pytest
- [ ] Create a minimal FastAPI app with a `/health` endpoint
- [ ] Create the pipeline module structure per ARCHITECTURE section 9:
  - [ ] `apps/api/src/pipeline/__init__.py`
  - [ ] `apps/api/src/pipeline/intake.py`
  - [ ] `apps/api/src/pipeline/normalize.py`
  - [ ] `apps/api/src/pipeline/layout.py`
  - [ ] `apps/api/src/pipeline/engines/base.py` (Engine protocol)
  - [ ] `apps/api/src/pipeline/engines/gdocai.py`
  - [ ] `apps/api/src/pipeline/engines/azure_read.py`
  - [ ] `apps/api/src/pipeline/engines/vlm_primary.py`
  - [ ] `apps/api/src/pipeline/engines/vlm_secondary.py`
  - [ ] `apps/api/src/pipeline/engines/specialist.py`
  - [ ] `apps/api/src/pipeline/extract.py`
  - [ ] `apps/api/src/pipeline/fuse.py`
  - [ ] `apps/api/src/pipeline/catalogue.py`
  - [ ] `apps/api/src/pipeline/rules.py`
  - [ ] `apps/api/src/pipeline/second_look.py`
  - [ ] `apps/api/src/pipeline/persist.py`
  - [ ] `apps/api/src/pipeline/calibrate.py`
- [ ] Create the prompts directory: `apps/api/prompts/`
- [ ] Verify the API starts and `/health` returns 200

### 0.4 Database and storage

- [ ] Install Supabase CLI
- [ ] Initialize Supabase project locally (`supabase init`)
- [ ] Create the initial migration with all extensions: `pg_trgm`, `fuzzystrmatch`, `unaccent`, `pgcrypto`
- [ ] Create the enum types: `review_status`, `prescription_status`, `match_status`, `verification_status`
- [ ] Create core tables (TRD section 5.1):
  - [ ] `workspaces`
  - [ ] `prescriptions`
  - [ ] `prescription_pages`
  - [ ] `ocr_runs`
  - [ ] `prescription_items`
  - [ ] `item_edits`
  - [ ] `medicine_catalogue` with trigram GIN index on `search_text`
  - [ ] `inventory_items`
  - [ ] `medicine_matches`
- [ ] Create remaining tables (TRD section 5.2):
  - [ ] `medicine_aliases`
  - [ ] `lasa_pairs`
  - [ ] `abbreviation_dictionary`
  - [ ] `item_candidates`
  - [ ] `medicine_packages`
  - [ ] `inventory_events`
  - [ ] `audit_events`
  - [ ] `consent_records`
  - [ ] `jobs`
- [ ] Create database triggers:
  - [ ] `prescription_items.review_status = 'confirmed'` requires `confirmed_at` and at least one `item_edits` or audit row
  - [ ] `medicine_matches` rows insertable only for items with status `confirmed`
  - [ ] `raw_text` and `engine_readings` are immutable after insert
  - [ ] `inventory_items.quantity` never negative
- [ ] Enable Row Level Security on every table
- [ ] Create deny-all policies: no `anon` or `authenticated` role access
- [ ] Create private storage buckets: `prescriptions`, `packages`, `ocr-raw`, `exports`
- [ ] Write pgTAP tests asserting `anon` cannot read or write any table
- [ ] Run `supabase db reset` and verify migrations apply cleanly
- [ ] Create synthetic seed data in `/supabase/seed`

### 0.5 Redis

- [ ] Set up local Redis (Docker or native)
- [ ] Configure ARQ connection settings
- [ ] Verify ARQ worker connects to Redis and picks up a test job

### 0.6 CI pipeline (initial)

- [ ] Set up CI (GitHub Actions or equivalent) with:
  - [ ] pnpm install and typecheck for `/apps/web`
  - [ ] ruff and mypy for `/apps/api`
  - [ ] pytest (empty test passes)
  - [ ] Vitest (empty test passes)
  - [ ] pgTAP tests
  - [ ] gitleaks secret scanning
  - [ ] pnpm audit and pip-audit
- [ ] Verify CI runs green on the initial commit

### 0.7 Design tokens

- [ ] Create `/packages/design-tokens/index.ts` (or `.json`) with all tokens from DESIGN.md section 3:
  - [ ] Light theme: `paper`, `raised`, `sunken`, `line`, `line-strong`, `ink`, `ink-muted`, `brand`, `brand-ink`
  - [ ] Dark theme: all corresponding tokens
  - [ ] Status colors: `status-match`, `status-possible`, `status-none`, `status-unclear`
- [ ] Create spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96
- [ ] Create typography scale: 0.875, 1, 1.125, 1.375, 1.75, 2.25, 3 rem
- [ ] Create radius tokens: 0, 2px, 4px only
- [ ] Wire tokens into Tailwind CSS v4 theme configuration
- [ ] Verify tokens render correctly in a test page (light and dark)

### 0.8 Design lint scripts

- [ ] Create `/scripts/design-lint` with checks from DESIGN.md section 15:
  - [ ] Em dash (U+2014) in `.ts`, `.tsx`, `.css`, `.md`, `.mdx`, `.json`, `.sql`, `.py`
  - [ ] Emoji code points in source and content
  - [ ] Pure white (`#fff`, `#ffffff`, `rgb(255,255,255)`, `white`) in CSS
  - [ ] Gradients (`linear-gradient`, `radial-gradient`, `conic-gradient`)
  - [ ] Shadows (`box-shadow` except focus ring, `drop-shadow`)
  - [ ] Backdrop blur (`backdrop-filter`, `backdrop-blur`)
  - [ ] Radius allowlist (only `0`, `2px`, `4px`)
  - [ ] Hover motion (`transition` or `animation` inside `:hover`)
  - [ ] Banned fonts (`Inter`, `Geist`, `Space Grotesk`)
  - [ ] Banned icons (imports from `lucide-react`, `lucide`)
  - [ ] Color allowlist (raw hex outside token package)
  - [ ] Left stripe (`border-l-` with color, `border-left` wider than 1px with color)
  - [ ] Copy patterns ("it's not", "not just", etc.)
  - [ ] Icon count (max 14 entries)
  - [ ] Contrast ratio checks
- [ ] Add design lint to CI
- [ ] Add design lint to pre-commit hook

### 0.9 Architecture decision records

- [ ] Create ADR template in `/docs/adr/`
- [ ] Write ADR-001: Anonymous workspaces instead of accounts
- [ ] Write ADR-002: Backend-only database access with deny-all RLS

**Exit gate:** `pnpm dev` starts the web app, `uvicorn` starts the API, `supabase db reset` succeeds, CI is green, design lint passes, pgTAP tests pass.

---

## Phase 1: Design system and base components

**Goal:** All reusable UI components built, documented, accessible, and passing lint. No feature logic yet.

### 1.1 Base layout components

- [ ] Create `<AppShell>` component: header, main area, footer
- [ ] Create `<PublicLayout>` for public pages: single column prose, max-width 72ch text / 1120px wide
- [ ] Create `<WorkspaceLayout>` for app pages: two-column on 960px+ (55/45 split), stacked below
- [ ] Create `<Footer>` with links: Terms of Service, Privacy Policy, Safety, Accuracy, Contact
- [ ] Create `<Header>` with wordmark (text only), navigation links
- [ ] Implement responsive breakpoints (360px minimum)
- [ ] Create skip link for keyboard navigation

### 1.2 Core components

- [ ] **Button** component:
  - [ ] Primary: `brand` fill, `brand-ink` text, 2px radius, 44px min height, 16px text 500 weight
  - [ ] Secondary: transparent fill, 1px `line-strong` border, `ink` text
  - [ ] Destructive: secondary style with `status-unclear` text and border
  - [ ] Hover: instant background tone step (no transition)
  - [ ] Pressed: one further step
  - [ ] Disabled: `ink-muted` text, dashed border, `aria-disabled`
  - [ ] One primary button per view region rule documented
- [ ] **Input** component:
  - [ ] `raised` fill, 1px `line-strong` border, 2px radius, 44px height
  - [ ] Labels above, never placeholder-only
  - [ ] Error state: 1px `status-unclear` border, message below, `aria-describedby`
  - [ ] Numeric variant with `inputmode="decimal"` and mono font
- [ ] **Status tag** component:
  - [ ] Rectangle with 1px border in status color, tinted text, short label
  - [ ] Shape glyphs: square (match), triangle (verify), circle (none), diamond (unclear)
  - [ ] Works in grayscale and color blindness
- [ ] **Dialog** component (Radix UI Dialog):
  - [ ] 4px radius, 1px `line-strong` border, 40% `ink` scrim backdrop
  - [ ] Focus trapped, Escape closes
  - [ ] Used only for destructive actions and consent
- [ ] **Accordion** component (Radix UI Accordion):
  - [ ] Instant expand/collapse (no easing)
  - [ ] Keyboard accessible
- [ ] **Table** component:
  - [ ] `sunken` headers, 0 radius, 1px borders
  - [ ] Responsive: becomes stacked list with same labels on narrow screens
  - [ ] Tabular figures for numbers
- [ ] **Inline confirmation** component (no toasts that disappear)
- [ ] **Empty state** component: one sentence + one primary action, no illustrations

### 1.3 Skeleton loaders

- [ ] Create skeleton loader system matching final dimensions exactly
  - [ ] Image area skeleton with recorded aspect ratio
  - [ ] Field row skeleton at fixed height
  - [ ] Table skeleton: header rendered, rows as 44px blocks
- [ ] Implement slow opacity change (1.6s) between two `sunken` tones
- [ ] Respect `prefers-reduced-motion: no-preference`
- [ ] After 3 seconds, replace skeleton with progress line and real stage name

### 1.4 Form components

- [ ] Integrate React Hook Form + Zod for form validation
- [ ] Create shared Zod schemas (to be reused with API client)
- [ ] Error announcements with `aria-live="polite"`

### 1.5 Icon system

- [ ] Set up Phosphor Icons import pattern (individual imports)
- [ ] Create icon manifest (max 14 entries): camera, upload, rotate, crop, search, close, delete, edit, expand, collapse, download, barcode, warning, info
- [ ] All icons 20px, 1.5px stroke, `currentColor`
- [ ] All icons paired with text labels (except close button with accessible name)
- [ ] Create any needed custom SVGs
- [ ] ESLint rule blocking `lucide-react` imports

### 1.6 Theme system

- [ ] Implement dark/light theme toggle following `prefers-color-scheme` default
- [ ] Manual toggle with persistence in localStorage
- [ ] Verify all token pairs meet contrast requirements:
  - [ ] Body text: 7:1 where possible, 4.5:1 minimum
  - [ ] UI boundaries: 3:1

### 1.7 Focus and accessibility foundation

- [ ] Focus ring: 2px `brand` outline, 2px offset, appears instantly
- [ ] All touch targets 44x44px minimum
- [ ] Logical tab order on all components
- [ ] Screen reader labels on all interactive elements
- [ ] `role="status"` for job progress regions

### 1.8 Component documentation and tests

- [ ] Vitest tests for all components
- [ ] Axe-core accessibility tests for all components
- [ ] Light and dark mode visual checks
- [ ] Mobile (360px) and desktop (1280px) layout checks

**Exit gate:** Every component renders correctly in light and dark themes at 360px and 1280px. Axe-core reports zero violations. Design lint passes. No banned patterns in the codebase.

---

## Phase 2: Anonymous workspace and consent

**Goal:** A user can accept terms, get a workspace cookie, and the backend authorizes all requests by workspace.

### 2.1 Consent screen UI

- [ ] Create consent screen page/modal
- [ ] Display links to Terms of Service and Privacy Policy
- [ ] State where images are processed and how long they are kept
- [ ] State that clearing browser data without recovery code loses access
- [ ] Require explicit acceptance before proceeding
- [ ] Integrate Cloudflare Turnstile widget (loaded only when needed)

### 2.2 Workspace API endpoints

- [ ] `POST /api/v1/workspaces` endpoint:
  - [ ] Validate Turnstile token
  - [ ] Generate 256-bit random secret
  - [ ] Store SHA-256 hash with per-row salt
  - [ ] Return secret as `httpOnly`, `Secure`, `SameSite=Strict`, `__Host-` prefixed cookie
  - [ ] 90-day sliding expiry
  - [ ] Record consent version and timestamp
- [ ] `GET /api/v1/workspaces/me` endpoint: return workspace summary
- [ ] `DELETE /api/v1/workspaces/me` endpoint:
  - [ ] Delete all database rows (cascade)
  - [ ] Delete all storage objects
  - [ ] Clear the cookie
- [ ] Create FastAPI dependency for workspace resolution:
  - [ ] Read cookie, constant-time comparison
  - [ ] Resolve to `workspace_id`
  - [ ] Reject with 401 if invalid

### 2.3 Workspace authorization layer

- [ ] All repository/service functions require `workspace_id` as argument (type safety)
- [ ] All queries filter by `workspace_id`
- [ ] Write security tests: workspace A cannot read workspace B data
- [ ] Test signed URL generation checks workspace ownership

### 2.4 Workspace data export

- [ ] `POST /api/v1/workspaces/me/export` endpoint:
  - [ ] Create export job
  - [ ] Generate ZIP (JSON + original images)
  - [ ] Store in `exports` bucket with signed URL (10 min)
  - [ ] 24-hour retention
- [ ] Export download flow in the UI

### 2.5 Rate limiting

- [ ] Implement Redis sliding-window rate limiter
- [ ] Per-IP limits on workspace creation
- [ ] Per-workspace limits on upload, process, scan endpoints
- [ ] HTTP 429 response with retry-after time
- [ ] Daily cost ceiling per workspace and global
- [ ] Visible message when rate limit or cost ceiling reached

### 2.6 Workspace expiry

- [ ] Scheduled job: delete workspaces with no activity for 90 days
- [ ] `last_seen_at` updated on each authenticated request (debounced)
- [ ] Notice in privacy policy about 90-day expiry

**Exit gate:** A browser can accept consent, receive a cookie, call `/workspaces/me`, export data, and delete the workspace. Workspace isolation tests pass. Rate limiting works. CI green.

---

## Phase 3: Recovery code

**Goal:** A user can generate a recovery code and use it to restore workspace access on another device.

### 3.1 Recovery code generation

- [ ] `POST /api/v1/workspaces/me/recovery-code` endpoint:
  - [ ] Generate 12-word code from a fixed wordlist
  - [ ] Show code once to user
  - [ ] Store Argon2id hash only
  - [ ] UI: clear warning that the code is shown once and cannot be retrieved

### 3.2 Recovery code redemption

- [ ] `POST /api/v1/workspaces/recover` endpoint:
  - [ ] Accept recovery code
  - [ ] Verify against Argon2id hash
  - [ ] Issue new session cookie
  - [ ] Rate limit attempts (Redis)
  - [ ] Log all attempts in `audit_events`

### 3.3 UI for recovery

- [ ] Recovery code display with copy button
- [ ] Recovery code entry form on the login/consent page
- [ ] Error handling for invalid codes, rate-limited attempts

**Exit gate:** Recovery code generation, display, and redemption work end-to-end. Rate limiting on recovery attempts. Audit log entries created. Tests pass.

---

## Phase 4: Prescription capture and upload

**Goal:** A user can photograph or upload a prescription image, crop/rotate it, and upload it to storage.

### 4.1 Camera capture

- [ ] Implement browser camera capture (using `getUserMedia`)
- [ ] Framing guide as a thin outline (no dots, no sparkles)
- [ ] Live quality hints in words: "Too dark", "Hold steady", "Too blurry"
- [ ] Permissions-Policy allowing camera only for the app origin

### 4.2 File upload

- [ ] Accept JPEG, PNG, HEIC, PDF
- [ ] Reject other MIME types (content sniffing, not extension)
- [ ] Configurable size limit
- [ ] Reject blank, corrupt, or unreadable files before processing

### 4.3 Client-side image processing

- [ ] Preview the captured/uploaded image
- [ ] Crop tool with labeled button
- [ ] Rotate tool with labeled button
- [ ] Straighten/deskew tool
- [ ] Canvas and `createImageBitmap` for processing
- [ ] OpenCV.js loaded lazily in a web worker for edge detection only

### 4.4 Client-side quality checks

- [ ] Blur detection (Laplacian variance)
- [ ] Glare detection
- [ ] Darkness detection
- [ ] Low resolution detection
- [ ] Specific messages for each issue
- [ ] Retake option

### 4.5 Client-side image optimization

- [ ] Resize: long edge max 3000px
- [ ] JPEG quality 0.9 with 4:4:4 chroma (or lossless WebP)
- [ ] Strip EXIF after reading orientation
- [ ] Preserve OCR quality (compression conservative for handwriting)

### 4.6 Upload flow

- [ ] `POST /api/v1/prescriptions` with `Idempotency-Key`:
  - [ ] Insert prescription record (status `created`)
  - [ ] Return signed upload URL
- [ ] Upload normalized image to Supabase Storage (private bucket)
- [ ] Real determinate progress bar with bytes and percentage
- [ ] Handle upload failures, resume, and retry
- [ ] No duplicate records on retry (idempotency key + SHA-256 hash)

### 4.7 Prescription management

- [ ] `GET /api/v1/prescriptions/{id}` endpoint: read status
- [ ] `DELETE /api/v1/prescriptions/{id}` endpoint: delete with files
- [ ] UI to view and delete uploaded prescriptions

### 4.8 Multi-page support (P1, stub for now)

- [ ] Data model supports pages (already in schema)
- [ ] UI acknowledges multi-page but limits to single page for MVP
- [ ] Configurable page limit in config

**Exit gate:** A user can capture or upload a prescription image, crop/rotate it, see quality feedback, upload to storage with progress, and delete it. Idempotency prevents duplicates. Tests pass.

---

## Phase 5: Recognition pipeline (engine bake-off and core pipeline)

**Goal:** The OCR/recognition pipeline runs end-to-end, engines are evaluated, and the best combination is selected.

### 5.1 Engine protocol and adapters

- [ ] Implement `Engine` protocol in `base.py`
- [ ] Implement `EngineResult` dataclass: `lines`, `raw`, `latency_ms`, `cost_micros`
- [ ] Engine registration through configuration (add/remove needs no code change in fuse/rules)
- [ ] Implement engine adapters:
  - [ ] `gdocai.py`: Google Document AI OCR (handwriting capable)
  - [ ] `azure_read.py`: Azure AI Document Intelligence Read
  - [ ] `vlm_primary.py`: Best frontier VLM (placeholder, selected after bake-off)
  - [ ] `vlm_secondary.py`: Secondary VLM from different vendor
  - [ ] `specialist.py`: Optional handwriting-focused engine (stub)
- [ ] Circuit breaker per provider
- [ ] Timeout and retry with jitter per engine

### 5.2 Stage 0: Intake and quality gate (backend)

- [ ] MIME validation by content sniffing
- [ ] EXIF stripping after reading orientation
- [ ] HEIC and PDF conversion to images (300 DPI equivalent)
- [ ] Quality metrics: Laplacian variance, luminance, text-region estimate, resolution
- [ ] Configurable rejection thresholds
- [ ] SHA-256 hashing for idempotency and duplicate detection

### 5.3 Stage 1: Normalization and variant generation

- [ ] Page detection and perspective correction (contour-based + VLM fallback)
- [ ] Orientation fix, deskew, shadow removal
- [ ] Local contrast enhancement (CLAHE), mild denoise
- [ ] Generate variants: color corrected, grayscale high-contrast, adaptive-threshold binarized
- [ ] Scale to optimal text height range (from bake-off)
- [ ] Binarized variants never the only input

### 5.4 Stage 2: Layout and line segmentation

- [ ] Use E1/E2 geometry for text line detection
- [ ] Distinguish printed vs handwritten regions
- [ ] Segment medication list region
- [ ] Group lines into medicine entries (by position, numbering, indentation)
- [ ] Generate normalized bounding boxes per entry

### 5.5 Stage 3: Parallel multi-engine transcription

- [ ] Run E1, E2, E3, E4 concurrently
- [ ] VLM prompts enforce:
  - [ ] Verbatim transcription only
  - [ ] Preserve line order
  - [ ] Mark unclear chars with `[?]`
  - [ ] Never complete from guess
  - [ ] Never expand abbreviations in transcription
- [ ] Store raw output per engine in `ocr_runs` and `engine_readings`
- [ ] Handle partial failures (continue with remaining engines)
- [ ] Record reduced coverage when engines fail

### 5.6 Stage 4: Structured extraction

- [ ] Schema-constrained VLM call (JSON schema, temperature 0)
- [ ] Input: image + line boxes + engine transcriptions
- [ ] Output per entry: name, strength, unit, form, route, dose, frequency, duration, quantity
- [ ] Up to 3 alternative readings of name with rationale
- [ ] Pydantic validation of result
- [ ] Retry once on invalid/truncated JSON, then mark `unreadable`
- [ ] Two prompts (line-by-line + whole-page), compare for self-consistency

### 5.7 Stage 5: Fusion and agreement scoring

- [ ] Align engine outputs per entry (box overlap + edit distance)
- [ ] Medicine names: character-level voting (ROVER-style), weighted by per-field accuracy
- [ ] Numbers/units: exact-match voting, any disagreement triggers `needs_review`
- [ ] Decimal and unit disagreements treated as critical
- [ ] Agreement score per field combining:
  - [ ] Cross-engine agreement
  - [ ] Run-to-run stability
  - [ ] Catalogue support (Stage 6)
  - [ ] Image quality in region
- [ ] Calibration note: until calibrated, show status only, never percentage

### 5.8 Stage 6: Catalogue-constrained resolution

- [ ] Candidate generation (union of):
  - [ ] Trigram similarity (`pg_trgm`) on brand, generic, aliases
  - [ ] Phonetic keys (Double Metaphone + Soundex)
  - [ ] Handwriting-aware edit distance with confusion cost matrix
  - [ ] Engine alternative readings from Stage 4
- [ ] Candidate scoring: weighted combination + strength/form prior
- [ ] Plausibility checks:
  - [ ] Written strength must exist for candidate product
  - [ ] Written form and route must exist for candidate
  - [ ] Frequency in abbreviation dictionary or parseable
- [ ] LASA check against `lasa_pairs`:
  - [ ] If top candidate has partner within score margin, set `LASA` flag
  - [ ] Force `needs_review` with both shown side by side
- [ ] Output: ranked candidates with `score_parts`
- [ ] Floor: no candidate below floor, keep raw reading, mark `needs_review`/`unreadable`
- [ ] "Medicine not in catalogue" path: raw text kept, manual entry offered

### 5.9 Stage 7: Targeted second look

- [ ] Crop entry region at higher resolution with padding
- [ ] Re-run E3 and E4 on crop:
  - [ ] Prompt asks which letters are visible (not which drug is likely)
- [ ] Re-run different preprocessing variant on crop
- [ ] Cap cascade at 2 extra calls per entry
- [ ] If still disagreement, stays `needs_review` with candidates and pharmacist handoff

### 5.10 Stage 8: Safety rules and status assignment

- [ ] Implement all rules from TRD section 7, Stage 8:
  - [ ] Any engine marked name unreadable: name `needs_review`
  - [ ] Engines disagree on name + margin below threshold: `needs_review` with candidates
  - [ ] Digit/decimal/unit disagreement: strength `needs_review`
  - [ ] Strength not available for candidate: `needs_review`, flag `STRENGTH_IMPLAUSIBLE`
  - [ ] Ambiguous abbreviation: `needs_review`, flag `ABBREV_AMBIGUOUS`
  - [ ] LASA pair: `needs_review`, flag `LASA`
  - [ ] Missing quantity/duration: stays empty, never filled in
  - [ ] Any field below calibrated floor: `needs_review`
- [ ] No rule can set `confirmed` (backend enforced)

### 5.11 Stage 9: Persist and present

- [ ] Write items, candidates, flags, engine readings in one transaction
- [ ] Emit job completion over SSE
- [ ] Review screen loads items with signed image URLs

### 5.12 Job management

- [ ] `POST /api/v1/prescriptions/{id}/process` endpoint:
  - [ ] Validate file, hash, quality gate
  - [ ] Enqueue `process_prescription` to ARQ
  - [ ] Return `job_id`
  - [ ] Retry without creating duplicate records
- [ ] `GET /api/v1/jobs/{id}` endpoint: status
- [ ] `GET /api/v1/jobs/{id}/events` endpoint: SSE progress stream
- [ ] Job states: queued, processing (with stage names), complete, failed
- [ ] Idempotent on `(workspace_id, idempotency_key)`
- [ ] Retry policy: exponential backoff with jitter, max 3 attempts for transient errors
- [ ] UI: SSE listener, stage name display, elapsed timer, cancel button

### 5.13 Prompt management

- [ ] Store prompts as versioned files in `/apps/api/prompts/`
- [ ] Record `prompt_version` on each `ocr_run`
- [ ] Rule: prompt change requires full evaluation run and comparison report before merge

### 5.14 Engine bake-off

- [ ] Set up evaluation harness (Phase 0 data):
  - [ ] Create at least a small initial dataset of synthetic/consented prescriptions
  - [ ] Run each engine combination
  - [ ] Record accuracy, latency, cost per engine and combination
- [ ] Select engine combination with lowest false exact-match rate and highest uncertainty recall
- [ ] Pin model versions
- [ ] Write ADR-008: Engine selection results from the bake-off
- [ ] Set upload compression settings based on bake-off results

**Exit gate:** The full pipeline runs end-to-end on a test image. Each engine adapter works independently. Fusion produces ranked candidates. Safety rules assign correct statuses. Job progress streams over SSE. Bake-off results documented.

---

## Phase 6: Review and correction UI

**Goal:** The user can review extracted prescriptions, see flagged items, accept/correct/reject, and confirm.

### 6.1 Review workspace layout

- [ ] Two-pane layout: prescription image (left 55%) + editable fields (right 45%)
- [ ] On mobile: stacked with sticky image toggle
- [ ] Count at top: "3 of 5 items need your review"
- [ ] Fields needing review listed first

### 6.2 Prescription viewer

- [ ] Pan, pinch, wheel zoom
- [ ] Keyboard accessible
- [ ] 0 radius, no tint on image
- [ ] Highlight rectangle: 2px `brand` outline + small label chip
- [ ] Rotate and crop controls as labeled buttons
- [ ] Text alternative: extracted text list with same highlight controls

### 6.3 Field row component

- [ ] Display per field:
  - [ ] Label and status tag
  - [ ] Editable value
  - [ ] Raw reading visible underneath (never overwritten)
  - [ ] Candidates as radio options with differences stated in words
  - [ ] "Show on image" button: scrolls and highlights the region
  - [ ] "Confirm" button
  - [ ] "Mark unreadable" button
- [ ] Each field carries status: `unverified`, `needs_review`, `confirmed`, `unreadable`

### 6.4 Prescription item API

- [ ] `GET /api/v1/prescriptions/{id}/items` endpoint:
  - [ ] Return items, candidates, flags, signed image URLs, bounding boxes
- [ ] `PATCH /api/v1/prescription-items/{id}` endpoint:
  - [ ] Accept candidate selection
  - [ ] Accept user-typed correction
  - [ ] Accept confirm action (sets `confirmed`)
  - [ ] Accept mark-unreadable action
  - [ ] Backend enforces: only user can set `confirmed`
  - [ ] Record all edits in `item_edits` with source
  - [ ] Record confirmation in `audit_events`

### 6.5 Edit validation (P1, implement now for safety)

- [ ] Edits to medicine name, strength, or frequency that move away from every engine reading AND every catalogue candidate:
  - [ ] Trigger a warning
  - [ ] Stay `needs_review` until user confirms again

### 6.6 Abbreviation expansion

- [ ] Expand common abbreviations (BD, TDS, OD, SOS, etc.) into plain language
- [ ] Show original beside expansion
- [ ] Flag ambiguous abbreviations

### 6.7 Pharmacist handoff panel

- [ ] "Check with your pharmacist or prescriber" panel
- [ ] Button to download highlighted crop as an image
- [ ] Appears for ambiguous names, conflicting strengths, unclear dosing

### 6.8 Confirmation flow

- [ ] Persistent footer bar on mobile with "Confirm all reviewed"
- [ ] Disabled until every flagged item is handled
- [ ] Confirmation history per item (who, what, when, source)

### 6.9 Rescan and re-process

- [ ] "Rescan" action triggers re-processing
- [ ] No duplicate records created
- [ ] Previous results preserved for comparison

### 6.10 Standing safety line

- [ ] Display near results: "This tool helps you read and organize. Check with your pharmacist or prescriber before using any medicine."

**Exit gate:** User can view prescription image with highlights, review each field, accept candidates, type corrections, confirm, mark unreadable, see abbreviation expansions, download crops for pharmacist, and rescan. All statuses enforced by backend. Tests pass.

---

## Phase 7: Medicine catalogue and LASA data

**Goal:** A searchable medicine catalogue with aliases, LASA pairs, and abbreviation dictionary.

### 7.1 Catalogue data loading

- [ ] Identify and document a legally permitted catalogue source for the launch country
- [ ] Write ADR-009: Catalogue source for the launch country
- [ ] Create import script to load catalogue data:
  - [ ] Generic name, brand, active ingredients, strength, form, release type, route, manufacturer, ATC code, country, source, source_id
- [ ] Populate `medicine_catalogue` table
- [ ] Create aliases in `medicine_aliases`: brand, generic, spelling variants, abbreviations

### 7.2 Catalogue search API

- [ ] `GET /api/v1/medicines/search` endpoint:
  - [ ] Trigram similarity search
  - [ ] Phonetic matching (Double Metaphone, Soundex)
  - [ ] Return ranked results
- [ ] Used for manual entry when automatic identification fails

### 7.3 LASA pairs

- [ ] Populate `lasa_pairs` table with known look-alike sound-alike pairs
- [ ] Source documented per pair
- [ ] Severity levels
- [ ] Applied during review and matching (already wired in Phase 5)

### 7.4 Abbreviation dictionary

- [ ] Populate `abbreviation_dictionary` table:
  - [ ] Common prescription abbreviations: BD, TDS, OD, SOS, QD, QID, PRN, etc.
  - [ ] Mark ambiguous ones (e.g., "U" for units, "QD" vs "QID")
  - [ ] Context and locale fields
- [ ] Used by the pipeline for expansion and flagging

### 7.5 Catalogue gap handling

- [ ] Unknown medicines can be entered manually
- [ ] Manually entered medicines marked `unverified`
- [ ] Clear indication in UI that the medicine is not in the catalogue

**Exit gate:** Catalogue loaded with real or representative data. Trigram search returns accurate results. LASA pairs force review. Abbreviation dictionary covers common terms. Manual entry path works for unknown medicines. Tests pass.

---

## Phase 8: Medicine package scanner and inventory

**Goal:** A user can scan medicine packages, add them to inventory, and manage inventory items.

### 8.1 Package scanning

- [ ] `POST /api/v1/medicines/scan` endpoint
- [ ] Camera frame capture for package photo
- [ ] Barcode scanning:
  - [ ] Native `BarcodeDetector` API where available
  - [ ] `zxing-wasm` lazy-loaded fallback
  - [ ] Barcode decode and catalogue lookup (`medicine_packages`)
- [ ] Printed text recognition (separate from handwriting pipeline):
  - [ ] Name, strength, form recognition
  - [ ] Expiry date parsing: MM/YYYY, EXP, EXP DATE, localized variants
- [ ] Flow:
  - [ ] Barcode found in catalogue: prefill verified product, user confirms quantity and expiry
  - [ ] Text recognized with agreement: show catalogue candidates, user confirms
  - [ ] Recognition fails: ask for another photo or manual entry
  - [ ] If identity cannot be verified: no confirmed catalogue match created

### 8.2 Inventory CRUD

- [ ] `GET /api/v1/inventory` endpoint: list with search, filters
- [ ] `POST /api/v1/inventory` endpoint: add item
- [ ] `PATCH /api/v1/inventory/{id}` endpoint: update
- [ ] `DELETE /api/v1/inventory/{id}` endpoint: remove
- [ ] `GET /api/v1/inventory/{id}/events` endpoint: event history

### 8.3 Inventory UI

- [ ] Table view with search (by name or ingredient)
- [ ] Filters: strength, form, expiry state (as labeled selects)
- [ ] Expiry indicators:
  - [ ] Expired
  - [ ] Near-expiry (60 days default, configurable)
  - [ ] Unknown expiry
- [ ] Status tags for each state
- [ ] "Add medicine" button
- [ ] Add flow: photograph box, confirm detected fields, set quantity and expiry
- [ ] Manual entry form: name, strength, form
- [ ] Multiple packages of the same medicine
- [ ] Archive and delete actions
- [ ] Event history per item

### 8.4 Inventory data integrity

- [ ] `quantity` >= 0 enforced (database constraint)
- [ ] `inventory_events` append-only
- [ ] Manual corrections tracked
- [ ] Archived items excluded from "available" for matching
- [ ] Expired items excluded from matching

### 8.5 Duplicate package detection (P1, stub)

- [ ] Detect potential duplicate entries
- [ ] Alert user before creating duplicate

**Exit gate:** User can scan packages (barcode and text), add to inventory, edit, archive, delete, see expiry warnings, search and filter. Event history tracks changes. Data integrity constraints hold. Tests pass.

---

## Phase 9: Prescription-to-inventory matching

**Goal:** Confirmed prescription items are matched against inventory with deterministic rules and plain-language explanations.

### 9.1 Matching engine implementation

- [ ] Implement matching logic per TRD section 8:
  - [ ] Refuse if item is not confirmed (HTTP 409)
  - [ ] Result `unclear` if unresolved critical flag
  - [ ] Resolve prescribed product (catalogue ID or ingredient+strength+form+release)
  - [ ] For each inventory item, check:
    - [ ] Identity: same catalogue ID or same ingredient set
    - [ ] Strength: same value and unit (after normalization)
    - [ ] Form: same form
    - [ ] Release type: same release type
    - [ ] Route: same route when both known
  - [ ] Exact match: all equal and inventory verified
  - [ ] Possible match: identity equal but any other differs/unknown
  - [ ] Not found: no suitable record
  - [ ] Choose best result per prescription item
  - [ ] Attach reason codes and plain-language explanation
- [ ] Store `rules_version` on every result
- [ ] Unit normalization (mg/g, mcg/mg, etc.)

### 9.2 Matching API

- [ ] `POST /api/v1/prescriptions/{id}/match` endpoint: run matching
- [ ] `GET /api/v1/prescriptions/{id}/matches` endpoint: retrieve stored results

### 9.3 Match results UI

- [ ] Match results table per DESIGN section 9.6:
  - [ ] Columns: Medicine on prescription, Result, Why, At home
  - [ ] "Why" column mandatory with plain language
  - [ ] Status tags with shapes for each outcome
- [ ] Expandable row: side-by-side comparison of each field (prescribed vs at home, same/different in words)
- [ ] Reason codes displayed in plain language

### 9.4 Safety constraints on matching

- [ ] Strength mismatch can never yield `matched` (property test)
- [ ] Unconfirmed item can never be matched (property test)
- [ ] Expired item can never be `matched` (property test)
- [ ] Never says "use your existing medicine"
- [ ] Similar name + different strength/release never shown as exact match
- [ ] Output language rules:
  - [ ] Says what was compared and what differed
  - [ ] Never "you can take", "use this instead", "no need to buy"

### 9.5 Hypothesis property tests

- [ ] Implement Hypothesis tests for all matching invariants:
  - [ ] Strength mismatch never yields `matched`
  - [ ] Unconfirmed item never matched
  - [ ] Expired item never matched
  - [ ] Unit normalization preserves equality correctly

**Exit gate:** Matching engine produces correct results for all four outcomes. Property tests pass. Reason codes and explanations are clear. No unsafe language. UI displays results correctly. Tests pass.

---

## Phase 10: History and audit

**Goal:** Users can view past prescriptions, match results over time, and inventory changes.

### 10.1 Prescription history

- [ ] History page: recent prescriptions with status and match summary
- [ ] Open a past prescription to see:
  - [ ] Confirmed transcription
  - [ ] Match result recorded at that time
- [ ] Cursor-based pagination

### 10.2 Inventory change log

- [ ] Display `inventory_events` per item
- [ ] Event types: added, quantity changed, expiry updated, archived, deleted
- [ ] Timestamps and notes

### 10.3 Audit trail

- [ ] `audit_events` recording:
  - [ ] Workspace actions (create, export, delete)
  - [ ] Prescription actions (create, process, delete)
  - [ ] Item confirmations, edits, status changes
  - [ ] Inventory changes
  - [ ] Recovery code generation and redemption attempts
- [ ] Actor field: `user` or `system`
- [ ] No content logged (only event types and resource IDs)

### 10.4 Confirmation history per item

- [ ] Show who confirmed, what was changed, when, from which source
- [ ] Accessible from the review page

**Exit gate:** History page shows past prescriptions with status. Match results from point-in-time are preserved. Inventory event log works. Audit trail captures all significant actions. Tests pass.

---

## Phase 11: Public pages and legal content

**Goal:** Landing page, legal pages, safety and accuracy pages, all following design rules.

### 11.1 Landing page

- [ ] Implement per DESIGN section 10.1:
  - [ ] Header: wordmark (text), How it works, Safety, Accuracy, Open the app
  - [ ] H1: "Read your doctor's handwriting, and check what you already have"
  - [ ] Short paragraph (two sentences)
  - [ ] "Try it on a sample prescription" and "Use your own" buttons
  - [ ] Live demo panel:
    - [ ] Sample prescription image (real, consented or synthetic)
    - [ ] "Run the reader" button
    - [ ] Output: actual review screen with real flags and candidates
    - [ ] Cached results for sample, rate-limited live runs
  - [ ] "How it works" section: 4 numbered steps with real screenshots
  - [ ] "Four possible results" section: table with definitions
  - [ ] "What this tool does not do" section: plain paragraph list
  - [ ] "Your data" section: 3 paragraphs
  - [ ] "Questions" section: accordion with FAQ (visible text also in FAQ schema)
  - [ ] Footer
- [ ] No three-across feature rows, no bento, no testimonials, no pricing
- [ ] Vertical sequence, hairline rules between sections

### 11.2 Screenshot capture automation

- [ ] Create `scripts/capture-screens` automated script
- [ ] Capture screenshots from the running app
- [ ] Export at 1x and 2x, compressed (target under 60 KB each)
- [ ] AVIF with WebP fallback, `srcset` and `sizes`
- [ ] Screenshots always match current product (never drift)

### 11.3 Terms of Service page

- [ ] `/terms` route, indexable
- [ ] Single-column document with table of contents, last updated date, version number
- [ ] All 15 required clauses from PRD Appendix A
- [ ] Note: final text needs lawyer review before launch

### 11.4 Privacy Policy page

- [ ] `/privacy` route, indexable
- [ ] Single-column document with table of contents, last updated date, version number
- [ ] All 15 required clauses from PRD Appendix B
- [ ] Note: final text needs lawyer review before launch

### 11.5 Safety page

- [ ] `/safety` route
- [ ] Explains abstention, review statuses, what the app never does
- [ ] Medical safety wording from a content file

### 11.6 Accuracy page

- [ ] `/accuracy` route
- [ ] Publishes latest evaluation results including failure categories
- [ ] Generated from the latest approved evaluation report
- [ ] Numbers are real and measured, never promises

### 11.7 Content voice review

- [ ] All pages reviewed against DESIGN section 11 voice rules:
  - [ ] Plain, concrete, short sentences
  - [ ] No em dashes
  - [ ] No "it's not X, it's Y" constructions
  - [ ] No emojis, exclamation marks, hype words
  - [ ] Sentence case for headings and buttons
  - [ ] Buttons use verbs
  - [ ] Never "AI-powered", "smart", "magic", "revolutionary"

**Exit gate:** Landing page renders with real demo. Legal pages contain all required clauses. Safety and accuracy pages exist. Voice rules followed. All pages pass design lint. Static generation works. Tests pass.

---

## Phase 12: Performance optimization and budgets

**Goal:** All performance budgets met. Lighthouse 95+ on all categories for public pages.

### 12.1 Rendering strategy

- [ ] Public pages statically generated with revalidation (no client state)
- [ ] App pages: server-rendered shells, hydrate only interactive islands
- [ ] Heavy libraries lazy-loaded (OpenCV.js, zxing-wasm, image viewer) via dynamic import, in workers where possible

### 12.2 JavaScript budgets

- [ ] Landing route JS under 110 KB gzip
- [ ] App routes initial JS under 180 KB gzip
- [ ] Total landing page weight under 500 KB (excluding demo assets loaded on interaction)
- [ ] No UI kit with large runtime
- [ ] Radix primitives imported individually
- [ ] No client-side date/utility/animation libraries (use `Intl` and small helpers)
- [ ] Dead code removal: `knip` and `ts-prune` in CI
- [ ] Unused CSS removed by Tailwind content scanning
- [ ] Turnstile loaded only on routes that need it, with `defer`
- [ ] `@next/bundle-analyzer` report committed per release

### 12.3 Image optimization

- [ ] Marketing images: AVIF + WebP fallback, `srcset`, `sizes`, `width`/`height`, `decoding="async"`, lazy below fold
- [ ] LCP image preloaded with `fetchpriority="high"`
- [ ] Thumbnails: server-side WebP at 240px

### 12.4 Font optimization

- [ ] Self-hosted woff2, Latin subset default, extended by `unicode-range`
- [ ] Variable fonts where available
- [ ] Max 3 families and 4 files on first paint
- [ ] `font-display: swap`, preload body and heading, metric-matched fallbacks

### 12.5 Layout stability

- [ ] Every image/embed has intrinsic dimensions or aspect-ratio box
- [ ] Skeletons match final element sizes exactly
- [ ] No content injected above existing content after load
- [ ] Fonts swapped with metric-matched fallbacks
- [ ] CLS under 0.05

### 12.6 Interaction delay

- [ ] Long tasks split with `scheduler.yield` or chunking
- [ ] Heavy image work in workers
- [ ] Small event handlers, virtualized large lists
- [ ] `useTransition` for non-urgent updates
- [ ] INP under 150 ms

### 12.7 Caching

- [ ] Implement Cache-Control headers per TRD section 13.8:
  - [ ] Hashed static assets: `public, max-age=31536000, immutable`
  - [ ] Public HTML: `public, max-age=0, s-maxage=3600, stale-while-revalidate=86400`
  - [ ] API personal data: `private, no-store`
  - [ ] Signed URLs: `private, max-age=300`
  - [ ] sitemap/robots: `public, max-age=3600`
- [ ] Brotli for text assets
- [ ] HTTP/3 where available

### 12.8 Lighthouse CI

- [ ] Run Lighthouse (mobile + desktop, 5 runs, median) on every public route and app shell
- [ ] Save JSON in `/docs/perf/baseline/`
- [ ] Prioritized fix list from reports
- [ ] One fix per commit with before/after in `/docs/perf/after-<fix-id>/`
- [ ] Maintain `/docs/perf/REPORT.md` with metric tables and screenshots
- [ ] Lighthouse CI blocks merges that regress any budget
- [ ] Targets: LCP < 2.0s, CLS < 0.05, INP < 150ms, TBT < 150ms, all scores 95+

### 12.9 Slow connection testing

- [ ] Playwright suite under Chrome throttling: Slow 4G, Fast 3G, offline-then-online
- [ ] Test: upload resumes/fails cleanly, review loads without blocking on images, progress accurate, retry works, no duplicate records
- [ ] Manual check on real mid-range Android on throttled network

**Exit gate:** All Lighthouse budgets met (95+ on all categories, mobile). Bundle sizes within limits. CLS < 0.05, INP < 150ms, LCP < 2.0s. Slow connection tests pass. Performance report committed.

---

## Phase 13: Technical SEO

**Goal:** Complete technical SEO for all indexable public pages.

### 13.1 Page-level SEO

- [ ] Unique `<title>` per page (50-60 chars, primary phrase first, brand last)
- [ ] Unique meta description per page (120-155 chars, plain language)
- [ ] Exactly one `<h1>` per page, ordered h2/h3 outline, no skipped levels
- [ ] `<link rel="canonical">` with absolute HTTPS URL
- [ ] Redirect trailing-slash and www variants to canonical form

### 13.2 Sitemaps and robots

- [ ] `sitemap.xml` generated at build, public routes only, `lastmod` from content changes
- [ ] `robots.txt`: allow public pages, disallow `/app`, `/api`, signed asset paths, include sitemap
- [ ] App routes are `noindex, nofollow`

### 13.3 Schema markup

- [ ] `WebApplication` (applicationCategory: HealthApplication, operatingSystem: Any, no pricing)
- [ ] `Organization`
- [ ] `BreadcrumbList` on inner pages
- [ ] `FAQPage` only where FAQ is visible on page
- [ ] No `MedicalDevice` or medical claims
- [ ] Validate with Rich Results test

### 13.4 Social and language tags

- [ ] Open Graph tags: real image, correct dimensions, unique per page
- [ ] Twitter card tags
- [ ] `lang` attribute on `<html>`
- [ ] `hreflang` only when localized pages exist

### 13.5 Internal linking

- [ ] Descriptive anchor text
- [ ] Footer links to terms, privacy, safety, accuracy
- [ ] Breadcrumb navigation on inner pages

**Exit gate:** All public pages pass SEO checks. Sitemap and robots valid. Schema markup validates. OG/Twitter previews correct. No skipped heading levels.

---

## Phase 14: Security hardening, accessibility audit, and testing

**Goal:** Full security hardening, WCAG 2.2 AA compliance, and comprehensive test coverage.

### 14.1 Transport and headers

- [ ] HTTPS only, HSTS with preload, TLS 1.2+
- [ ] CSP with nonces, no inline scripts
- [ ] `frame-ancestors 'none'`
- [ ] `Referrer-Policy: no-referrer`
- [ ] `Permissions-Policy`: camera for app origin only
- [ ] `X-Content-Type-Options: nosniff`
- [ ] CORS restricted to web origin
- [ ] `__Host-` prefixed cookies
- [ ] CSRF: SameSite=Strict + custom header on mutating requests

### 14.2 Application security

- [ ] Pydantic input validation on all endpoints
- [ ] Output encoding in React, no `dangerouslySetInnerHTML` for extracted text
- [ ] Prompt injection defense:
  - [ ] VLM runs with no tools
  - [ ] Output schema-validated JSON only
  - [ ] Output never triggers actions
  - [ ] Extracted text displayed as plain text
- [ ] Dependency scanning: pip-audit, pnpm audit, Dependabot
- [ ] SAST scan
- [ ] Container image scan
- [ ] Log redaction: no bodies, filenames, or extracted text in logs
- [ ] Error tracking (Sentry) scrubs request data

### 14.3 Secret management

- [ ] All provider keys in API/worker environment only (host secret manager)
- [ ] `NEXT_PUBLIC_` contains only public values
- [ ] gitleaks on every commit
- [ ] Build-output scan for secrets in `.next` output
- [ ] Key rotation schedule documented
- [ ] Revocation runbook written
- [ ] `.env.local` git-ignored, `.env.example` committed with no values

### 14.4 Accessibility audit (WCAG 2.2 AA)

- [ ] All functions work by keyboard
- [ ] Visible focus on every control
- [ ] Logical tab order
- [ ] Skip link present
- [ ] Touch targets 44x44px minimum
- [ ] Status never by color alone (text + shape + border)
- [ ] Form errors announced with `aria-live="polite"`
- [ ] Job progress uses `role="status"`
- [ ] Image viewer provides text alternative
- [ ] Zoom to 200% without loss of function
- [ ] Text resize to 200% without overlap
- [ ] Test with VoiceOver (scan, review, matches flows)
- [ ] Test with TalkBack (scan, review, matches flows)
- [ ] Axe-core in Playwright on all routes
- [ ] RTL support designed in (even if no RTL language enabled yet)

### 14.5 Testing coverage

- [ ] **Unit tests** (pytest, Vitest):
  - [ ] Preprocessing, fusion, scoring, rules, parsers
  - [ ] All components
- [ ] **Property tests** (Hypothesis):
  - [ ] Matching invariants
  - [ ] Status transitions
  - [ ] Unit normalization
- [ ] **Contract tests** (Schemathesis):
  - [ ] Error codes, validation, idempotency against OpenAPI
- [ ] **Database tests** (pgTAP):
  - [ ] Constraints, triggers, deny-by-default access
- [ ] **Security tests**:
  - [ ] Workspace isolation (A cannot read B)
  - [ ] Signed URL expiry
  - [ ] Rate limits
- [ ] **End-to-end tests** (Playwright):
  - [ ] Core flows: scan, review, confirm, inventory, match
  - [ ] Slow network scenarios
  - [ ] Mobile viewports (360px)
- [ ] **Accessibility tests**:
  - [ ] Axe-core in Playwright
  - [ ] Manual screen reader pass
- [ ] **Performance tests**:
  - [ ] Lighthouse CI
  - [ ] Bundle budgets
- [ ] **Design lint**:
  - [ ] All DESIGN.md section 15 checks
- [ ] **Resilience tests**:
  - [ ] Provider timeout
  - [ ] Malformed output
  - [ ] Partial failure

### 14.6 Error handling completeness

- [ ] Specific messages for:
  - [ ] Blurry images
  - [ ] Wrong file types
  - [ ] Upload failures
  - [ ] Rate limits
  - [ ] Provider outages
- [ ] Offline banner reserved in layout
- [ ] Slow connection fallback (after 8 seconds without progress)
- [ ] All error states render correctly in light and dark modes

**Exit gate:** All security headers set and verified. WCAG 2.2 AA: zero axe-core violations, screen reader tests pass. All test suites pass. No secrets in client bundles. Error handling covers all failure modes. Resilience tests pass.

---

## Phase 15: Evaluation harness, observability, and launch readiness

**Goal:** Evaluation harness produces reports, observability is in place, and the product is ready for launch.

### 15.1 Evaluation harness

- [ ] Dataset manifest schema:
  - [ ] Image ID, split (dev, test, safety), difficulty, language
  - [ ] Reference transcription per field
  - [ ] Reviewers, agreement
- [ ] Splits:
  - [ ] Dev: prompt and threshold tuning
  - [ ] Test: reporting
  - [ ] Safety: locked, never used for tuning
- [ ] Runner: execute full pipeline offline against dataset, write `eval_results`
- [ ] Metrics computed:
  - [ ] CER, WER
  - [ ] Name exact match
  - [ ] Strength exact match
  - [ ] Dose and frequency accuracy
  - [ ] False exact-match rate
  - [ ] Uncertainty recall and precision
  - [ ] Abstention rate
  - [ ] Calibration error
  - [ ] Latency, cost
- [ ] Reports broken down by difficulty, engine combination, language
- [ ] Confidence intervals (bootstrap)
- [ ] Every pipeline change must attach a harness report
- [ ] Safety gate regressions block release
- [ ] Accuracy page generated from latest approved report

### 15.2 Score calibration

- [ ] Implement isotonic regression calibration in `calibrate.py`
- [ ] Calibrate on reference dataset
- [ ] Generate reliability diagram
- [ ] Until calibrated, interface shows status only (never percentage)

### 15.3 Observability

- [ ] Structured JSON logs with redaction (never log image content or extracted text)
- [ ] OpenTelemetry traces (job IDs, no content)
- [ ] Sentry with scrubbing
- [ ] Metrics:
  - [ ] Per-engine latency, success rate, cost
  - [ ] Circuit breaker state
  - [ ] Job duration, queue depth
  - [ ] Rate-limit hits
  - [ ] Flag frequencies by type
- [ ] Safety telemetry (counts only, no content):
  - [ ] Items by review status
  - [ ] Rate of user edits moving away from all candidates
  - [ ] LASA flags
- [ ] Alerts:
  - [ ] Provider error rate
  - [ ] Queue backlog
  - [ ] Cost ceiling approaching
  - [ ] Storage cleanup failure

### 15.4 Scheduled jobs

- [ ] Delete expired images
- [ ] Delete expired raw OCR outputs
- [ ] Delete expired workspaces (90-day inactive)
- [ ] Purge orphaned storage objects
- [ ] Storage cleanup failure alerting and retry

### 15.5 Provider documentation

- [ ] Create `/docs/providers.md`:
  - [ ] Each provider: purpose, region, retention, training-use terms
  - [ ] Date reviewed
  - [ ] DPA status

### 15.6 Environments and deployment

- [ ] Configure environments: local, preview, staging, production
- [ ] Separate Supabase projects, keys, buckets per environment
- [ ] CI pipeline complete:
  - [ ] lint, typecheck, unit, contract, pgTAP, security, Playwright, Lighthouse CI, bundle budgets, design lint, gitleaks, dependency audit
- [ ] CD pipeline:
  - [ ] Migrations applied before API deploy
  - [ ] Backward-compatible migrations only (expand, migrate, contract)
- [ ] Supabase point-in-time recovery enabled
- [ ] Restore drill documented
- [ ] Feature flags for engine combinations and thresholds (config, logged review)

### 15.7 Mobile readiness

- [ ] OpenAPI contract versioned (`/api/v1`)
- [ ] Breaking changes policy: go to `/api/v2`
- [ ] Token transport option designed (not implemented until native apps)
- [ ] Pipeline and matching have no web-specific code

### 15.8 Remaining ADRs

- [ ] ADR-003: Multi-engine fusion with catalogue-constrained resolution
- [ ] ADR-004: Deterministic matching with no language model in the decision
- [ ] ADR-005: ARQ and Redis for jobs
- [ ] ADR-006: SSE for job progress
- [ ] ADR-007: Upload compression policy for handwriting
- [ ] ADR-010: Retention periods

### 15.9 Final checklists

- [ ] All P0 requirements from PRD checked
- [ ] All P1 requirements documented (deferred or done)
- [ ] All safety principles (S1-S9) verified in code
- [ ] Medical safety wording reviewed by pharmacist
- [ ] Legal pages reviewed by lawyer
- [ ] No testimonials, logos, ratings, or counts unless real
- [ ] No `dangerouslySetInnerHTML` on extracted text
- [ ] Emergency notice present: "Do not use in an emergency"
- [ ] Open decisions (PRD section 11) resolved or documented
- [ ] Performance report finalized
- [ ] Evaluation report attached to release

**Exit gate:** Evaluation harness runs and produces a full report. All safety gates pass. Observability is deployed and producing metrics. Scheduled jobs run. All environments configured. ADRs written. Final checklists complete. Product is launch-ready.

---

## Appendix A: Open decisions tracker

These decisions from PRD section 11 must be resolved. Track resolution here.

| # | Decision | Status | Resolution | Date |
|---|---|---|---|---|
| 1 | Launch country and catalogue source | Pending | | |
| 2 | Languages for first release | Pending | | |
| 3 | Hosting region for data and AI processing | Pending | | |
| 4 | Who the clinical reviewers are | Pending | | |
| 5 | Whether patient/prescriber names are extracted or masked | Pending | | |
| 6 | Legal entity name, contact address, governing law | Pending | | |

---

## Appendix B: Success metrics tracking

From PRD section 8. Targets are initial and revised after bake-off.

| Metric | Initial target | Measured | Status |
|---|---|---|---|
| Medicine-name exact accuracy (clear handwriting, before review) | 90% or higher | | Pending |
| Medicine-name exact accuracy (difficult handwriting, counting abstention) | Reported, no minimum | | Pending |
| Strength and unit exact accuracy (non-abstained) | 95% or higher | | Pending |
| Frequency and dose field accuracy (explicitly written) | 93% or higher | | Pending |
| Uncertainty detection recall (wrong readings flagged) | 98% or higher | | Pending |
| False exact-match rate in matcher | Zero on safety set | | Pending |
| LASA confusions without review flag | Zero | | Pending |
| Median time upload to review screen | Under 12s (single page) | | Pending |
| Cost per prescription | Tracked, budget after bake-off | | Pending |
