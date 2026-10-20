# Design Rules

Product: Rx Reader
Version: 1.0
Date: 2026-10-19
Read with: PRD.md, TRD.md, AGENT.md

---

## 1. Intent

The interface should feel like a well-set pharmacy leaflet or a lab report: calm, exact, readable, and printed on warm paper. People using it are often worried and often holding a phone in poor light. Clarity beats decoration.

Principles:

1. Text first. Labels carry meaning. Icons support labels and never replace them.
2. Uncertainty is shown as plainly as certainty.
3. Flat surfaces, hairline borders, tight corners, restrained color.
4. Real product shown, never mock decoration.
5. Nothing moves unless the user caused it and it explains something.

## 2. Exclusion list and how each is handled

The numbers match the project brief. Items 18 and 21 describe things whose absence looks generic, so they are treated as requirements to include.

| # | Rule | Decision | Implementation |
|---|---|---|---|
| 1 | Harsh gradients | None. Flat fills only | Stylelint bans `gradient(` in app CSS |
| 2 | Lucide icons | Not used | Phosphor Regular subset plus custom SVGs. ESLint blocks `lucide-react` imports |
| 3 | Pure white background | Warm paper tones | `#FFFFFF` and `white` banned in tokens and CSS. Lint check |
| 4 | Rainbow coloring | One brand color, one neutral family, four muted status colors used only for status | Status colors never appear in decoration |
| 5 | Drop shadows | None | Separation by border and tone. Stylelint bans `box-shadow` except focus ring spread |
| 6 | Three feature cards in a row | Not used | Vertical ruled sequence and tables instead |
| 7 | Emojis | None in UI, copy, or docs | Lint regex over source and content |
| 8 | Liquid glass | None | `backdrop-filter` banned |
| 9 | Em dashes | None | Lint regex over all source, content, and markdown for U+2014 |
| 10 | Inter, Geist, Space Grotesk | Source Serif 4, Atkinson Hyperlegible Next, IBM Plex Mono | Font allowlist check in build |
| 11 | Colored left stripe | None | Callouts use a full 1px border and a text label |
| 12 | Fake testimonials | None | No testimonials, ratings, logos, or counts unless real and verifiable |
| 13 | Bento grids | None | Single column prose, two column workspace, tables |
| 14 | Terminal window | None | No fake terminal or code-window graphics |
| 15 | "It's not X, it's Y" copy | None | Copy review checklist and a regex check for the pattern |
| 16 | Checkmark bullets | None | Plain bullets or numbers. No check icons as list markers |
| 17 | Three pricing tiers | No pricing section | The product has no plans page |
| 18 | No real product demos | Include real demos | Landing page runs the real pipeline on a sample prescription |
| 19 | Soft corner radius | Tight corners | 2px controls, 4px panels, 0 on tables and images |
| 20 | Purple and black | Neither used | Palette in section 3 |
| 21 | No skeleton loaders | Include skeleton loaders | Shape-matched skeletons for every async region |
| 22 | Radial orbs | None | No decorative blobs or glows |
| 23 | Dot grids | None | No decorative background patterns |
| 24 | Sparkle icons | None | AI features are labeled "Reading" and "Suggested", never with sparkles |
| 25 | Animated arrows | None | No arrows that move |
| 26 | Terms of Service | Included | `/terms`, footer link, consent screen link |
| 27 | Privacy Policy | Included | `/privacy`, footer link, consent screen link |
| 28 | Hover animations | None | No transitions on hover. State change is instant |
| 29 | Neon colors | None | Saturation capped in token review |
| 30 | Basic pastel colors | None | Tones are muted and earthy, with enough depth for contrast |

## 3. Color

Source of truth: `/packages/design-tokens`. Values below are the starting set. Contrast ratios are verified in CI.

### 3.1 Light theme

| Token | Hex | Use |
|---|---|---|
| `paper` | `#F4F1EA` | Page background |
| `raised` | `#FBF9F4` | Inputs, panels, dialogs. Warm off-white, never pure white |
| `sunken` | `#EAE5D9` | Table headers, secondary regions |
| `line` | `#CFC8B8` | Hairline borders, 1px |
| `line-strong` | `#8F8878` | Input borders, dividers that need weight |
| `ink` | `#1F2421` | Body text. Not pure black |
| `ink-muted` | `#4B524D` | Secondary text |
| `brand` | `#1F5C4D` | Primary actions, links, focus ring base |
| `brand-ink` | `#F4F1EA` | Text on brand fills |

### 3.2 Status colors (used only to mark status, always with a text label and a shape)

| Status | Token | Hex | Label |
|---|---|---|---|
| Matching medicine found | `status-match` | `#2E6B3F` | Match found |
| Possible match, verify | `status-possible` | `#8A5A00` | Verify |
| Not found in inventory | `status-none` | `#4F5B66` | Not in your list |
| Prescription unclear | `status-unclear` | `#9B2C2C` | Unclear |
| Field needs review | uses `status-possible` | | Needs review |
| Field confirmed | uses `status-match` | | Confirmed |
| Field unreadable | uses `status-unclear` | | Unreadable |

Each status tag is a rectangle with a full 1px border in the status color, tinted text in the status color, and a short text label. A small shape glyph precedes the label (square for match, triangle for verify, circle for none, diamond for unclear) so status survives grayscale and color blindness.

### 3.3 Dark theme

| Token | Hex |
|---|---|
| `paper` | `#171A18` |
| `raised` | `#1F2321` |
| `sunken` | `#121513` |
| `line` | `#3A403C` |
| `ink` | `#E9E5DA` |
| `ink-muted` | `#B3AEA0` |
| `brand` | `#7FC2AE` |
| `status-match` | `#7FBF8E` |
| `status-possible` | `#D9A441` |
| `status-none` | `#9FADBA` |
| `status-unclear` | `#E08A8A` |

Dark theme follows `prefers-color-scheme` with a manual toggle. It uses warm dark neutrals with no purple and no pure black.

### 3.4 Color rules

- Body text contrast at least 7:1 where possible, 4.5:1 minimum. UI component boundaries 3:1.
- No gradients, glows, or translucent color overlays except the 40 percent ink scrim behind dialogs.
- Brand color appears on primary buttons, links, and the focus ring. Nothing else uses it as decoration.
- The handwriting image viewer never tints the image.

## 4. Typography

| Role | Family | Weights | Notes |
|---|---|---|---|
| Headings | Source Serif 4 | 600, 700 | Optical sizing on, tight but readable |
| Body and UI | Atkinson Hyperlegible Next | 400, 500, 700 | Designed for legibility, suits medical text and low vision |
| Doses, strengths, codes, transcription fields | IBM Plex Mono | 400, 500 | Digits and units are visually distinct (0 versus O, 1 versus l) |

Scale (rem, base 16px): 0.875, 1, 1.125, 1.375, 1.75, 2.25, 3.

| Style | Size | Line height | Weight |
|---|---|---|---|
| Body | 1 rem (16px minimum) | 1.55 | 400 |
| Small, captions | 0.875 rem | 1.45 | 400 |
| Field label | 0.875 rem | 1.3 | 500, sentence case |
| Transcription field | 1.125 rem mono | 1.4 | 400 |
| h3 | 1.375 rem | 1.3 | 600 |
| h2 | 1.75 rem | 1.25 | 600 |
| h1 | 2.25 rem mobile, 3 rem desktop | 1.15 | 700 |

Rules:

- Measure 60 to 70 characters for prose.
- Sentence case everywhere. No all caps labels. No letter-spaced eyebrow text.
- No text smaller than 14px. Tables use 14px minimum.
- Numbers in tables use tabular figures.
- Font files, subsetting, preload, and fallback metrics are specified in TRD section 13.5.

## 5. Layout and spacing

- Base unit 4px. Spacing steps: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Public pages: single column prose, max width 72ch for text and 1120px for wide regions.
- Review workspace: two columns on screens 960px and wider (image 55 percent, fields 45 percent), stacked with a sticky image toggle below that.
- Pages use ruled sections: a 1px `line` rule and generous spacing, not boxed cards.
- Tables are the default for repeated data (inventory, matches, history). On narrow screens a table becomes a stacked list with the same labels, not a card grid.
- No more than two columns of equal peers anywhere. No three-across rows of similar blocks.

## 6. Shape, borders, and elevation

- Radius: 2px for buttons and inputs, 4px for panels and dialogs, 0 for tables, images, and the prescription viewer.
- Borders: 1px `line` by default, 1px `line-strong` for interactive controls.
- No shadows. Dialogs and menus sit on a 1px `line-strong` border over a 40 percent `ink` scrim.
- No colored side stripes on any element. Emphasis uses a full border, a label, or a tinted background from the neutral set.
- No glass effects, no blur.

## 7. Motion

- No hover animations. Hover changes background tone instantly, with no transition.
- Focus ring appears instantly: 2px `brand` outline with 2px offset.
- Allowed motion: determinate progress bars, skeleton loaders (see below), and the user-triggered expansion of an accordion (instant, no easing).
- Skeleton loaders are static blocks in `sunken`. A slow 1.6 second opacity change between two tones is allowed only when `prefers-reduced-motion: no-preference`. No shimmer sweeps.
- No parallax, scroll-triggered animation, animated arrows, or looping decoration.
- Respect `prefers-reduced-motion` for any motion that remains.

## 8. Icons

- Library: Phosphor Icons, Regular weight, imported individually. Custom SVG for any glyph that is missing.
- Maximum of 14 distinct icons in the product: camera, upload, rotate, crop, search, close, delete, edit, expand, collapse, download, barcode, warning, info.
- Always paired with a text label, except the close button which has an accessible name.
- 20px default size, 1.5px stroke weight, `currentColor`.
- Forbidden: sparkles, stars, wands, brains, robots, glowing or animated arrows, check icons as list markers.
- AI involvement is named in words: "Read from your photo", "Suggested reading", "Reviewed by you".

## 9. Components

### 9.1 Buttons

- Primary: `brand` fill, `brand-ink` text, 2px radius, 44px minimum height, 16px text 500 weight.
- Secondary: transparent fill, 1px `line-strong` border, `ink` text.
- Destructive: secondary style with `status-unclear` text and border, and a confirm dialog.
- Hover: background tone step, instant. Pressed: one further step. Disabled: `ink-muted` text, dashed border, `aria-disabled`.
- One primary button per view region.

### 9.2 Inputs

- `raised` fill, 1px `line-strong` border, 2px radius, 44px height, labels above, never placeholder-only.
- Errors: 1px `status-unclear` border, message below in text, linked with `aria-describedby`.
- Numeric fields use `inputmode="decimal"` and the mono family.

### 9.3 Status tag

Section 3.2. Always text plus shape plus border.

### 9.4 Field row (review workspace)

```
Label                                   Status tag
[ Amoxicillin 500 mg                  ]    Needs review
Read as: "Amoxicilin 500mg" by 3 of 4 readings
Other readings:  ( ) Amoxicillin   ( ) Amoxapine
[ Show on image ]        [ Confirm ]  [ Mark unreadable ]
```

- The raw reading stays visible under the editable value.
- Candidates are radio options with their differences stated in words.
- Pressing "Show on image" scrolls and highlights the region with a 2px `brand` rectangle, no fill.

### 9.5 Prescription viewer

- Pan, pinch, and wheel zoom, keyboard accessible, 0 radius, no tint.
- Highlight rectangle uses a 2px outline and a small label chip.
- Rotate and crop controls are labeled buttons.

### 9.6 Match results table

| Medicine on prescription | Result | Why | At home |
|---|---|---|---|
| Amoxicillin 500 mg capsule | Match found | Same product, strength, and form. Expires 03/2027 | 1 box, 14 capsules |
| Metformin 500 mg tablet | Verify | Same ingredient. Home item is 850 mg | 1 box |
| Vitamin D3 1000 IU | Not in your list | No record in your list. You may still have it | none |
| Illegible name | Unclear | Name could not be read. Matching is paused | n/a |

The "Why" column is mandatory and uses plain language. No instructions to take, stop, or switch medicine.

### 9.7 Dialogs and toasts

- Dialogs for destructive actions and consent only. Focus trapped, Escape closes.
- No toasts that disappear. Confirmations are inline, persistent text near the action.

### 9.8 Empty states

- One sentence explaining the state and one primary action. No illustrations of characters, no decorative graphics.

### 9.9 Skeleton loaders

- One skeleton per async region, matching the final dimensions exactly so layout does not shift.
- Review workspace: image area at the recorded aspect ratio, field rows at fixed height.
- Tables: header rendered, rows replaced by 44px blocks.
- A skeleton that lasts longer than 3 seconds is replaced by a progress line with a real stage name ("Reading handwriting", "Comparing readings").

## 10. Screens

### 10.1 Landing page

No three-across feature row, no bento, no testimonials, no pricing. Real product only.

```
Header: wordmark (text) | How it works | Safety | Accuracy | Open the app
-------------------------------------------------------------------------
H1: Read your doctor's handwriting, and check what you already have
Short paragraph, two sentences.   [ Try it on a sample prescription ]  [ Use your own ]

Right column (or below on mobile): LIVE DEMO PANEL
  Sample prescription image (real, consented or synthetic)
  Button: Run the reader
  Output: the actual review screen with real flags and candidates
-------------------------------------------------------------------------
H2: How it works
 1. Photograph the prescription           (real screenshot, left)  text (right)
 2. Check what the reader is unsure about (real screenshot)        text
 3. Add medicines you keep at home         (real screenshot)        text
 4. See what matches, and why              (real screenshot)        text
 Vertical sequence, alternating nothing, each separated by a hairline rule.
-------------------------------------------------------------------------
H2: Four possible results (table from 9.6 with plain definitions)
-------------------------------------------------------------------------
H2: What this tool does not do   (plain paragraph list, no icons)
-------------------------------------------------------------------------
H2: Your data (3 short paragraphs: no account, where it is processed, how to delete)
-------------------------------------------------------------------------
H2: Questions (accordion, visible text also in FAQ schema)
-------------------------------------------------------------------------
Footer: Terms of Service | Privacy Policy | Safety | Accuracy | Contact
```

Real demo requirements:

- The demo runs the production pipeline against fixed sample images with cached results, plus a live run option that is rate limited.
- Screenshots are captured from the running app by an automated script (`scripts/capture-screens`) so they never drift from the product.
- The accuracy page shows the actual latest evaluation numbers and failure examples.

### 10.2 Scan page

- Large camera and upload targets, a framing guide as a thin outline (no dots, no corner sparkles), live quality hints in words ("Too dark", "Hold steady").
- After capture: crop and rotate with labeled controls, then "Read prescription".

### 10.3 Review page

- Two columns. Fields needing review are listed first, with a count at the top: "3 of 5 items need your review".
- Persistent footer bar on mobile with "Confirm all reviewed" disabled until every flagged item is handled.
- Pharmacist handoff panel: "Check with your pharmacist or prescriber", with a button to download the highlighted crop as an image.

### 10.4 Inventory page

- Table with search, filters as labeled selects, expiry state tags, and an "Add medicine" button.
- Add flow: photograph box, confirm detected fields, set quantity and expiry.

### 10.5 Matches page

- Table from 9.6. Expanding a row shows the comparison of each field side by side: prescribed, at home, same or different, in words.

### 10.6 Settings and data page

- Download my data, delete a prescription, delete everything, create recovery code, theme.
- Plain statement of what clearing browser data does.

### 10.7 Legal pages

- Terms of Service and Privacy Policy as single-column documents, with a table of contents, last updated date, and version number. Indexable, linked in the footer and the consent screen.

## 11. Content and voice

- Plain, concrete, short sentences. Write for a worried caregiver.
- No em dashes anywhere. Use commas, colons, periods, or parentheses.
- No "it's not X, it's Y" or "not just X, but Y" constructions. State the point directly.
- No emojis, exclamation marks, hype words, or promises of accuracy. Report measured numbers instead.
- Sentence case for all headings and buttons.
- Buttons use verbs: "Read prescription", "Confirm", "Add medicine".
- Never say "AI-powered", "smart", "magic", or "revolutionary".
- Medical safety wording is fixed in a content file reviewed by a pharmacist. Do not rephrase it ad hoc.
- Required standing line near results: "This tool helps you read and organize. Check with your pharmacist or prescriber before using any medicine."

## 12. Imagery

- Only real screenshots, real sample prescriptions (consented or synthetic), and diagrams drawn for this product.
- No stock photos of smiling people, no AI-generated imagery, no abstract hero art.
- Diagrams use the palette, 1px lines, no shadows, no gradients.

## 13. Accessibility

- WCAG 2.2 AA minimum.
- All functions work by keyboard. Visible focus on every control. Logical tab order. Skip link.
- Touch targets 44 by 44px minimum.
- Status never relies on color alone (text, shape, and border).
- Form errors announced with `aria-live="polite"`. Job progress uses `role="status"`.
- The image viewer provides a text alternative: the extracted text list with the same highlight controls.
- Zoom to 200 percent without loss of function. Text resize to 200 percent without overlap.
- Test with VoiceOver and TalkBack for scan, review, and matches.
- Language attribute set, and right-to-left support designed in before any RTL language is enabled.

## 14. Loading and error states

| State | Treatment |
|---|---|
| Page load | Server-rendered shell, then skeletons sized to final content |
| Upload | Determinate progress bar with bytes and percentage |
| Processing | Stage names from SSE, an elapsed timer, and a Cancel button |
| Slow connection | After 8 seconds without progress, show a plain message and a retry control |
| Provider failure | "The reader could not finish. Your photo is saved. Try again." with a retry button |
| Blurry photo | Specific reason and a Retake button, no processing started |
| Offline | Banner reserved in layout, local drafts retained |
| Empty inventory | One sentence and the Add medicine button |

## 15. Enforcement in the repository

Implemented in `/scripts/design-lint` and run in CI and a pre-commit hook.

| Check | Rule |
|---|---|
| Em dash | Fail on U+2014 in `.ts`, `.tsx`, `.css`, `.md`, `.mdx`, `.json`, `.sql`, `.py` |
| Emoji | Fail on emoji code points in source and content |
| Pure white | Fail on `#fff`, `#ffffff`, `rgb(255,255,255)`, `white` in CSS and Tailwind config |
| Gradients | Fail on `linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient-` |
| Shadows | Fail on `box-shadow` (except focus ring), `drop-shadow`, `shadow-` utilities |
| Backdrop blur | Fail on `backdrop-filter`, `backdrop-blur` |
| Radius | Tailwind config allows only `0`, `2px`, `4px` |
| Hover motion | Fail on `transition` or `animation` inside `:hover` rules and `hover:` transform utilities |
| Banned fonts | Fail on `Inter`, `Geist`, `Space Grotesk` in CSS, config, and font imports |
| Banned icons | Fail on imports from `lucide-react` and `lucide` |
| Color allowlist | Colors in CSS must come from tokens. Raw hex outside the token package fails |
| Left stripe | Fail on `border-l-` with a color and on `border-left` wider than 1px with a color |
| Copy patterns | Warn on "it's not", "it is not", "not just", "isn't just" followed by "it's" or "but" |
| Icon count | Fail if the icon manifest exceeds 14 entries |
| Contrast | Token pairs checked against WCAG ratios in a unit test |

Design review checklist for every pull request that changes the interface:

1. Light and dark screenshots attached.
2. Mobile at 360px and desktop at 1280px attached.
3. Skeleton and error states shown.
4. Keyboard path recorded.
5. Lint passes with no exceptions.
