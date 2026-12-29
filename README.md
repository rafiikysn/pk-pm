# PK · PM

PK · PM helps students learn mathematics from the fundamentals by practicing solution procedures. Practice questions are generated from randomized templates, procedure cards are reviewed on a spaced schedule, and all progress stays in the browser.

![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![Runtime deps](https://img.shields.io/badge/runtime%20deps-0-brightgreen)
![Output](https://img.shields.io/badge/output-single%20HTML-lightgrey)
![Offline](https://img.shields.io/badge/offline-ready-blue)

**Live demo:** https://rafiikysn.github.io/PK-PM/

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Curriculum](#curriculum)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Quick Start](#quick-start)
- [Usage](#usage)
- [Build from Source](#build-from-source)
- [Project Structure](#project-structure)
- [Testing](#testing)
- [Data and Storage](#data-and-storage)
- [Review Scheduling](#review-scheduling)
- [Accessibility and Keyboard](#accessibility-and-keyboard)
- [Design and Theming](#design-and-theming)
- [Limitations](#limitations)
- [License](#license)

## Overview

The app contains 25 subject lessons across eight chapters (17 PK lessons and 8 PM lessons), plus a short three-minute onboarding lesson. Each lesson combines concise explanations, worked examples that reveal one step at a time, concept checks, and practice questions. A built-in scheduler tracks procedure cards and questions answered incorrectly.

The production artifact is a single `index.html` with no runtime dependencies, backend, accounts, analytics, or network requests. It works directly from the filesystem or any static web server and is suitable for low-bandwidth or offline study.

## Features

| Feature | Description |
| --- | --- |
| **Single-file app** | All markup, styles, lessons, generators, and SVG illustrations are bundled into `index.html` |
| **Randomized practice** | 132 question generators plus 169 fixed conceptual questions; numbers and contexts change on every attempt |
| **Procedure cards** | 25 cards for arranging the steps of a solution from memory; optional worked examples open step by step |
| **Spaced repetition** | Procedure checks are scheduled at 1, 3, 7, 14, 30, and 60 day intervals |
| **Log Salah** | Incorrect answers are collected and rescheduled for review |
| **Drill mode** | 10–50 questions per sub-topic or chapter, with a history of the last 100 sessions |
| **Review mode** | Revisit questions that are due from the Log Salah schedule |
| **Topic tests** | 10 mixed questions per chapter after its lessons are completed |
| **Illustrations** | 15 responsive, theme-aware SVG diagrams embedded in lessons |
| **Themes** | Light and dark themes with automatic system preference; PK and PM have distinct accent colors |
| **Keyboard support** | `1`–`4` selects an answer, `Enter` advances, and focus is managed after every answer |
| **Local progress** | Lesson completion, scores, streak, wrong-answer log, procedure schedule, and drill history stay in `localStorage` |
| **No accounts** | No sign-up, cloud sync, tracking, or external dependencies |

## Curriculum

The recommended learning order is **Bilangan → Aljabar → Geometri → Statistika & Peluang**, because each chapter builds on the previous one.

### Pengetahuan Kuantitatif (PK) — 17 lessons

| Chapter | Lessons | Topics |
| --- | :---: | --- |
| Bilangan | 4 | Fractions · decimals, percentages, ratios · exponents, roots, LCM, GCD · modular arithmetic |
| Aljabar | 6 | Variables · linear equations · systems of linear equations · quadratic equations · functions · sequences and series |
| Geometri | 3 | Triangles and similarity · quadrilaterals and circles · solid geometry and coordinates |
| Statistika & Peluang | 4 | Measures of data · probability · permutations and combinations · quartiles |

### Penalaran Matematika (PM) — 8 lessons

| Chapter | Lessons | Topics |
| --- | :---: | --- |
| Bilangan (word problems) | 2 | Percentages and ratios · distance, speed, time, and work rate |
| Geometri & Pengukuran | 2 | Scale and maps · area and volume |
| Aljabar (modeling) | 2 | Modeling word problems · functions, graphs, and trends |
| Data & Ketidakpastian | 2 | Tables, graphs, and diagrams · probability and prediction |

An additional onboarding lesson, **Cara belajar**, explains the app and its study flow. It is included in the 26 lesson entries visible in the app but is not counted among the 25 subject lessons.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Application | HTML, CSS, vanilla JavaScript |
| Content | JavaScript data modules in `src/data/` |
| Build | Python 3 (`scripts/build.py`) |
| Question audit | Node.js (`scripts/uji.js`) |
| Browser UI tests | Node.js 22+ and Chrome/Chromium/Brave (`scripts/uji-ui.mjs`) |
| Persistence | Browser `localStorage` |

There are no runtime packages, bundlers, CSS frameworks, external fonts, or CDN resources.

## Architecture

```mermaid
flowchart LR
    DATA["src/data/*.js<br/>lessons · generators · procedures · SVG"] --> BUILD["scripts/build.py<br/>validate + inline"]
    APP["src/app.html<br/>UI · router · state · scheduler"] --> BUILD
    BUILD --> OUT["index.html<br/>single-file app"]
    OUT --> BROWSER["Browser<br/>localStorage"]
```

`scripts/build.py` concatenates the data modules in numeric filename order, injects them into `src/app.html`, audits the generated questions, checks the resulting JavaScript syntax, and writes `index.html`.

At runtime, `index.html` performs no network requests. All state is read from and written to `localStorage`, and all views are rendered client-side from the embedded data.

### Content model

Lessons are registered through `ADD_MODUL` and consist of steps of type `p` (paragraph), `box` (summary or formula), `contoh` (worked example), and `cek`/`soal` (multiple-choice question with explanation).

Dynamic questions are registered with `G()` and mapped to lesson steps through `GENMAP`, keyed as `<lessonId>#<stepIndex>`:

```js
G('modulo', function () {
  var b = H.i(3, 9), n = H.i(20, 99);
  var remainder = String(n % b);
  return {
    q: 'The remainder of ' + n + ' divided by ' + b + ' is…',
    pilihan: H.mk(remainder, [String(b - remainder)]),
    benar: remainder,
    bahas: n + ' mod ' + b + ' = ' + remainder
  };
});

GENMAP['pk-bil-1#3'] = 'modulo';
```

Indexes in `GENMAP` and the Log Salah depend on step positions. Add new steps at the end of a lesson or update the affected keys. Full conventions and scheduling rules are documented in [docs/TEKNIS.md](docs/TEKNIS.md) (Indonesian).

## Quick Start

No installation or build step is required to use the app.

```bash
git clone https://github.com/rafiikysn/PK-PM.git
cd PK-PM
```

Open `index.html` in a modern browser. Optionally, serve the directory locally:

```bash
python3 -m http.server 8080
# open http://127.0.0.1:8080/
```

The home screen highlights the **Cara belajar** onboarding lesson first. Progress is stored per browser profile, so clearing site data resets it.

## Usage

### Study flow

1. **Learn** — Read a lesson, reveal worked examples one step at a time, and answer the concept checks. In lessons, an incorrect answer can be retried.
2. **Practice** — Open **Uji** for a 10-question chapter test after completing its lessons, or **Drill** for 10–50 randomized questions from a sub-topic or chapter.
3. **Review** — **Cek prosedur** schedules a short procedure check when a card is due; **Review** revisits questions from the Log Salah.
4. **Track progress** — The home screen shows the PK/PM chapter timeline, completion state, streak, and due reviews. Drill sessions appear under **Drill → Riwayat** with filters for all answers, wrong answers, and correct answers.

### Navigation and preferences

- Use the **PK** and **PM** tabs on the home screen to switch curricula.
- Expand a chapter to view its lessons; completed chapters expose a 10-question topic test.
- Toggle the light/dark theme from the header. The default follows `prefers-color-scheme`.
- Use the footer to open **Cara pakai** or to reset progress.

## Build from Source

### Prerequisites

- Python 3 (required for `scripts/build.py`)
- Node.js (optional for the build; recommended so the question audit and syntax check run, and required for tests)

```bash
python3 scripts/build.py
```

The build performs three steps:

1. Combines `src/data/*.js` in numeric prefix order with `src/app.html`.
2. Runs `scripts/uji.js` against the question data.
3. Checks the generated JavaScript with `node --check`.

If the question audit or syntax check fails, `index.html` is not updated. Always edit files under `src/`, never the generated `index.html`.

A full build validates:

- 169 fixed questions
- 132 generators × 2,000 generated variants each
- exactly 4 answer choices per question
- the answer key is present in the choices
- choices are unique
- no `NaN`, `undefined`, or `Infinity` in generated text
- decimals use a comma separator and Rupiah values use thousands separators

The audit checks structure and formatting; it does not prove the mathematical correctness of a generator. Review new or changed generators manually.

## Project Structure

```text
.
├── index.html                  # Generated single-file application
├── src/
│   ├── app.html                # Markup, styles, router, state, and scheduling
│   └── data/
│       ├── 0-panduan.js        # Onboarding lesson
│       ├── 1-pk-bilangan.js    # PK: Bilangan
│       ├── 2-pk-aljabar.js     # PK: Aljabar
│       ├── 3-pk-geometri.js    # PK: Geometri
│       ├── 4-pk-statistika-peluang.js
│       ├── 5-pm-bilangan.js    # PM: Bilangan (word problems)
│       ├── 6-pm-geometri.js    # PM: Geometri & Pengukuran
│       ├── 7-pm-aljabar.js     # PM: Aljabar (modeling)
│       ├── 8-pm-data.js        # PM: Data & Ketidakpastian
│       ├── 9-gen-pk.js         # PK question generators and helpers
│       ├── 10-gen-pm.js        # PM question generators
│       ├── 11-gen-tambahan.js  # Additional generators
│       ├── 12-prosedur.js      # Procedure cards and worked examples
│       └── 13-ilustrasi.js     # 15 embedded SVG illustrations
├── scripts/
│   ├── build.py                # Build, audit, and syntax check
│   ├── uji.js                  # Question-data test suite
│   └── uji-ui.mjs              # Optional browser UI test suite
├── docs/
│   └── TEKNIS.md               # Technical notes (Indonesian)
└── README.md
```

## Testing

Run the question-data audit:

```bash
node scripts/uji.js
```

Run the optional browser UI suite (requires Node.js 22+ for built-in WebSocket and Chrome/Chromium/Brave):

```bash
CHROME_BIN=/path/to/chrome node scripts/uji-ui.mjs
```

The browser suite uses the Chrome DevTools Protocol and a real browser instance. It covers keyboard answer guards, streak timing, focus movement, `aria-live` announcements, the skip link, navigation routes, all 26 lesson entries, theme switching, horizontal overflow, and SVG text geometry at 390 px and 320 px widths.

The UI suite is intentionally not part of `scripts/build.py` so the build can run on machines without a browser.

## Data and Storage

All application state is stored in `localStorage`; there is no backend or network synchronization.

| Key | Purpose |
| --- | --- |
| `snbt700-v1` | Lesson completion and scores, Log Salah entries, topic-test results, skill statistics, procedure schedule, drill history, and daily streak |
| `snbt-tema` | Theme preference (`light` or `dark`); falls back to the system preference |

Drill history stores at most the 100 most recent sessions that have at least one answered question. A session records its target, timing, score, and a copy of the questions and answers. Reset progress from the footer removes the progress key; the theme preference remains.

Because `localStorage` is not encrypted or synchronized, progress belongs to one browser profile. Clearing site data, switching browsers, or moving to another device loses it.

## Review Scheduling

| Mechanism | Pass | Fail |
| --- | --- | --- |
| Procedure check (`Cek prosedur`) | Interval increases: 1 → 3 → 7 → 14 → 30 → 60 days | Returns to 1 day |
| Log Salah review | Interval increases: 3 → 7 → 14 → 30 days | Returns to 1 day |

A question newly added to the Log Salah becomes due after 1 day. The daily streak is updated by `tandaiHari()` on the first answer or completed procedure card, not by opening a lesson, test, or review.

## Accessibility and Keyboard

- `1`–`4` selects an answer only when that option exists; invalid keys are ignored and do not record answers.
- After answering, focus moves to the feedback panel (`.fb`) and the result is announced through the single `aria-live="polite"` region.
- `Enter` advances to the next step or question and moves focus to the new content.
- The **Lewati ke konten** skip link moves focus to `<main id="app">`; active navigation items expose `aria-current="page"`.
- Lessons and practice cards use semantic headings, buttons, and option controls with visible focus states.
- Motion respects `prefers-reduced-motion: reduce`.

## Design and Theming

- Layout is mobile-first, with a sticky header, bottom navigation, and responsive desktop presentation.
- Colors are defined as CSS variables in `src/app.html`.
- Themes are selected through `<html data-theme="light|dark">`; the default follows `prefers-color-scheme`.
- The active curriculum is exposed through `data-grup="PK|PM"`, which switches the accent palette: warm amber for PK and blue for PM.
- The 15 SVG illustrations use shared theme classes (`ln`, `ln-ink`, `fill-soft`, `fill-amb`, `fill-blue`, `fill-s2`, `t-ink`, `t-acc`, `dot`, `dot-amb`) so they remain legible in both themes.

## Limitations

- Progress is local to one browser profile and does not sync between devices.
- Automated tests verify question structure and formatting, not the mathematical correctness of generated answers; review generators manually.
- Fixed conceptual questions keep their wording; only their answer options are shuffled.
- The application interface is available in Indonesian only.
- There is no import/export feature for progress, accounts, or cloud backup.

## License

No license has been specified. All rights reserved by the project author.

This is a personal learning project. For technical conventions, content authoring, and scheduling details, see [docs/TEKNIS.md](docs/TEKNIS.md).
