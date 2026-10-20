# Product Requirements Document

Product (working title): Rx Reader
Subtitle: Handwritten prescription reader and home medicine matcher
Version: 1.0
Date: 2026-10-19
Status: Baseline for MVP build
Companion documents: TRD.md, ARCHITECTURE.md, DESIGN.md, AGENT.md

---

## 1. Summary

Rx Reader is a web application that reads a photographed handwritten prescription, turns it into a structured draft, shows exactly which parts it could not read with confidence, lets the user verify the draft, and then compares the verified medicines against a list of medicines the user keeps at home.

There are no user accounts. A person opens the site, accepts the terms, and starts. Their data is tied to an anonymous workspace on their device, can be exported, and can be deleted in one action.

The product assists with transcription and organization. It does not prescribe, diagnose, recommend doses, suggest substitutes, or tell anyone to take a medicine.

## 2. Problem

- Handwritten prescriptions use abbreviations, compressed letterforms, and unfamiliar names. Patients and caregivers often cannot tell what was prescribed.
- A person may already own a prescribed medicine and not recognize it.
- Similar names, strengths, and release forms are easy to confuse.
- People do not know what they have at home, how much is left, or whether it has expired.
- Generic OCR and language models can produce fluent, plausible, wrong medicine names. In this domain a confident wrong reading is worse than no reading.

## 3. Users and scenarios

### Primary users

- Caregiver: manages medicines for a parent, child, or partner and receives handwritten prescriptions after appointments.
- Patient: has several prescriptions over time and a drawer of partly used boxes.

### Secondary users

- Pharmacist or clinician reviewer: appears in the evaluation program that builds the reference dataset. They use a separate internal review tool, not the public app.

### Scenarios

1. A caregiver photographs a prescription in poor light, sees four medicines extracted, two flagged for review, corrects one obvious slip, and sends the unclear one to the pharmacist with the highlighted image crop.
2. A patient photographs five medicine boxes over two minutes, confirms each recognized name and strength, and sets expiry dates.
3. A patient later uploads a new prescription and sees one exact match at home, one possible match with a strength mismatch, one not found, and one unclear item that is blocked until verified.

## 4. Goals and non-goals

### Goals

- G1. Convert handwritten prescriptions into editable structured records.
- G2. Make uncertainty visible and block unsafe actions on uncertain data.
- G3. Let users build a home medicine inventory quickly.
- G4. Match verified prescription items to inventory with explanations a person can follow.
- G5. Maintain a measurable evaluation system with explicit safety gates.
- G6. Ship a fast, accessible, private web app with no sign-up friction.
- G7. Keep the backend contract stable so mobile apps can reuse it.

### Non-goals for the MVP

- Dosage recommendations, interaction checking, treatment advice.
- Medicine substitution suggestions.
- Prescription authenticity verification.
- Pharmacy integration, ordering, or purchase prediction.
- User accounts, sign-in, or social features.
- Native Android and iOS apps.
- Fine-tuning a custom handwriting model before a reliable evaluation set exists.

## 5. Safety principles

These apply to every feature and are enforced in backend code, not only in the interface.

- S1. An uncertain medicine name, strength, or instruction never becomes confirmed without an explicit user action.
- S2. The original transcription is stored separately from normalized candidates and from user edits.
- S3. Missing information stays missing. The system never invents instructions.
- S4. A model confidence number is not shown as the probability of being correct unless it has been calibrated on this task.
- S5. A generic-name similarity is not an exact product match.
- S6. Absence from the inventory does not prove the user lacks the medicine.
- S7. Matching never tells the user to take, stop, or substitute a medicine.
- S8. If identity cannot be established, the system abstains and points to a pharmacist or prescriber.
- S9. Known look-alike sound-alike pairs always force review, whatever the confidence.

## 6. Functional requirements

Priority key: P0 required for MVP, P1 required before public launch, P2 later.

### 6.1 Anonymous workspace

| ID | Requirement | Priority |
|---|---|---|
| WS-01 | On first visit, after consent, the app creates an anonymous workspace and stores a random secret in an httpOnly, Secure, SameSite=Strict cookie. | P0 |
| WS-02 | All records belong to a workspace. No record is readable without that workspace secret. | P0 |
| WS-03 | The user can export all workspace data as a ZIP (JSON plus images). | P0 |
| WS-04 | The user can delete the whole workspace immediately. Deletion removes database rows and stored files. | P0 |
| WS-05 | The user can create an optional recovery code to open the same workspace on another device. The code is shown once and stored only as a hash. | P1 |
| WS-06 | Workspaces with no activity for 90 days are deleted automatically, with a notice in the privacy policy. | P0 |
| WS-07 | Clearing browser data without a recovery code loses access to the workspace. The consent screen and settings page state this plainly. | P0 |

### 6.2 Prescription capture

| ID | Requirement | Priority |
|---|---|---|
| CAP-01 | Upload JPEG, PNG, HEIC, or PDF. Reject other types. | P0 |
| CAP-02 | Capture with the device camera in the browser. | P0 |
| CAP-03 | Preview, crop, rotate, and straighten before processing. | P0 |
| CAP-04 | Client-side quality check for blur, glare, darkness, and low resolution, with a specific message and a retake option. | P0 |
| CAP-05 | Multi-page prescriptions, with a configurable page limit. | P1 |
| CAP-06 | Client-side resize and re-encode for transfer that preserves OCR quality (see TRD section 13.4). | P0 |
| CAP-07 | Configurable size limit. Blank, corrupt, or unreadable files are rejected before any paid processing. | P0 |
| CAP-08 | Real determinate upload and processing progress. | P0 |
| CAP-09 | Delete an uploaded prescription at any time. | P0 |

### 6.3 Handwriting recognition

The pipeline combines several recognition engines and a catalogue-constrained resolver. Details are in TRD section 7.

| ID | Requirement | Priority |
|---|---|---|
| OCR-01 | Extract per medicine line: medicine name as written, strength and unit, form, route, dose, frequency, duration, quantity. | P0 |
| OCR-02 | Extract header fields where present: date, patient name, prescriber, clinic. Patient and prescriber names are optional and can be turned off. | P1 |
| OCR-03 | Every field carries a status: `unverified`, `needs_review`, `confirmed`, `unreadable`. | P0 |
| OCR-04 | Store the raw transcription of each engine and the fused result separately. | P0 |
| OCR-05 | Each field shows its image region so the user can compare handwriting to text. | P0 |
| OCR-06 | Provide up to three ranked candidate readings for any medicine name below the agreement threshold. | P0 |
| OCR-07 | Expand common prescription abbreviations (for example BD, TDS, OD, SOS) into plain language, show the original beside it, and flag ambiguous abbreviations. | P0 |
| OCR-08 | If recognition fails or providers are down, show a clear error and retry. Never fall back to invented text. | P0 |
| OCR-09 | Retry processing without creating duplicate records. | P0 |

### 6.4 Review and correction

| ID | Requirement | Priority |
|---|---|---|
| REV-01 | Two-pane workspace: prescription image with highlighted region on one side, editable fields on the other. | P0 |
| REV-02 | Fields needing review are visibly distinct and listed first. | P0 |
| REV-03 | The user can accept a candidate, type a correction, or mark the field unreadable. | P0 |
| REV-04 | Edits to medicine name, strength, or frequency that move away from every engine reading and every catalogue candidate trigger a warning and stay `needs_review` until the user confirms again. | P1 |
| REV-05 | Ambiguous names, conflicting strengths, and unclear dosing show a "Check with your pharmacist or prescriber" panel with a shareable image crop. | P0 |
| REV-06 | Keep a confirmation history for each item (who, what, when, from which source). | P0 |
| REV-07 | Rescan and re-process actions. | P0 |

### 6.5 Medicine catalogue

| ID | Requirement | Priority |
|---|---|---|
| CAT-01 | Structured catalogue with generic name, brand, strength, form, release type, route, package, manufacturer, barcodes, source. | P0 |
| CAT-02 | Aliases, spelling variants, and normalized names. | P0 |
| CAT-03 | Catalogue data comes from a legally permitted source for the launch country, recorded per record. The launch country is an open decision (section 11). | P0 |
| CAT-04 | A look-alike sound-alike list is maintained and applied during review and matching. | P0 |
| CAT-05 | Catalogue gaps are expected. Unknown medicines can be entered manually and are marked unverified. | P0 |

### 6.6 Medicine package scanner

| ID | Requirement | Priority |
|---|---|---|
| SCN-01 | Photograph a box, a bottle label, or a blister pack. | P0 |
| SCN-02 | Scan a barcode where present, using the browser barcode API with a lazy-loaded fallback. | P0 |
| SCN-03 | Printed-text recognition uses a printed-text method, separate from handwriting recognition. | P0 |
| SCN-04 | Manual entry when automatic identification fails. Edit name, strength, form. | P0 |
| SCN-05 | If identity cannot be verified from the package, ask for more information. Do not create a confirmed catalogue match. | P0 |

### 6.7 Inventory

| ID | Requirement | Priority |
|---|---|---|
| INV-01 | List, search by name or ingredient, filter by strength, form, and expiry state. | P0 |
| INV-02 | Quantity, package details, expiry date, optional purchase date. | P0 |
| INV-03 | Multiple packages of the same medicine. | P0 |
| INV-04 | Expired, near-expiry (default 60 days, configurable), and unknown-expiry indicators. | P0 |
| INV-05 | Duplicate-package detection. | P1 |
| INV-06 | Event history and manual corrections. | P0 |
| INV-07 | Archive and delete. Expired items are excluded from "available" for matching. | P0 |

An inventory entry records that the user said a medicine exists. It does not prove availability, safety, or suitability.

### 6.8 Prescription to inventory matching

Matching runs only on items whose review status is `confirmed`. It uses explicit rules over verified catalogue data. No language model decides a match.

Comparison order: active ingredient or verified product identity, brand and generic aliases, strength and unit, dosage form and release type, route, package identity and recorded quantity.

Four outcomes:

| Outcome | Meaning |
|---|---|
| Matching medicine found | A verified product matches on identity, strength, form, and release type. |
| Possible match, verify | A related product exists but a critical detail differs or is unverified. |
| Not found in inventory | No suitable record exists. This does not prove the user has none. |
| Prescription unclear | The name or a critical instruction is unresolved. Matching is blocked. |

Each result lists reason codes in plain language. A similar name with a different strength or release form is never shown as an exact match. The interface never says "use your existing medicine".

### 6.9 History

- Recent prescriptions with status and match summary.
- Open a past prescription to see the confirmed transcription and the match result recorded at that time.
- Inventory change log.

### 6.10 Public site, legal, and trust content

| ID | Requirement | Priority |
|---|---|---|
| PUB-01 | Landing page with a working product demo on a sample prescription, using the real pipeline. | P0 |
| PUB-02 | Terms of Service page (clauses in Appendix A). | P0 |
| PUB-03 | Privacy Policy page (clauses in Appendix B). | P0 |
| PUB-04 | Accuracy page that publishes the latest evaluation results, including failure categories. | P1 |
| PUB-05 | Safety page explaining abstention, review statuses, and what the app never does. | P0 |
| PUB-06 | Consent screen before first processing, linking both legal pages, stating where images are processed and how long they are kept. | P0 |
| PUB-07 | No testimonials, customer logos, ratings, or usage counts unless they are real and verifiable. No pricing page. | P0 |

### 6.11 Errors and accessibility

- Specific messages for blurry images, wrong file types, upload failures, rate limits, and provider outages.
- WCAG 2.2 AA. Keyboard operable, screen-reader labels, visible focus, status never conveyed by color alone.
- Responsive from 360px wide. Text at least 16px.
- Languages added only after language-specific validation.

### 6.12 Performance and discoverability (summary)

Full detail is in TRD sections 13 and 14 and DESIGN.md. Headline targets: Lighthouse mobile 95 or higher on all four categories for public pages, LCP under 2.0 s on throttled slow 4G, CLS under 0.05, INP under 150 ms, and complete technical SEO (titles, single h1, canonical URLs, sitemap.xml, robots.txt, schema markup).

## 7. Field status model

| Status | Meaning | Who sets it |
|---|---|---|
| `unverified` | Extracted, not yet looked at by the user. | System |
| `needs_review` | Engines disagree, catalogue match is weak, look-alike risk, or abbreviation is ambiguous. | System |
| `confirmed` | The user has verified this field. | User |
| `unreadable` | The user or system determined it cannot be read. | System or user |

A field can move to `confirmed` only through a user action. The backend rejects any other path.

## 8. Success metrics and release gates

Targets below are initial and will be revised after the engine bake-off (AGENT.md Phase 0 and Phase 5). Thresholds are fixed before each test run, not after.

Reference dataset: at least 500 prescriptions and 2,000 medicine lines, consented, transcribed independently by two qualified reviewers, disagreements resolved by a third. Includes difficult handwriting, poor images, look-alike names, and cases where the correct reading cannot be established.

| Metric | Initial target |
|---|---|
| Medicine-name exact accuracy, clear handwriting, before user review | 90 percent or higher |
| Medicine-name exact accuracy, difficult handwriting, counting abstention as non-answer | Reported, no minimum |
| Strength and unit exact accuracy on non-abstained items | 95 percent or higher |
| Frequency and dose field accuracy on explicitly written items | 93 percent or higher |
| Uncertainty detection recall: share of wrong readings that were flagged `needs_review` or `unreadable` | 98 percent or higher |
| False exact-match rate in the matcher | Zero on the safety test set, with the 95 percent upper confidence bound published |
| Look-alike pair confusions presented without a review flag | Zero |
| Median time from upload to review screen | Under 12 s for a single page |
| Cost per prescription | Tracked, budget set after bake-off |

Safety gates (blocking): false exact-match rate, unflagged look-alike confusions, and critical-field accuracy. A good average never overrides a failure on difficult cases.

## 9. Constraints and assumptions

- No authentication means abuse protection must carry the weight that accounts normally carry (TRD section 11).
- Privacy terms of every AI provider must be verified before real prescriptions are sent to them.
- Legal obligations depend on the operating country. Review with qualified professionals before public launch.
- Development and testing use consented or synthetic data only.

## 10. Milestones

Defined in AGENT.md as phases 0 to 15, each with an exit gate.

## 11. Open decisions for the product owner

1. Launch country and catalogue source. This decides catalogue licensing, language set, and regulatory review.
2. Languages for the first release, and handwriting samples available in each.
3. Hosting region for data and AI processing.
4. Who the clinical reviewers are for the evaluation dataset.
5. Whether patient and prescriber names are extracted at all, or masked at ingestion.
6. Legal entity name, contact address, and governing law for the legal pages.

---

## Appendix A. Terms of Service: required clauses

Final text must be reviewed by a qualified lawyer. The page is public, indexable, and linked from the footer and the consent screen.

1. Who we are, and acceptance of the terms by use of the service.
2. What the service does and does not do. Assists with transcription and organization. Not medical advice. No doctor-patient or pharmacist-patient relationship.
3. The user remains responsible for verifying all medicine information with a pharmacist or prescriber before relying on it.
4. AI limitations: readings can be wrong, incomplete, or unavailable.
5. Emergency notice: do not use the service in an emergency. Contact local emergency services or a poison control center.
6. Acceptable use: no uploading content you have no right to upload, no abuse, scraping, or attempts to bypass rate limits.
7. User content: you keep ownership. You grant a limited license to process it to provide the service. No use for model training without separate opt-in.
8. Third-party processors used to provide the service, listed in the privacy policy.
9. Data retention and deletion, with a pointer to the privacy policy.
10. Availability and changes to the service.
11. Disclaimer of warranties.
12. Limitation of liability, within what the governing law allows.
13. Termination and deletion of workspaces.
14. Changes to the terms and how users are told.
15. Governing law, venue, and contact details.

## Appendix B. Privacy Policy: required clauses

Final text must be reviewed by a qualified lawyer. Plain language, short sentences, no dark patterns.

1. Who is responsible for the data, and how to contact them.
2. What is collected: uploaded images, extracted text, inventory entries, the workspace identifier, technical logs without image content, and an optional recovery code hash.
3. What is not collected: no names or emails for sign-up, no advertising identifiers, no third-party advertising or tracking scripts.
4. Why each category is processed, and the legal basis where applicable.
5. Processors: the named OCR and AI providers, the database and storage host, the hosting provider, the bot-protection provider. For each: purpose, region, retention, and training-use terms.
6. Retention periods: images, OCR outputs, audit events, inactive workspaces.
7. User controls: export, delete a prescription, delete everything, recovery code.
8. Cookies: a single functional cookie for the workspace. Analytics, if any, is cookieless and aggregate.
9. Security measures at a plain-language level.
10. International transfers.
11. Children's data: the service is not directed at children, and a caregiver uploading a child's prescription is responsible for having the right to do so.
12. Sensitive health information: explicit statement that prescriptions are health data and how they are protected.
13. Rights available under applicable law and how to exercise them.
14. Breach notification commitment.
15. Change log with dates.
