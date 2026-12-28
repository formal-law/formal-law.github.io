# Who acted, and when?

An event can occur on a day, or have happened by that day. A notice can
go to one person and concern another. A reader should be able to recover
these distinctions without opening the code.

The [earlier Pages build](https://github.com/formal-law/formal-law.github.io/blob/c5f4bb7da8b4e86e7f683d8b0f9759d593e8acd6/release.json)
and this [shared Hebrew grammar](https://github.com/formal-law/reader/tree/05f4f24a93568f3ea321e015a68ffbca1366072b/register)
use [the same formal rules](https://github.com/formal-law/lawbook-israel/tree/f65345ff6de5b8cfde4283985789f1cadabbddba).
**17,499 of 128,206 readings changed in 1,008 of 1,088 titles.**
These are counts of different wordings. They say nothing about the
correctness of the formal rules. Language models wrote and evaluated
the material. No lawyer has reviewed it.

## Examples from the two exports

The excerpts omit citation links. The live links below track the deployed
site. In each reading, open the code to trace the argument positions.

### [When was dismissal demanded?](https://formal-law.github.io/israel/#/פקודת-החינוך/reading/193)

Earlier

> אדם מ׳ דרש פיטורים באותו תאריך

Revised

> נכון לאותו תאריך, אדם מ׳ דרש פיטורים

The first sentence places the demand on that date. The [calling rule](https://formal-law.github.io/israel/#/פקודת-החינוך/code/193)
passes the date to a definition that accepts an earlier demand too. The
new opening means “as of that date.” It requires every ground of the
called definition to use the date solely as an inclusive upper bound on
a local time of the same type. A direct event, strict inequality, extra
condition on the date or mixed set of grounds defeats the shortcut.

### [What makes a body a local authority?](https://formal-law.github.io/israel/#/חוק-האזרחים-הוותיקים/reading/189)

Earlier

> הגוף הוא רשות מקומית אם מתקיים לפחות אחד מאלה:
>
> - מעמד · הגוף ו״עירייה״
> - מעמד · הגוף ו״מועצה מקומית״

Revised

> הגוף הוא רשות מקומית אם מעמד הגוף הוא ״עירייה״ או מעמד הגוף הוא ״מועצה מקומית״.

Both values test the status of the same body. A matching attribute and
field type support the possessive construction. If the label names a
different owner, the visible participant remains a separate topic.

### [What starts each retention period?](https://formal-law.github.io/israel/#/פקודת-הרוקחים-נוסח-חדש/reading/2807)

Earlier

> תאריך ת׳ קודם למועד שבו יחלפו 10 שנים מתאריך ק׳

A draft used “this day” for the start. A reviewer read it as the reference
day mentioned just before it. The final version names the reference day
and keeps the other date's label.

> יום הייחוס קודם למועד שבו יחלפו 10 שנים מתאריך ק׳

A short label can help when another date intervenes. In a local clause
about a single day, a repeated letter may add unnecessary work. A date
variable whose name simply means “day” gives no extra information.

### [Which limit includes 31 March?](https://formal-law.github.io/israel/#/חוק-להגברת-התחרות-ולצמצום-הריכוזיות-בשוק-הבנקאות-בישראל-תיקוני-חקיקה/reading/240)

Earlier

> 20260331 אינו עולה על יום

Revised

> 31 במרץ 2026 אינו מאוחר מהיום

Here a calendar literal on the **left** is an inclusive lower bound on
the day. A number used as money or in ordinary arithmetic keeps its
numeric reading. Both operands stay in source order.

### [Which amount goes with which region?](https://formal-law.github.io/israel/#/חוק-הלוואות-לדיור/reading/262)

Earlier

> מתקיימים כל אלה:
>
> - הערך של אזור הוא ״אחד״
> - הסכום בשקלים הוא 48,000

Revised

> הערך של אזור הוא ״אחד״ וכן הסכום בשקלים הוא 48,000

One alternative now fits on one line at typical desktop widths. The
region and amount still have to match together. Nested alternatives with
parallel pairs keep their lists if a sibling cannot be shortened safely.
Long lists also have lighter indentation and visible nesting guides.
At a 375-pixel viewport the innermost text area of one nine-level example
grew from 28 to 123 pixels. This is one difficult layout, not an average.

## Where wording runs out of evidence

In the development sample, 2,488 of 2,830 readings with repeated actor
types had at least one group using only single-letter labels. A letter
can preserve identity but cannot tell a reader who sent a notice.
The same two people may legitimately exchange positions in a second
call. A directed parent, employment or insurance relationship therefore
requires the called declaration's role names **and** a matching predicate.
The renderer follows the declared positions even if the caller reverses
them. Ambiguous fields and self-pairs keep the ordered arguments.

A [separate modelling study](https://github.com/formal-law/israel/blob/4661843078ec01a5e59c2023f155ceb3cd4e7d41/inventory/questions/roles.md)
examines repeated person fields across the whole catalogue. It includes
a test where reversing two variables typechecks with field names alone
and fails with distinct Hereby role types. The draft model changes are
outside this Pages edition.

## How we reviewed the changes

The [first study](HEBREW.md) kept a title together across examples. For
this follow-up we took its 771 development titles and hashed each folder
name again with the prefix `next/`. As before, use the integer value of
the SHA-256 digest of the UTF-8 bytes modulo ten. We reserved buckets 0–5
for exploration, 6–7 for tuning and 8–9 for the two review samples.
The original study could have seen these titles. Reserving them here
tests only this round's edits.

| Use | Titles | Readings | Wording changed |
| --- | ---: | ---: | ---: |
| Development | 432 | 56,071 | 7,774 |
| Tuning | 154 | 18,242 | 2,152 |
| Comparison | 185 | 24,143 | 2,993 |
| Outside this draw | 317 | 29,750 | 4,580 |

Four reviewers examined long rules, time phrases, actor names and
argument lists. In a separate test of three word orders for a time
interval, the existing placement won ten of 18 comparisons and shared
five ties. It stays. A tuning reader also caught an event described
as ending on the date when the model allowed it to end earlier.

Reviewers received numbered A/B pairs without a change key. They chose
the version that made the conditions, roles and timing easier to recover
in natural Hebrew. Each pair has one vote. Five reviewers covered the
initial 44 pairs. The draft won 36, the earlier text 7, with one tie.
Two objections concerned ambiguous time references. Two more readers
compared labels and demonstratives on 24 development examples and those
two problem cases. They split 13–13. Keeping a label when a reference
date intervenes matched 22 of these 26 judgments in a diagnostic run.
That is evidence for the choice within this set, with no independent
estimate of its performance.

The final export was sampled again by the same deterministic procedure.
The comparison below reuses judgments only for identical A/B texts,
including their order. Twenty-nine pairs were identical to the initial
draw. Further reviewers assessed the other 15 over the course of the
revisions. A pair that ceased to differ could drop out of the sample.
This table is a record of the final draw after tuning. It is not a new
independent trial or a measure of improvement over the initial score.

| Final pairs | Revised | Earlier | Tie |
| --- | ---: | ---: | ---: |
| Short, up to 650 characters | 11 | 4 | 1 |
| Long, 651–1,600 characters | 7 | 1 | 0 |
| Five targeted groups of four | 20 | 0 | 0 |
| Total | **38** | **5** | **1** |

Three preferences for the earlier wording would put a demand, issuance
or recognition on an exact date. The linked definitions in [education](https://formal-law.github.io/israel/#/פקודת-החינוך/reading/193),
[state guarantees](https://formal-law.github.io/israel/#/חוק-ערבויות-מטעם-המדינה/reading/177)
and [continuing benefits](https://formal-law.github.io/israel/#/חוק-התגמולים-לחסידי-אומות-העולם/reading/78)
all permit an earlier event. We kept “as of” and counted those votes
as cast. In the two other losses a date label made a short clause
heavier. Readers still had trouble identifying unnamed parties and
understanding opaque condition names. The draw covers changed texts
and deliberately samples several constructions. It cannot estimate
the share of all readings that improved.

## Repeating the comparison

Use the [public build instructions](README.md#public-build) to export
the same lawbook with the earlier manifest and the renderer above.
The revised reading digest is
`c7aaeef248cd152a9c1486fc772703bcbdf781b77c1a17b49cb6c0c11559a88e`.

```sh
python3 -B review_readings.py --follow-up earlier.jsonl.gz revised.jsonl.gz review
```

Give reviewers only the numbered files. Keep `key.tsv` separate until
their decisions are recorded. The targeted cues look for changes in
argument lists, relative clauses, paired conditions, reference dates
and calendar comparisons. Check apparent gains and losses against the
actual definitions. Source hashes, presentation modes and ordered link
targets can detect a changed edition or a lost reference. They cannot
tell which date a reader thinks “this day” means.
