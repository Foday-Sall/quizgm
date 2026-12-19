"""WASSCE objective papers (Markdown) -> one UTF-8 .sql file per paper, plus a locked SHA-256 manifest."""
import hashlib, json, re, sys
from pathlib import Path

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
SUBJECTS = {"Agricultural_Science": "agriculture", "Commerce": "commerce", "English_Language": "english",
            "Financial_Accounting": "financial-accounting", "General_Mathematics": "maths", "Government": "government",
            "Literature_in_English": "literature-in-english"}
QUESTION = re.compile(r"^\*\*(\d+)([a-z]?)\.\*\*\s?(.*)$")
OPTION = re.compile(r"^- ([A-E])\. ?(.*)$")
IMAGE = re.compile(r"^!\[[^\]]*\]\(\.\./images/([^)]+)\)\s*$")
EXPLAIN = re.compile(r"^\*\*(\d+)\. ([A-E])\*\*\s*[—-]\s*(.*)$")
EXPLAIN_LOWER = re.compile(r"^\*\*(\d+)\.\*\*\s*[—-]\s*([a-e])\.\s*(.*)$")
problems = []


def sql(value):
    if value is None:
        return "NULL"
    return "'" + str(value).replace("'", "''") + "'"


def clean(lines):
    return "\n".join(l.rstrip() for l in lines).strip()


def parse_key(body):
    key = {}
    heads = None
    for line in body:
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        if not line.startswith("|") or set("".join(cells)) <= set("-:"):
            continue
        if all(c.isdigit() for c in cells):
            heads = cells
        elif heads and len(cells) == len(heads) and all(re.fullmatch(r"[A-E]", c) for c in cells):
            key.update({int(h): c for h, c in zip(heads, cells)})
    return key


def parse(path, subject):
    text = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    lines = text.split("\n")
    title = lines[0].lstrip("# ").strip()
    year = int(re.search(r"Year:\*\* (\d{4})", text).group(1))
    split = next(i for i, l in enumerate(lines) if l.strip() == "## Answer Key")
    body, tail = lines[:split], lines[split:]
    explain_at = next(i for i, l in enumerate(tail) if l.startswith("### Explanations"))
    key = parse_key(tail[:explain_at])
    explanations, current = {}, None
    for l in tail[explain_at + 1:]:
        m = EXPLAIN.match(l) or EXPLAIN_LOWER.match(l)
        if m:
            current = int(m.group(1))
            explanations[current] = [m.group(2).upper(), m.group(3)]
        elif current and l.strip():
            explanations[current][1] += "\n" + l.strip()

    questions, section, instruction, passage_id, passage_text = [], None, "", 0, None
    i = 0
    while i < len(body):
        line = body[i]
        if line.startswith("## "):
            section, instruction, passage_text = line[3:].strip(), "", passage_text if section and section.startswith("PASSAGE") else None
            if line[3:].strip().startswith("PASSAGE"):
                passage_id += 1
                passage_text = None
            i += 1
            continue
        if line.startswith(">"):
            block = [line.lstrip("> ").rstrip()]
            i += 1
            while i < len(body) and body[i].strip() and not body[i].startswith(("**", "## ", "- ")):
                block.append(body[i].rstrip())
                i += 1
            block[0] = block[0].lstrip("*")
            block[-1] = block[-1].rstrip().rstrip("*")
            instruction = block[0].strip()
            extra = clean(block[1:])
            if extra:
                passage_id += 1
                passage_text = extra
            continue
        if line.strip() == "**Passage**":
            i += 1
            chunk = []
            while i < len(body) and not QUESTION.match(body[i]):
                chunk.append(body[i])
                i += 1
            passage_id += 1
            passage_text = clean(chunk)
            continue
        m = QUESTION.match(line)
        if not m:
            i += 1
            continue
        number, suffix, first = int(m.group(1)), m.group(2), m.group(3)
        stem, image, options = [first] if first else [], None, []
        i += 1
        while i < len(body) and not QUESTION.match(body[i]) and not body[i].startswith("## "):
            l = body[i]
            if (im := IMAGE.match(l)):
                image = "/wassce-papers/images/" + im.group(1)
            elif (op := OPTION.match(l)):
                options.append([op.group(1), op.group(2).rstrip()])
            elif options and l.strip() and not l.startswith(">"):
                options[-1][1] += "\n" + l.strip()
            elif not options and l.strip():
                stem.append(l)
            elif not options and stem:
                stem.append("")
            i += 1
        question = clean(stem) or f"Complete the passage at gap {number}."
        letters = [o[0] for o in options]
        if len(options) < 2 or letters != list("ABCDE"[:len(letters)]):
            problems.append(f"{path.name} Q{number}: odd option letters {letters}")
        letter, found = key.get(number), (explanations.get(number) or [None, None])
        if suffix:
            letter = None
        elif letter and found[0] and found[0] != letter:
            texts = {chr(65 + n): o[1].strip().lower().rstrip(".") for n, o in enumerate(options)}
            lead = (found[1] or "").lower()
            fits = [k for k, t in texts.items() if t and lead.startswith(t)]
            letter = fits[0] if len(fits) == 1 else letter
            problems.append(f"{path.name} Q{number}: key {key[number]} vs explanation {found[0]} -> used {letter}")
        elif not letter:
            letter = found[0]
        index = letters.index(letter) if letter in letters else None
        if letter and index is None:
            problems.append(f"{path.name} Q{number}: answer {letter} has no option")
        if not options:
            problems.append(f"{path.name} Q{number}: no options")
        questions.append(dict(number=number, section=section, instruction=instruction, question=question,
                              options=[o[1] for o in options], answer=index,
                              explanation=(explanations.get(number) or [None, None])[1], image=image,
                              passage_id=passage_id if passage_text else None, passage_section=section if passage_text else None,
                              passage_text=passage_text))
        if index is None and not suffix:
            problems.append(f"{path.name} Q{number}: no answer in source")
    return dict(source_key=f"wassce:{subject}:{year}", subject=subject, year=year, title=title, questions=questions)


LIMIT = 56_000


def render(paper):
    """Returns the file bodies for one paper: one file, or numbered parts when over LIMIT bytes."""
    key = sql(paper["source_key"])
    head = [f"-- {paper['title'].replace(chr(39), '')}",
            f"-- {len(paper['questions'])} questions. Locked original: never edit; see MANIFEST.sha256.",
            "INSERT INTO papers (source_key, subject, year, title, question_count) VALUES "
            f"({key}, {sql(paper['subject'])}, {paper['year']}, {sql(paper['title'])}, {len(paper['questions'])}) "
            "ON CONFLICT (source_key) DO UPDATE SET subject = EXCLUDED.subject, year = EXCLUDED.year, "
            "title = EXCLUDED.title, question_count = EXCLUDED.question_count;",
            f"DELETE FROM paper_questions WHERE paper_id = (SELECT id FROM papers WHERE source_key = {key});"]
    insert = ("INSERT INTO paper_questions (paper_id, position, number, section, instruction, question, options, answer, "
              "explanation, passage_id, passage_section, passage_text, image) VALUES\n")
    rows = []
    for pos, q in enumerate(paper["questions"], 1):
        rows.append(f"((SELECT id FROM papers WHERE source_key = {key}), {pos}, {q['number']}, {sql(q['section'])}, "
                    f"{sql(q['instruction'])}, {sql(q['question'])}, {sql(json.dumps(q['options'], ensure_ascii=False))}::jsonb, "
                    f"{'NULL' if q['answer'] is None else q['answer']}, {sql(q['explanation'])}, "
                    f"{'NULL' if q['passage_id'] is None else q['passage_id']}, {sql(q['passage_section'])}, "
                    f"{sql(q['passage_text'])}, {sql(q['image'])})")
    groups, current, size = [], [], 0
    for row in rows:
        if current and size + len(row.encode("utf-8")) > LIMIT:
            groups.append(current)
            current, size = [], 0
        current.append(row)
        size += len(row.encode("utf-8")) + 2
    groups.append(current)
    bodies = []
    for n, group in enumerate(groups):
        text = ("\n".join(head) + "\n" if n == 0 else f"-- part {n + 1} of {len(groups)}\n") + insert + ",\n".join(group) + ";\n"
        bodies.append(text.encode("utf-8"))
    return bodies


total, manifest = 0, []
for folder, subject in SUBJECTS.items():
    for path in sorted((SRC / folder).glob("*_objective.md")):
        paper = parse(path, subject)
        total += len(paper["questions"])
        (OUT / subject).mkdir(parents=True, exist_ok=True)
        bodies = render(paper)
        for n, data in enumerate(bodies, 1):
            name = f"{subject}/{paper['year']}.sql" if len(bodies) == 1 else f"{subject}/{paper['year']}-{n}.sql"
            (OUT / name).write_bytes(data)
            manifest.append(f"{hashlib.sha256(data).hexdigest()}  {name}")
(OUT / "MANIFEST.sha256").write_text("\n".join(sorted(manifest, key=lambda l: l.split("  ")[1])) + "\n", encoding="utf-8")
print("papers", len(manifest), "questions", total)
print("\n".join(problems[:40]), f"\n{len(problems)} problems")
