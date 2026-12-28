# Is this a name or an assertion?

A Hebrew word after “person” can read as a qualification, an adjective
or even a verb. In a rule, the word may simply identify a variable.
For instance, the condition about a pupil in
[textbook lending](https://formal-law.github.io/israel/#/חוק-השאלת-ספרי-לימוד/reading/70)
tests a person at an institution in a particular cycle.

| Earlier | Revised |
| --- | --- |
| תלמיד · אדם לומד, המוסד והמחזור | תלמיד · אדם (לומד), המוסד והמחזור |

The verb “studies” and the noun “learner” have the same spelling here.
The parentheses mark the variable. They supply no additional evidence
of attendance. Open **Show formal rule** to see which positions
are actually tested.

Two other examples show what this convention can and cannot do.

| Earlier | Revised |
| --- | --- |
| אדם א׳ שונה מאדם אב | אדם א׳ שונה מאדם (אב) |
| הומצא · האישור, אדם ד׳, אדם מי ויום זה | הומצא · האישור, אדם ד׳, אדם (מי) ויום זה |

In the [first example](https://formal-law.github.io/israel/#/חוק-יסוד-הכנסת/reading/313)
the formal comparison establishes that the two people are different.
The name alone would never establish that. In the
[second](https://formal-law.github.io/israel/#/חוק-הגבלת-משקל-בתעשיית-הדוגמנות/reading/99),
the word for “who” no longer looks like a question. The phrase still
does little to explain the two people’s roles.

## What changed

The [Hebrew grammar](https://github.com/formal-law/reader/commit/b19865e)
already distinguished compound names and displayed single letters with
a mark. When a reference needs a label to distinguish two people and
no existing grammatical role is used, the same grouping now applies
to a single Hebrew word of two or more letters on a generic person
type. It also works for abbreviations. The spelling, position and
identity of the variable stay the same.

Compared with [the prior site](https://github.com/formal-law/formal-law.github.io/blob/95be3d3/release.json),
**1,391 of 128,206 readings in 230 of 1,088 titles** changed.
The [published rule sources](https://github.com/formal-law/lawbook-israel/tree/f65345ff6)
are identical. Comparing the rendered lines after stripping these
parentheses gave the same text in both exports. Links still point to
the same declarations and sources. A preliminary implementation had
also split some clauses into lists. A label containing a single Hebrew
word can safely stay inside a sentence.

## What the readers saw

We first tried expanding the dictionary of titles. In 45 development
excerpts, three readers flagged 21 proposed readings as unsafe. For
example, one turned a minister into an appointing person. Another
called someone a member while testing membership. Nineteen preferred
the proposal, four the earlier version and one tied. We abandoned
that approach.

For this exercise we grouped by the Hebrew directory name, taking the
SHA-256 of UTF-8 `nominal/` followed by the name, modulo ten. Groups
0–5 supplied development material. In groups 6–7 we tried a more
conservative dictionary and grouping longer labels in parentheses.
Of 15 three-way comparisons, 13 favored the parentheses and two the
shorter title. A further 15 pairs without the title option all favored
parentheses. We had alerted those readers to the difference between
a variable and a proven qualification.

Four other readers then received only the paired lines, with the
heading when available. We asked for clear, idiomatic Hebrew and any
ambiguity about participants. These 36 excerpts came from 25 of the
41 affected titles in groups 8–9. Each reader saw nine pairs in
randomized order within pairs. Each pair had one judgment. We sampled
at most two per title, including two-letter names and ordinary
descriptions like “another”. One category takes precedence over the
next if several labels appear in a reading.

| Label in the reading | Preferred parentheses | Preferred earlier |
| --- | ---: | ---: |
| Two letters | 10 | 0 |
| Generic or ordinal | 7 | 3 |
| Other | 15 | 1 |

The earlier phrase for “another person” reads more naturally to two
readers. It can also imply distinctness when a formula only supplies
two names. We retained the convention across the three groups. A
reader can still be unable to say who indemnifies whom or what an
abbreviation means. The [separate model study](https://github.com/formal-law/israel/blob/revision/primary/inventory/questions/callers.md)
addresses the names themselves.

### Final comparisons

These are title IDs and definition lines in the published edition.
A minus sign marks a preference for the earlier wording. Use the
[paired exports](HEBREW.md) to recover the full context.

```
il2001118@602 movables@274 il2001118@594 il2000091@164 il2000209@99
il2000738@225 movables@272 arabic@325 il2000091@195 il2000037@313

il2221520@235 il2000524@222 il2000047@136 il2001139@60- il2000738@64-
il2000340@75- il2221520@229 il2000524@208 il2000773@118 il2001262@69

il2000160@37 il2000791@107 il2001186@934 water@171 il2000417@47
il2001057@168 bystander@204- bystander@193 il2001040@94 il2000586@73
il2000791@138 il2000586@70 il2000795@25 il2001139@113 il2000034@236 il2001186@632
```

Language models produced and reviewed these examples. The sample
tests wording preferences within this experiment. Other work may have
used the same titles. No lawyer has checked the readings or the models.
