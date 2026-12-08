# English Language · JSS 1: open lesson export

150 lessons converted from the Leh Wi Lan pupil handbooks and lesson plans into interactive lessons
by EasySTEM (Sensebod Offline). Format `easystem-open-lesson/1`. Nothing here depends on Sensebod.

- `book.json`: the lessons in order, with their term, number, title and topic.
- `lessons/<code>/lesson.json`: one lesson. Its shape is in `schema/lesson.schema.json` (JSON Schema 2020-12):
  the pupil part is a list of steps (learn, example, practice), each a list of blocks (text, tip, list, table,
  picture, reveal, question); every question has a hint and worked solution steps. The teacher part is the
  lesson plan in timed sections.
- `lessons/<code>/lesson.md`: the same lesson to read or print, or to import into any tool that reads Markdown.
- `media/`: every picture. Paths in the lessons are relative to this folder. `media/covers/` holds the lesson card pictures.
- `questions.csv`: every practice question in one table (spreadsheets, quiz builders, other learning platforms).
- `questions.gift`: the same questions in Moodle GIFT format. Tap-to-answer questions are multiple choice with feedback;
  the others are essay questions.

Text: UTF-8, `**bold**`, maths in `$...$` (LaTeX: render with MathJax or KaTeX), `[img:<path>]` for a picture inside text.

## Licence

Adapted from the Leh Wi Lan Pupils' Handbook and Lesson Plans (Ministry of Basic and Senior Secondary Education, Sierra Leone; UK aid), CC BY 4.0.
The EasySTEM additions (interactive steps, hints, worked solutions, redrawn pictures) are shared under the same licence, CC BY 4.0.
