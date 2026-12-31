# Translating a flat, thick-outline, few-colour picture-book look into an accessible mobile web UI for adults living with mental illness

**How to read the evidence labels**
- `[READ]` = I read the source text itself (official GitHub source files, Apple's documentation data, the npm package).
- `[SEARCH]` = seen only through a search-result summary; the page was blocked in this session. Treat as accurate in gist, and re-check before quoting word for word.
- `[COMPUTED]` = my own Python calculation using the WCAG formula; inputs are listed.
- w3.org was blocked. WCAG and COGA text was read from W3C's own GitHub source. That is the editors' current source and may differ slightly from the published versions at https://www.w3.org/TR/WCAG22/ and https://www.w3.org/TR/coga-usable/.
- Hex values here are **representative saturated colours chosen by me for testing**. They are not measured or official Bruna/Miffy colours.

## 1. WCAG 2.2 contrast and what it implies for saturated red, yellow, blue, green, orange

### Takeaway
No single text colour works on all five fills: yellow and orange need black text, blue and deep red need white, and mid green sits on the borderline. The thick black outline helps with light fills, but black on blue (3.06:1) barely passes and it disappears in dark mode, so each fill needs a fixed text partner and a fixed outline partner.

### Cited Findings
**Requirements**
- SC 1.4.3 (AA): text at least 4.5:1; large text at least 3:1. Inactive components, pure decoration and logotypes are exempt. `[READ]` — [WCAG source 1.4.3](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/sc/20/contrast-minimum.html)
- Large text = at least 18pt, or 14pt bold, "or font size that would yield equivalent size for Chinese, Japanese and Korean (CJK) fonts". The definition also warns that thin strokes or unusual letterforms are harder to read at low contrast. `[READ]` — [large-scale definition](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/terms/20/large-scale.html)
- SC 1.4.6 (AAA): 7:1 text, 4.5:1 large text. `[READ]` — [WCAG source 1.4.6](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/sc/20/contrast-enhanced.html)
- SC 1.4.11 (AA): 3:1 against **adjacent** colours for the visual information needed to identify components and their states, and for parts of graphics needed to understand content. `[READ]` — [WCAG source 1.4.11](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/sc/21/non-text-contrast.html)
- SC 1.4.1 (A): colour must not be the only visual means of conveying information, an action, a prompt or a distinction. `[READ]` — [WCAG source 1.4.1](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/sc/20/use-of-color.html)
- Contrast ratio = (L1+0.05)/(L2+0.05). A narrow border around a letter counts as part of the letter; a wide border acts as a halo and counts as background. `[READ]` — [contrast-ratio definition](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/terms/20/contrast-ratio.html)
- L = 0.2126R + 0.7152G + 0.0722B on linearised sRGB, threshold 0.04045. `[READ]` — [relative-luminance definition](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/terms/20/relative-luminance.html)
- SC 2.5.8 (AA): targets at least 24x24 CSS px, with spacing and other exceptions. SC 2.5.5 (AAA): 44x44 CSS px. `[READ]` — [2.5.8](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/sc/22/target-size-minimum.html), [2.5.5](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/sc/21/target-size-enhanced.html)

**Computed contrast** `[COMPUTED]` using the two definitions above. Truncate, do not round up, when judging a pass.

| Colour | Hex input | L | vs #000000 | vs #1A1A1A | vs #FFFFFF | vs cream #FFF9EC |
|---|---|---|---|---|---|---|
| Red, pure | #FF0000 | 0.2126 | 5.25 | 4.35 | 4.00 | 3.81 |
| Red | #E3000F | 0.1637 | 4.27 | 3.54 | 4.91 | 4.68 |
| Red, vermilion | #E8401C | 0.2091 | 5.18 | 4.29 | 4.05 | 3.86 |
| Red, deep | #C8102E | 0.1285 | 3.57 | 2.96 | 5.88 | 5.61 |
| Yellow, pure | #FFFF00 | 0.9278 | 19.56 | 16.21 | 1.07 | 1.02 |
| Yellow | #FFD500 | 0.6885 | 14.77 | 12.24 | 1.42 | 1.36 |
| Yellow, warm | #F9B700 | 0.5401 | 11.80 | 9.78 | 1.78 | 1.70 |
| Blue, pure | #0000FF | 0.0722 | 2.44 | 2.03 | 8.59 | 8.19 |
| Blue | #0057B8 | 0.1028 | 3.06 | 2.53 | 6.87 | 6.55 |
| Blue, bright | #0072CE | 0.1649 | 4.30 | 3.56 | 4.89 | 4.66 |
| Blue, deep | #1D4F91 | 0.0790 | 2.58 | 2.14 | 8.14 | 7.76 |
| Green, pure | #00FF00 | 0.7152 | 15.30 | 12.68 | 1.37 | 1.31 |
| Green | #009640 | 0.2218 | 5.44 | 4.51 | 3.86 | 3.68 |
| Green, deep | #007A33 | 0.1416 | 3.83 | 3.18 | 5.48 | 5.22 |
| Green, dark | #006B2D | 0.1070 | 3.14 | 2.60 | 6.69 | 6.37 |
| Orange, pure | #FFA500 | 0.4817 | 10.63 | 8.81 | 1.97 | 1.88 |
| Orange | #F07D00 | 0.3319 | 7.64 | 6.33 | 2.75 | 2.62 |
| Orange, deep | #C75300 | 0.1833 | 4.67 | 3.87 | 4.501 (bare pass) | 4.29 |
| Brown | #7A4A21 | 0.0914 | 2.83 | 2.34 | 7.42 | 7.07 |
| Grey | #8C8C8C | 0.2623 | 6.25 | 5.18 | 3.36 | 3.20 |

- Fill against fill, no outline (#E3000F, #FFD500, #0057B8, #009640, #F07D00): red/yellow 3.46, red/blue 1.40, red/green 1.27, red/orange 1.79, yellow/blue 4.83, yellow/green 2.72, yellow/orange 1.93, blue/green 1.78, blue/orange 2.50, green/orange 1.41. **Only 2 of 10 pairs reach 3:1.** `[COMPUTED]`
- Body text: #1A1A1A on #FFF9EC 16.59; on #FFFFFF 17.40. Secondary #595959 on #FFF9EC 6.68. `[COMPUTED]`
- Thin grey field borders: #767676 is 4.54 on white and 4.33 on cream. #949494 is 3.03 on white but **2.89 on cream (fails)**: warming the paper colour can break a border that passed on white. `[COMPUTED]`

### Inferences
- Algebraic rule: white text passes 4.5:1 only if fill L is at most about 0.183; black text passes only if L is at least 0.175. For 3:1 the limits are L at most 0.30 (white) and at least 0.10 (black). `[COMPUTED]` from the formula.
- **Text pairing rule for these inputs:**
  - Yellow, orange: black text always; white never, even large.
  - Blue: white text always; black never for text.
  - Red #E3000F: white (4.91). Vermilion or #FF0000: white is large text only; black passes with pure #000000 but not #1A1A1A.
  - Green: #009640 takes black (5.44) and white only at large size; for white body text use about #007A33 or darker.
- **Never use yellow or orange as text, icon or thin line on white or cream.** Use them as fills with a black outline.
- Pure black versus soft black matters: #1A1A1A drops red, blue and deep green outlines below or close to 3:1 (blue 2.53, deep green 3.18, red 3.54). If a softer ink is wanted, keep #000000 for outlines and labels on red, blue and green, or lighten those fills.
- A black outline is a legitimate way to satisfy 1.4.11: the outline-to-page contrast (16+:1) identifies the control even when the fill (yellow, 1.42:1) does not.
- State must not be fill alone. Selected = fill + icon shape change + label or thicker outline.
- Focus ring: a black ring merges with a black outline. Use a gap plus a second ring, e.g. 2px paper-colour gap then 3px ring.

### Gaps
- SC 2.4.11/2.4.13 focus text was not read.
- No official WCAG number exists for "large" Japanese text; it says only "equivalent". Conservative option: apply 4.5:1 to all Japanese text below about 24px regular or 19px bold (18pt/14pt converted at 96 dpi; my conversion).

## 2. Colour, saturation, red, motion, visual load, notifications and wording for this audience

### Takeaway
The best-supported rules concern load, control and predictability, not hue. Evidence that a particular colour calms or harms people with mental illness is weak; use colour for consistent meaning and restraint, and let users change it.

### Cited Findings
**W3C COGA "Making Content Usable" (expert consensus guidance; Working Group Note, not a WCAG conformance requirement)**
- Status: Note published 29 April 2021; following it is not required for WCAG conformance. `[SEARCH]` — [W3C Note](https://www.w3.org/TR/coga-usable/)
- It names "people with mental health issues that cause cognitive difficulties, such as difficulty focusing, cognitive fatigue, or reduced memory" among those who benefit. `[READ]` — [COGA source](https://raw.githubusercontent.com/w3c/coga/main/content-usable/index.html)
- "Cognitive Stress" user story: people sensitive to content that is "busy, confusing, depressing, or has loud noises" need content they can cope with. `[READ]` — [COGA source](https://raw.githubusercontent.com/w3c/coga/main/content-usable/index.html)
- Too many images, too much text and busy pages "can cause cognitive overload, anxiety and loss of focus"; its good example has five choices per screen, each with icon, clear text and whitespace. `[READ]` — [Avoid Too Much Content](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o5p03-manageable-quantity.html)
- "Typically, a simple application has 3 to 6 functions"; offer 3 large features and put the rest under "more". `[READ]` — [Support Simplification](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o8p03-complexity.html)
- Give easy control over interruptions and let users limit content that may cause "an undesirable reaction", explicitly including social media, violent content, moving content, noises and triggers. `[READ]` — [Limit Interruptions](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o5p01-minimal-interruptions.html)
- Reminders "must be set only at the user's request". `[READ]` — [Provide Reminders](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o7p07-reminders.html)
- Do not move or insert list items unless the user causes it; a refreshed feed that pushes an article down is given as a harm example. `[READ]` — [No unexpected movement](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o4p01-unexpected-movement.html)
- Unexpected changes can cause "loss of focus, anxiety, or confusion". `[READ]` — [Control motion/changes](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o8p01-motion.html)
- Make control borders clear; things that are not clickable must not look like controls. Example: a user clicked boxed headings and missed the plain-text button. `[READ]` — [Clear controls](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o1p05-clear-controls.html)
- Icons: familiar, one meaning each, placed next to the text they relate to. `[READ]` — [Icons](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o1p07-icons-used.html)
- Use solid backgrounds for text blocks and plain backgrounds behind words; if text must sit on a pattern, use a thick outline with solid fill. `[READ]` — [Foreground not obscured](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o3p11-unobscured-foreground.html)
- White space separates sections and reduces clutter; it need not be white. Do not use so much that key content falls below the scroll. `[READ]` — [White spacing](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o3p10-whitespace.html)
- Common words; do not invent product vocabulary. Literal language; explain metaphors and jokes. `[READ]` — [Clear words](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o3p01-clear-words.html), [Literal language](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o3p04-literal-language.html)
- Always allow going back without losing work; the pattern names anxiety as a reason. `[READ]` — [Let users go back](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o4p02-back-undo.html)
- Explain risks of sharing personal data or communicating with others in friendly, easy language. `[READ]` — [User safety](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o4p11-user-safety.html)
- Human help should be findable on each page and take few steps. `[READ]` — [Human help](https://raw.githubusercontent.com/w3c/coga/main/design-guide/o7p01-human-help.html)

**WCAG motion, audio, login** `[READ]`
- Auto-starting movement lasting over 5 seconds beside other content, and auto-updating content, need pause/stop/hide or a frequency control (A) — [2.2.2](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/sc/20/pause-stop-hide.html)
- No more than 3 flashes in any one second, unless below flash thresholds (which include a separate red-flash threshold) (A) — [2.3.1](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/sc/20/three-flashes-or-below-threshold.html)
- Interaction-triggered motion can be disabled unless essential (AAA) — [2.3.3](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/sc/21/animation-from-interactions.html)
- Audio autoplaying over 3 seconds needs pause/stop or independent volume (A) — [1.4.2](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/sc/20/audio-control.html)
- Login must not depend on a cognitive function test without an alternative or help; allow paste and password managers (AA) — [3.3.8](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/sc/22/accessible-authentication-minimum.html)
- Layout must survive user overrides of line height 1.5x, paragraph spacing 2x, letter spacing 0.12x, word spacing 0.16x (AA; some languages use only applicable properties) — [1.4.12](https://raw.githubusercontent.com/w3c/wcag/main/guidelines/sc/21/text-spacing.html)

**UK public sector (practitioner guidance; the makers call it general, not prescriptive)**
- Home Office anxiety poster: give users enough time; make important information clear; explain what happens next. `[SEARCH]` — [Anxiety poster](https://ukhomeoffice.github.io/accessibility-posters/anxiety)
- Autism poster: simple colours, plain language, simple sentences and bullets. `[SEARCH]` — [Miami University copy](https://miamioh.edu/it-services/offices-centers-programs/accessmu/tools-and-support/web-accessibility-posters.html)
- Dyslexia poster: use images and diagrams; avoid long text in large blocks. `[SEARCH]` — [Japanese edition, University of Tokyo](https://utelecon.adm.u-tokyo.ac.jp/online/shared/accessibility-posters-set_ja.pdf)
- Posters cover anxiety, autism, deafness, dyslexia, motor and visual impairment; there is no depression or psychosis poster. `[READ]` — [Home Office repo](https://raw.githubusercontent.com/UKHomeOffice/accessibility-posters/master/README.md)
- NHS reserves red for urgent-care cards and names colours by role (error, success, focus, button) to be used only in the intended context. `[READ]` — [NHS service manual source](https://raw.githubusercontent.com/nhsuk/nhsuk-service-manual/main/app/views/design-system/styles/colour/index.njk)

**Peer-reviewed research** (all `[SEARCH]`)

| Finding | Evidence quality | Source |
|---|---|---|
| Review of 132 articles, 42,266 participants, 64 countries: colour-emotion links are systematic. Light = positive, dark = negative; red = high arousal, **both positive and negative** | Strong for *associations*. Not proof that seeing a colour changes mood, and not UI- or patient-specific | [Jonauskaite & Mohr 2025](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12325498/) |
| Red and cognitive performance, 67 effects/38 samples: after publication-bias correction, no evidential value | Meta-analysis; undermines "red harms performance" claims | [Gnambs 2020](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7704521/) |
| Choice of one grey shade was more common in depressed people (p=0.020); anxious people did not differ significantly (p=0.134). Shades of one hue had opposite connotations | One cross-sectional study using a colour chart; about expression, not treatment or UI | [Carruthers 2010](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC2829580/) |
| Environmental sensitivity correlates with depression (r=.36) and anxiety (r=.39); 33 studies, N=12,697 | Meta-analysis, correlational; only two studies exclusively clinical | [2024 meta-analysis](https://discovery.ucl.ac.uk/id/eprint/10199645/1/1-s2.0-S0272735824001375-main.pdf) |
| Notifications batched three times a day: better mood and attention, less stress. **No notifications at all: more anxiety and FoMO** | Randomised field experiment, N=237, 2 weeks, general population | [Fitz et al. 2019](https://scholars.duke.edu/publication/1402953) |
| 548 volunteers, 450 sites, 500ms exposure: colourfulness and complexity explain almost half the variance in appeal; complexity matters more | Large, general population, aesthetics only | [Reinecke 2013](https://dash.harvard.edu/entities/publication/73120378-cc85-6bd4-e053-0100007fdf3b) |

### Inferences
- **Do not claim "blue calms" or "red worsens anxiety".** Defensible reasons to limit red are its learned danger/urgency meaning, its high-arousal association, and scarcity keeping it meaningful.
- The picture-book style uses red as ordinary paint, but UI convention reads red as alarm. Resolve it by role: red may appear in illustration; in controls keep it to destructive actions, live status and ending a call, always with an icon and a word. Do not colour ordinary unread badges red; use black or blue.
- Area rule (design judgement, not evidence-based): at least 80% of a scrolling screen paper or white, at most 2 saturated hues in controls, one large saturated field at a time. Reserve full-bleed colour for onboarding, empty states and section covers.
- Notifications: default to communication plus digest (e.g. 3 a day), per-type toggles and quiet hours. Do not default to total silence, given the FoMO result. That trial was not on a clinical sample.
- Feature rules derived from the guidance:

| Surface | Rule |
|---|---|
| Timeline | New posts wait behind a "show new posts" button; no auto-insert; no autoplay sound; user-set content filters and sensitive-content covers |
| Profile | Privacy state in words plus icon, never colour only |
| Matching | One card at a time, no countdown, undo last choice; decline text is neutral |
| Chat | Say plainly who can message; request inbox separate; read receipts optional |
| Calls | Preview before join; mic/camera off by default; end-call = red + icon + label "通話を終わる" |
| Live | Viewer animations and comments can be hidden; "LIVE" as text; explicit check before broadcasting |
| Every page | Help/safety entry in the same place; back never loses a draft |

- Motion: 150-250ms, no loops, no bounce, no shake for errors; honour `prefers-reduced-motion` (numbers are design judgement).
- Copy: say what happened, what is safe, and what to do next. Avoid cheerfulness in reports, blocks, errors and crisis help.

### Gaps
- No study found on saturated versus muted UI palettes in people with a diagnosed mental illness.
- No study found on red notification badges and anxiety.
- NHS guidance on wording for mental health and full poster text could not be opened.

## 3. Apple Human Interface Guidelines: agreement and conflict

### Takeaway
Apple agrees with restraint, large targets, legible weight and non-colour cues. The real conflicts are Liquid Glass, dark mode, custom type and heavy coloured chrome; a mobile web app can keep flat opaque surfaces while following the behaviour rules.

### Cited Findings
All `[READ]` from Apple's documentation data.
- Buttons need a hit region of at least 44x44pt. — [Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)
- The Accessibility page lists 44x44pt as default and **28x28pt as minimum** control size on iOS, so "44 minimum" is a hit-region rule for buttons. — [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- Contrast: 4.5:1 up to 17pt; 3:1 at 18pt; 3:1 for bold at all sizes. This bold exemption is **looser than WCAG**, which requires 14pt bold. — [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- Dark Mode: contrast no lower than 4.5:1; aim for 7:1 for custom colours, especially small text. — [Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)
- Text: iOS default 17pt, minimum 11pt; avoid Ultralight, Thin and Light; minimise the number of typefaces; custom fonts should support Dynamic Type and Bold Text. — [Typography](https://developer.apple.com/design/human-interface-guidelines/typography)
- "Too much color can be overwhelming and make control labels more difficult to read." With colourful backgrounds, prefer monochromatic toolbars and tab bars. — [Color](https://developer.apple.com/design/human-interface-guidelines/color)
- Do not use the same colour to mean different things or rely on colour alone. Red signals danger in some cultures and is positive in others. — [Color](https://developer.apple.com/design/human-interface-guidelines/color)
- Interface icons should share size, detail, **stroke thickness** and perspective, and generally match the weight of adjacent text. — [Icons](https://developer.apple.com/design/human-interface-guidelines/icons)
- Liquid Glass is a floating functional layer for controls and navigation. Do not use it in the content layer; use it sparingly. — [Materials](https://developer.apple.com/design/human-interface-guidelines/materials)
- Motion should be purposeful, brief and optional; avoid adding it to frequent interactions. — [Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- No marketing notifications without explicit consent; never mark them Time Sensitive; provide in-app notification settings. — [Notifications](https://developer.apple.com/design/human-interface-guidelines/managing-notifications)

### Inferences
| Topic | Relation to the picture-book look | Resolution |
|---|---|---|
| Few colours, consistent meaning | Agree | Fixed role per colour |
| One stroke weight | Agree | Icons and outlines share a stroke scale |
| 44pt targets | Agree | 48px default, 44px floor, 8px gaps |
| Translucent materials | Conflict | Opaque paper bars with a black top rule. Apple's text makes glass a system-component default, not a duty for web apps |
| Saturated backgrounds behind controls | Conflict | Neutral bars; colour in content and primary action |
| Elevation by lightness/blur | Partial conflict | Separate layers by outline and fill, not shadow |
| Rounded custom Japanese font | Partial conflict | Use rem units; test at 200% text |

- Outline scale (design judgement): illustration 4-6px, primary button/card 2-3px, icons 2px at 24px, list separators 1px or space only. **Do not outline everything**: COGA's boxed-headings example shows heavy borders act as button cues. Reserve thick outlines for illustrations and tappable things.

### Gaps
- Apple's system-colour hex values are images in the data source and were not extracted.

## 4. Dark mode for illustration-led flat colour

### Takeaway
A black-outline style cannot simply be inverted: a black line on a near-black page measures 1.22:1. Best-supported option: keep artwork unchanged on its own coloured or paper panel, switch surrounding UI to dark neutrals with light text, and use separate lighter control fills.

### Cited Findings
- Dark palettes are not necessarily inversions of light ones. `[READ]` — [Apple Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)
- Slightly darken white image backgrounds so they do not glow; make separate light/dark assets when one does not work in both; an icon may need an outline in only one mode. `[READ]` — [Apple Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)
- Apple advises **against** an app-specific appearance setting, preferring the system choice. `[READ]` — [Apple Dark Mode](https://developer.apple.com/design/human-interface-guidelines/dark-mode)
- eBay: illustrations on a background colour in banners, cards and modals do not change colour in dark mode. `[SEARCH]` — [eBay Playbook](https://playbook.ebay.com/foundations/color/using-color-in-illustration)
- Google's Material dark theme favours desaturated over saturated colours. `[SEARCH]` — [Google Design](https://design.google/library/material-design-dark-theme)
- Dark text on light generally reads better for normal vision, and the advantage grows as text shrinks; some people with cloudy ocular media may do better in dark mode. `[SEARCH]` — [NN/g](https://www.nngroup.com/articles/dark-mode/)
- A 2024 study of visualisations found no consistent polarity difference, and best performance did not always match preference. `[SEARCH]` — [arXiv 2409.10841](https://www.arxiv.org/pdf/2409.10841)

**Computed** against dark base #1C1B1A `[COMPUTED]`

| Fill | Hex | vs base | #000000 text on it | Cream #F5EFE0 text on it |
|---|---|---|---|---|
| Red | #E3000F | 3.50 | 4.27 | 4.28 |
| Red, lifted | #F2665A | 5.59 | 6.82 | 2.68 |
| Yellow, eased | #F2CC3D | 11.04 | 13.48 | 1.36 |
| Blue | #0057B8 | **2.50** | 3.06 | 5.99 |
| Blue, lifted | #7FB2EE | 7.78 | 9.51 | 1.93 |
| Green | #009640 | 4.45 | 5.44 | 3.37 |
| Green, lifted | #6CC48A | 8.11 | 9.90 | 1.85 |
| Orange, lifted | #F5A04D | 8.20 | 10.02 | 1.83 |

- Cream #F5EFE0 on #1C1B1A 14.99; on elevated #2A2826 12.80; on navy #1D2A44 12.48. Black outline on #1C1B1A **1.22**. Base against elevated only 1.17, so panels need an outline. `[COMPUTED]`

### Inferences
1. Artwork: identical in both modes, on a solid panel; black lines stay inside the panel.
2. UI outlines: swap black for cream. Fills: lifted versions with black text.
3. Light mode as default; follow the system. If a user toggle is offered despite Apple's advice, justify it by COGA personalisation and include "follow system".
4. Dark base should be warm dark grey or navy rather than #000000, to stay a picture-book "night page" (aesthetic judgement).

### Gaps
- No published case study found of a Bruna-like outlined style adapted to dark mode, nor of how Duolingo or Headspace handle theirs.

## 5. Open-licence Japanese fonts

### Takeaway
All candidates use the SIL Open Font License. Recommendation: Zen Maru Gothic for headings and buttons; BIZ UDPGothic (or Noto Sans JP) for body, chat and small text. No direct comparison of these exact fonts at small sizes was found.

### Cited Findings
Licence and weights `[READ]` from Google Fonts metadata.

| Font | Licence | Weights | Character per project | Source |
|---|---|---|---|---|
| Zen Maru Gothic | OFL | 300, 400, 500, 700, 900 | Deeply rounded corners, "soft and natural"; Google classes it DISPLAY | [metadata](https://raw.githubusercontent.com/google/fonts/main/ofl/zenmarugothic/METADATA.pb), [description](https://raw.githubusercontent.com/google/fonts/main/ofl/zenmarugothic/DESCRIPTION.en_us.html) |
| M PLUS Rounded 1c | OFL | 100, 300, 400, 500, 700, 800, 900 | Widest weight range here | [metadata](https://raw.githubusercontent.com/google/fonts/main/ofl/mplusrounded1c/METADATA.pb) |
| Kiwi Maru | OFL | 300, 400, 500 (no bold) | Classed SERIF; made mainly for digital devices | [metadata](https://raw.githubusercontent.com/google/fonts/main/ofl/kiwimaru/METADATA.pb), [description](https://raw.githubusercontent.com/google/fonts/main/ofl/kiwimaru/DESCRIPTION.en_us.html) |
| BIZ UDPGothic | OFL | 400, 700 | Universal design; simplified kanji strokes, tuned counters, proportional kana | [metadata](https://raw.githubusercontent.com/google/fonts/main/ofl/bizudpgothic/METADATA.pb), [README](https://raw.githubusercontent.com/googlefonts/morisawa-biz-ud-gothic/main/README.md) |
| Zen Kaku Gothic New | OFL | 300, 400, 500, 700, 900 | Part of the same Zen collection; maker claims high legibility | [metadata](https://raw.githubusercontent.com/google/fonts/main/ofl/zenkakugothicnew/METADATA.pb) |

- OFL lets fonts be used, modified and redistributed freely as long as they are not sold by themselves. `[READ]` — [Zen Maru Gothic OFL](https://raw.githubusercontent.com/googlefonts/zen-marugothic/main/OFL.txt)
- Digital Agency design tokens v2.1.0 (MIT): Noto Sans JP; **smallest font size is 14px**, then 16, 17, 18, 20...; line-height tokens go up to 1.75. `[READ]` — [npm package](https://registry.npmjs.org/@digital-go-jp/design-tokens/-/design-tokens-2.1.0.tgz)
- An unofficial copy says body text is 16px or larger, 14px is for limited auxiliary use, standard body 17px/1.7. `[SEARCH]`, not official — [open-design.ai copy](https://open-design.ai/design-system-assets/locales/ja/DESIGN-japan-dads.md); check [design.digital.go.jp](https://design.digital.go.jp/dads/)
- In Fontworks/Kyushu University work on ultra-small screens, rounded fonts were among those compared and a **non-rounded** UD gothic was reported most readable. Maker-linked study, different fonts. `[SEARCH]` — [Fontworks PDF](https://fontworks.co.jp/wp/wp-content/uploads/2019/12/evidence_20190115.pdf), [MONOist](https://monoist.itmedia.co.jp/mn/spv/1902/07/news046.html)

### Inferences
- Body 16-17px, line height 1.7, weight 400-500; captions at least 14px (12px only for non-essential timestamps, if at all); buttons 16px+ at 700.
- Kiwi Maru: large decorative text only, since it has no bold.
- One font family for headings plus one for body; never weight 300 or lower.
- Pair heavy illustration lines with 700-weight headings, not 900 everywhere: at small sizes dense kanji close up (typographic reasoning, untested here).
- Japanese fonts are large: subset by unicode-range and use `font-display: swap`; reserve space so text does not jump.

### Gaps
- No independent reading study of Zen Maru Gothic, M PLUS Rounded 1c, Kiwi Maru or BIZ UDPGothic at UI sizes; "readable" for BIZ UDPGothic is the maker's description.
- No evidence established that rounded gothic helps Japanese dyslexia.

## 6. Adult-facing precedents and the risk of looking childish or condescending

### Takeaway
Playful illustration is used by large adult-facing apps, but directly relevant qualitative evidence warns that an "infantile", over-cheerful tone is unwelcome in mental-health apps. Bruna's restraint is an advantage; baby talk, excess mascots and reward gimmicks are the risk.

### Cited Findings
- Adults aged 45+ with chronic pain and moderate depression or anxiety cautioned against an overly cheerful, "infantile" or informal tone for serious issues. They were motivated more by real-life goals than in-app gamification and valued occasional, customisable notifications. Qualitative, narrow group, about tone rather than illustration. `[SEARCH]` — [Cheng et al. 2026, JMIR mHealth](https://mhealth.jmir.org/2026/1/e87358)
- Patients' main concern about gamification in a medication-adherence study was perceived trivialisation. `[SEARCH]` — [2024 JMIR mHealth](https://mhealth.jmir.org/2024/1/e50851)
- COGA persona George, who has Down syndrome, finds child search engines, with more images, "too childish" for his taste. Illustrative persona, not data. `[READ]` — [COGA source](https://raw.githubusercontent.com/w3c/coga/main/content-usable/index.html)
- **Headspace:** simple characters; evolved style shows stress, sadness and contentment, not just cheer. `[SEARCH]` — [It's Nice That](https://itsnicethat.com/articles/italic-studio-headspace-graphic-design-project-250424), [Creative Lives in Progress](https://creativelivesinprogress.com/article/anna-charity)
- **Duolingo:** three basic shapes (rounded rectangle, circle, rounded triangle), fewest shapes possible, flat perspective, no sharp points. `[SEARCH]` — [Duolingo illustration guide](https://design.duolingo.com/illustration)
- **Finch:** virtual-pet self-care app; a review calls it a Tamagotchi for the burned out and overwhelmed. `[SEARCH]` — [Slate](https://slate.com/technology/2026/09/finch-app-self-care-wellness-review.html). A student critique says onboarding overwhelms users who want to start quickly. `[SEARCH]` — [Pratt IXD](https://ixd.prattsi.org/2025/09/design-critique-finch-ios-app-2/)
- **Neobrutalist UI** (closest thick-border trend): NN/g describes high contrast, blocky layout, bold colour and thick borders and says it must be balanced with usability to avoid overwhelming or confusing people. `[SEARCH]` — [NN/g](https://www.nngroup.com/articles/neobrutalism/)

### Inferences
**Keep adult**
- Characters have neutral, calm faces; include tired, sad and quiet states without "cheer up" copy.
- Adult situations (work, clinic, night, kitchen, trains), not toys, nurseries, balloons or alphabets.
- Generous empty space, small vocabulary of shapes, tight grid: reads as graphic design rather than nursery decoration.
- Polite standard Japanese (です・ます). No baby talk, no all-hiragana for style, no "がんばったね!", no mascot speaking in the first person during serious flows.
- No streaks, points, hearts lost, or guilt messages.
- No mascot on report, block, crisis, payment, data-deletion or privacy screens; plain text with one simple icon.
- User avatars must not default to baby animals; offer photos, initials and abstract shapes.
- Original characters and shapes: imitate principles, not the rabbit or its face marks. (IP rules are outside this note's scope.)

**Test before release:** show 5-8 adults with lived experience the same screen in "illustrated" and "reduced illustration" versions; ask "who is this app for?" and "does this take you seriously?". Offer an "illustrations: normal/less" setting.

### Gaps
- No study found that directly tests picture-book or thick-outline illustration with adults with mental illness; the childishness risk is a reasoned extrapolation from tone and gamification findings.
- No verified example found of a successful adult mental-health social app in a **thick black outline** style. Headspace, Duolingo and Finch are illustration precedents, not outline precedents.
- Popular success figures for these apps were not verified and are omitted.
