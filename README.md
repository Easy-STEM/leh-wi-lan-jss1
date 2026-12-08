# Leh Wi Lan JSS 1: open interactive lessons

**Try it in your browser: https://easy-stem.github.io/leh-wi-lan-jss1/**

Sierra Leone's national JSS 1 Mathematics and English Language lessons, from the Leh Wi Lan pupils' handbooks and lesson plans, turned into open, simplified, interactive digital lessons. The content is plain JSON, Markdown, CSV and images under CC BY 4.0, so any edtech platform, school or developer can use it, adapt it and build on it.

Each lesson has short steps (learn, example, practice), worked examples that reveal one line at a time, tap-to-answer and self-check practice questions, a hint and a step-by-step worked solution for every question, a lesson card picture, and the teacher's lesson plan in timed sections.

## What is included

| Folder | Subject | Lessons | Practice questions |
|---|---|---|---|
| [`jss1-maths/`](jss1-maths/) | Mathematics, JSS 1 (Terms 1 to 3) | 150 | 1,046 (825 tap-to-answer, 221 self-check) |
| [`jss1-english/`](jss1-english/) | English Language, JSS 1 (Terms 1 to 3) | 150 | 1,521 (1,076 tap-to-answer, 445 self-check) |

300 lessons and 2,567 practice questions in all.

Each book folder has:

- `book.json`: the lessons in order, with term, number, title and theme.
- `lessons/<CODE>/lesson.json`: one complete lesson (pupil part and teacher part). The shape is described in `schema/lesson.schema.json` (JSON Schema 2020-12).
- `lessons/<CODE>/lesson.md`: the same lesson as Markdown, to read, print or import.
- `media/`: every picture the lessons use. `media/covers/` holds the lesson card pictures.
- `questions.csv`: every practice question in one table (for spreadsheets, quiz builders, other platforms).
- `questions.gift`: the same questions in Moodle GIFT format.

The web viewer is in `index.html` and `viewer/`.

## Status

- Every lesson passes the automatic content check (faithful to the handbook, sums recomputed, answer keys copied exactly, every picture present, hints never give the answer away).
- Every answer was re-checked by an independent pass that solved each question from scratch. Wrong answer keys in the printed handbooks were corrected (7 in Mathematics, 69 in English Language), and wrong or misleading handbook teaching text was corrected with the smallest change. Each change is recorded in the lesson's `notes`.
- **The lessons are ready for teacher review. They have not yet been reviewed and approved by teachers.** Please report any mistake you find by opening an issue.

## How to use the data

- **Browse**: open the [viewer](https://easy-stem.github.io/leh-wi-lan-jss1/). A lesson has its own link, for example [Dividing Two Indices](https://easy-stem.github.io/leh-wi-lan-jss1/#/jss1-maths/PHM-07-012).
- **Build on it**: read `book.json`, then each `lessons/<CODE>/lesson.json`. Lesson codes are the handbook codes (`PHM-07-012` is JSS 1 Mathematics lesson 12; `PHL-07-…` is English Language).
- **Pupil part** (`pupil.steps[]`): each step has a `kind` (`learn`, `example`, `practice`), a `title` and `blocks[]`. Block kinds:
  - `text`, `tip`: `text`
  - `list`: `items[]`, `ordered`
  - `table`: `rows[][]` (first row is the header)
  - `picture`: `src` (relative to `media/`), `alt`, `caption`
  - `reveal`: `intro`, `lines[]` (working shown one line at a time)
  - `question`: `ref`, `prompt`, `mode` (`choice` or `self-check`), `answerKey`, `choices[]` (`text`, `correct`, `feedback`), `hint`, `solution[]` (worked steps), `answerPictures[]`
- **Teacher part** (`teacher`): `minutes`, `outcomes`, `teachingAids`, `preparation`, and `sections[]` (`name`, `minutes`, `items[]` of kind `say`, `ask`, `write`, `do`, `draw`, `table` with `rows`, or `picture`; each has `text`, and `label` and `level` for numbering).
- **Text format**: UTF-8, `**bold**`, maths between `$...$` in standard LaTeX (render with KaTeX or MathJax), and `[img:<path>]` for a picture inside text (path relative to `media/`). A dollar sign outside maths is written `\$`.
- **Quizzes only**: use `questions.csv` or import `questions.gift` into Moodle.
- **Run the viewer locally**: serve this folder with any static web server (for example `python3 -m http.server`) and open `http://localhost:8000/`. There is no build step.

## Attribution and licence

**Content** (everything in `jss1-maths/` and `jss1-english/`) is licensed under the [Creative Commons Attribution 4.0 International licence (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/). See [`LICENSE`](LICENSE).

- Adapted from the **Leh Wi Lan Pupils' Handbooks and Lesson Plans** for JSS 1 Mathematics and English Language, Ministry of Basic and Senior Secondary Education, Sierra Leone, funded by UK aid, CC BY 4.0.
- The interactive adaptation (lesson steps, practice questions, hints, worked solutions, feedback, card pictures and redrawn diagrams) is by EasySTEM and is shared under the same licence, CC BY 4.0.
- Changes made to the source: text reorganised into short steps; questions turned into tap-to-answer or self-check form with hints and worked solutions; some pictures redrawn for small screens; mistakes in the printed handbooks and answer keys corrected (each correction is noted in the lesson).

Suggested credit when you reuse this content:

> Adapted from the Leh Wi Lan Pupils' Handbooks and Lesson Plans (Ministry of Basic and Senior Secondary Education, Sierra Leone; UK aid), CC BY 4.0. Interactive lessons by EasySTEM, CC BY 4.0.

**Viewer code** (`index.html` and `viewer/`) is by EasySTEM and is licensed under the [MIT licence](viewer/LICENSE). It loads [KaTeX](https://katex.org/) (MIT) from a CDN to display maths.
