# What happened by that day?

In the [Regional Councils reading, line 65](https://formal-law.github.io/israel/#/חוק-המועצות-האזוריות-בחירת-ראש-המועצה/reading/65),
would appointment without election satisfy the second condition?
What if the ordinary end falls on that very day?

The earlier reading was

> מותר להתפטר בכתב לעניין הכהונה באותו תאריך אם מתקיימים כל אלה:
> * בעל תפקיד · הכהונה ו״ראש״
> * נבחר עד · הכהונה והתאריך
> * הוראה חלה · ״סיום כהונה״ והתאריך

The shared renderer now gives

> מותר להתפטר מן הכהונה בכתב באותו תאריך אם מתקיימים כל אלה:
> * הכהונה היא בתפקיד ״ראש״
> * עד אותו תאריך (כולל) התקיים לגבי הכהונה התנאי ״נבחר או מונה״ ולא התקיים התנאי ״סיום רגיל״
> * ההוראה בעניין ״סיום כהונה״ חלה באותו תאריך

In this **published model**, appointment suffices and an ordinary end
on that day defeats the second condition. Service need not have begun.
The provision on ending a term must apply. This says nothing about
whether a resignation has taken effect. The permission has no person
or addressee field. Its link to the post test leads to the person and
council required there. The next rule tests a written notice to the
minister.

Language models produced and reviewed this work. No lawyer reviewed
it. These are observations about the supplied formalizations. See
[the Hereby assessment](READING-DESIGN.md) for a second way of
generating this passage and controls that exposed errors in fluent
phrases.

## What the grammar can reuse

* A term can have a post before anyone starts serving. A matching
  attribute, a term and a post literal can say which post that is.
  An appointment and a post literal can say what the appointment is
  for. Keep the quoted value even when it contains “or”. Keep the
  argument links if the fields arrive in the opposite order.
* For resignation or retirement with one post or term as complement,
  say what is being relinquished. Retain the method and date. Another
  argument prevents this shortening. For a provision, a named topic
  and a date, make the provision the subject of “applies”. A person or
  an authority in place of the topic blocks this construction.
* In the released rules, 1,008 declarations end in `_עד`. Of these,
  382 are inputs. The last word can even mean a witness. Use it only
  to find candidates. Require a single unguarded definition whose
  entire body asks for an occurrence on or before the cutoff,
  optionally excluding another occurrence on or before the same
  cutoff. Check the scope and sort of each local time, the direction
  of the comparison and the identity and order of all other fields.
  Either a local existential or a witness of the ground can supply
  the occurrence.
* Keep a combined input in quotes. An internal “or” still belongs
  to that one test. Use a direct verb for a simple event. Retain
  the original call for strict bounds, additional conditions, multiple
  grounds, unsupported roles, or a denial of the combined test.
  Negating the existence of one payment is safe. Negating both halves
  of an eligibility test separately would change its meaning.
  Reviewed vocabulary keeps priority. The whole paraphrase links to
  the original definition, where the two time comparisons can be inspected.

Some other changes, with the register ID and declaration line

| Reference | Earlier | Revised |
| --- | --- | --- |
| il2000021 · 110 | מינוי לתפקיד · המינוי ו״ממונה ביוב״ | המינוי הוא לתפקיד ״ממונה ביוב״ |
| il2000230 · 1007 | התנאי ״נפרע עד״ אינו מתקיים · החיוב ויום הייחוס | עד יום הייחוס (כולל) החיוב לא נפרע |
| il2000433 · 336 | התנאי ״שילם עד״ אינו מתקיים · האדם, השנה והתאריך | עד אותו תאריך (כולל) לא התקיים לגבי האדם והשנה התנאי ״שילם אגרה שנתית״ |
| il2000259 · 106 | פורסם עד · המסמך ויום הייחוס | עד יום הייחוס (כולל) התקיים לגבי המסמך התנאי ״פורסם ברשומות״ |

## What independent readers recovered

Two model readers each saw just one version of the opening passage
before reading any pairs. The first interpreted the earlier wording
as requiring election. The reader could not resolve prior service or
same-day ordinary expiry. The second recovered appointment, the
inclusive end exclusion and the absence of an express service-start
test. Both distinguished applicability from termination. This is one
response per version.

Next, both readers compared the same twelve passages with the sides
shuffled independently. We sampled short passages from distinct books
outside the nine-book development run, covering appointments,
applicability, simple events and quoted conditions. This is a small
diagnostic sample. It was drawn from changed passages and the
difference in style was visible. Each reader preferred the revision
in all twelve pairs. Their reservations mattered more than the tally.

| Pattern | Register ID and line |
| --- | --- |
| Post | il2221731 267, il2001207 76, il2000021 110 |
| Applicability | il2001216 38 |
| Direct event | il2000274 832, il2206721 69, il2000230 1007 |
| Quoted test | il2000433 336, il2000475 253, il2000198 2147, il2000982 359, il2000259 106 |

The readers questioned two apparent additions. The called definitions
already require publication in the official gazette (il2000259) and
death from an occupational injury (il2000198). We kept both. The
latter's abbreviated input name is still awkward. At il2000475 the
noun “request” leaves the requester unclear. Stating who requested
trial requires a reliable binding to that role.

### A misplaced threshold

Both readers had trouble with [il2000982 line 359](https://formal-law.github.io/israel/#/חוק-מוזאון-הכנסת/reading/359).
The amount comparison followed the last filter of a sum. In plain text
the line ended

> עד רגע התשלום (כולל) התקיים לגבי האדם והשטח התנאי ״בחירה״ אינו קטן מ־שקלים ערך

We moved the threshold into the heading for a sum or count with a
listed filter and a single literal or variable bound. Now the heading
ends with the comparison and the last item ends at the quoted choice.
The comparison link still points to the aggregate. The filter's
variables remain local to the list. Complex expressions on the right
remain outside this construction.

A fresh reader of the revised passage combined two separate qualifying
payments of 6 against a threshold of 10, and applied the choice cutoff
to each payment. The reader also noted that identical amounts at the
same instant might only count once. The book sums over distinct pairs
of time and amount. A payment identifier would be a modelling change
if two such payments must count separately. This check followed the
paired review. The initial twelve pairs did not test the new heading.

## Scope and checks

The [reader comparison](https://github.com/formal-law/reader/compare/132e9d1...20e379d)
uses the same published lawbook at `f65345ff6`. The first change affected
589 readings in 82 titles. The aggregate correction affected 135
readings in 76 titles, three already changed. Overall, **721 of 128,206
readings in 136 of 1,088 titles** changed. The time construction made
584 inclusive cutoffs explicit across 447 readings. No law-specific
phrases or identifiers were added to the grammar.

We compared the two exports using the text and ordered links in
`review_readings.py`. The law hashes, declaration names, lines, kinds
and ordered section and declaration links were unchanged. Synthetic
examples in `check-cutoffs.mjs`, `check-attributes.mjs` and
`check-count-lists.mjs` vary bounds, participant order, negation,
extra conditions, legal effects, list scope and comparator placement.
These checks cannot validate the choice of words for a legal concept.

The wording work also revealed a separate defect. In the published
model a later letter could start another resignation after a previous
resignation had already ended the same term. The
[draft correction](https://github.com/formal-law/israel/blob/47c3c68c1/tests/il2000352/REVIEW.md)
keeps inquiry, writing, receipt and effect distinct. Its tests cover
withdrawal, overlapping notices, a competing end and a new term.
It treats other endings recorded only by date as effective from the
start of that day. The public lawbook still has the earlier rules.
