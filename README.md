# asal.os: Asal Ochyan's personal website

One-page personal site and CV. Plain HTML, CSS and JavaScript: no framework, no build step, no dependencies.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 4321
```

then visit http://localhost:4321.

## Files

| Path | What it is |
|---|---|
| `index.html` | All content, section by section (edit text here) |
| `css/styles.css` | The visual system: colours, type, layout, mobile, reduced motion |
| `js/main.js` | Behaviour only: clock, terminal typing, dragging, sparkles, thesis animation, paper toggle |
| `cv/cv.html` | Source of the public CV |
| `cv/Asal_Ochyan_CV.pdf` | The CV linked from the site |
| `internship/` | The standard, hire-me version of the site |

## Checks

The check script (`tests/check.mjs`) and design notes stay on Asal's computer and are not published, because the privacy check has to list the private data it looks for. It fails if private data (address, phone, date of birth, student number) appears in any published file, if a link points nowhere, or if a custody hash does not match its row.

## Updating the CV PDF

After editing `cv/cv.html`:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless --no-pdf-header-footer --virtual-time-budget=8000 --print-to-pdf=cv/Asal_Ochyan_CV.pdf "file://$PWD/cv/cv.html"
```

## Adding a path entry

Each row in "chain of custody" carries `data-hash` = the first 8 hex characters of `sha256("date|event|location")`. Compute it with:

```bash
python3 -c "import hashlib,sys; print(hashlib.sha256(sys.argv[1].encode()).hexdigest()[:8])" "2027|New role|Lisbon, PT"
```

## Before launch (TODO)

- [x] Email address for the "Email me" button (`data-todo="email"` in `index.html`) and in `cv/cv.html`
- [x] Confirm GitHub is `github.com/asalio`
- [ ] Fill in the "next" row in chain of custody (the target lab and role)
- [ ] Confirm BSc dates (2022–2026) are final
- [x] Hosting: GitHub Pages at https://asalio.github.io (the internship version is at /internship/)

## Second version: `internship/`

The standard, hire-me version of the site, at `internship/index.html` (served as `/internship/`). It links to the CV in `cv/` and back to the louder main site. The previous design of this page is kept in `archive/internship-v1/`.

- One page in the order a recruiter expects: name and pitch, selected work, experience and education, skills, contact.
- Hero: the name is drawn with 1,500 dots (one per thesis prompt) that scatter under the cursor; "Align the model" turns them all the same, which is the thesis in one click.
- Selected work: the Legal Citation Checker with a live departure-board lookup of where AI Act articles moved (data in `internship/concordance.js`), the thesis with a human-vs-AI spread, and the NLP pipeline tagging a sentence.
- Only two grades shown (Databases 9.5, HCI 9.5); `tests/check.mjs` fails if more than three appear.
- Light by default, dark when the visitor's device is dark. One typeface: Bricolage Grotesque.
- Says "AI roles", never "forensic"; the checks enforce that and run on both pages.
