# Which parts of the Hereby design should the register use?

Use [the design](https://github.com/formal-law/hereby/blob/main/docs/reading-design.md)
as a framework for editing the formal books and testing their readings.
Keep the register's current renderer. The part worth sharing first is
the binding between a declaration and its participants. A second Hereby
book is useful for testing rival policies. The date trial below gives
little reason to put a second evaluator in the publication path.

This assessment uses the experiment at
[41b7ee3](https://github.com/formal-law/hereby/tree/41b7ee3/experiments/planner),
the working proposal for a Hereby metalanguage and the Israeli book at
[f65345ff6](https://github.com/formal-law/lawbook-israel/tree/f65345ff6).
Language models did these trials. No lawyer or human reading panel
reviewed the results.

## What survives contact with an existing book?

Take the [written resignation rule](HEBREW-CUTOFFS.md) and its three
direct dependencies. The conclusion has two parameters, a term of
office and a date. Inside the post test the book asks whether there is
a person and a council. Nothing identifies a unique person as the
subject of the permission. A separate rule tests a letter to the minister.

* **Authoring.** Record the legal effect, its support in the source,
  and the roles a declaration can actually bind. If who wrote the
  letter can change the answer, the model must distinguish the writers.
  If an unidentified person is sufficient, use an impersonal expression.
  A category such as Permission alone cannot choose the subject.
* **Composition.** Link the visible argument at each call to the actual
  binding. Keep the election or appointment test and the exclusion of
  an ordinary end under one inclusive cutoff. Keep applicability on the
  reference day. Both choices follow from the definitions.
* **Review.** Change one fact or one participant and ask what the reader
  would decide. A parser can detect lost grouping, repeated witnesses
  and some ambiguous references. It shares the vocabulary's mistakes.
  A spelling or signature match alone cannot review an amended definition.

### How much local wording did the trial need?

We passed the intact structure from `law --lexicon lexicons/he.txt structure`
to the experimental planner. We asked a second planner with changed
bodies for every definition to read the printed sentences using the
same dictionary, following `reread.mjs`. Each of the four sentences
had one recovered normalized meaning in each run.

| Provisional local entries | Quoted condition labels left across four definitions |
| --- | ---: |
| None | 13 |
| 1 date, 4 nouns and 2 values | 13 |
| Those 7 plus 4 predicate entries | 6 |
| Those 7 plus 10 predicate entries | 0 |

The seven entries fixed noun agreement and made a raw date readable.
Four predicate entries removed every quoted label from the user's rule.
One of those phrases said only “the timing condition holds”. A reader
still had to open the definition to learn that appointment counts.
[The shared register change](HEBREW-CUTOFFS.md) exposes that distinction
without any local entries. Quoted labels remaining is a measure of
vocabulary use and tells us little about comprehension.

Three controls located gaps in the experiment.

1. Changing only the words for the constant “head” to “deputy head”
   passed the audit and the independent parse. The parser recovered
   the same constant. Review both the label and a case in which
   substituting the other post changes the outcome.
2. With a source quotation, an unspecified bearer and the default
   grammatical subject, the planner allowed the term itself to resign.
   The impersonal construction also passed. Adding a Permission category
   did not settle this. `words.mjs` stores the bearer and can default the
   subject to field one. Require a reviewed actor or a deliberate
   impersonal choice for such a construction.
3. In the custody example, binding the handover's item to the time
   field and the recipient to the actual recipient passed `borrow` in
   `contract.mjs`. The existing negative test also changes the recipient
   to a missing field. That alone causes a rejection. A shared sense needs
   to state what sorts can fill its roles. Check a wrong sort independently
   of missing, repeated and reversed fields.

## Can Hereby decide when two dates can share a phrase?

We tried the proposed `share_day` on six pairs of actual calls. In the
released Regional Councils rule structure, we selected the two calls
with one date argument each in each of the following definitions.
`readingIndex` in `lawbooks/reading.mjs` supplied the occurrence and the
target of that argument. Each distinct target became a different
binding. We supplied the intended temporal use by hand, using ByDay
for the first call at line 65 and OnDay for the other eleven mentions.

| Definition line | Pair | Same binding and use | Also adjacent positive tests in one conjunction |
| ---: | --- | --- | --- |
| 65 | Eligibility by the day, provision applicable on it | No | No |
| 67 | Writing and permission on the same day | Yes | Yes |
| 70 | Writing date and receipt date | No | No |
| 98 | Alternative findings on the same date | Yes | No |
| 287 | Two signature dates, identically spelled local names | No | No |
| 349 | Applicability in two different grounds | Yes | No |

The sketch tests the third column. The design assumes the planner
supplies the surrounding restriction in the fourth. The two positive
answers across boundaries are a warning about using the sketch alone.

For a compact reproduction, save this as `dates.law`. The mentions
are paired in row order. The table of adjacent positive tests is
supplied from the tree. The book makes no legal decision.

```text
type Mention = M0, M1, M2, M3, M4, M5, M6, M7, M8, M9, M10, M11
type Binding = D0, D1, D2, D3, D4, D5, D6, D7
type Reading = OnDay, ByDay
input date_role(site:Mention, variable:Binding, sense:Reading) closed
yes date_role(M0,D0,ByDay)
yes date_role(M1,D0,OnDay)
yes date_role(M2,D1,OnDay)
yes date_role(M3,D1,OnDay)
yes date_role(M4,D2,OnDay)
yes date_role(M5,D3,OnDay)
yes date_role(M6,D4,OnDay)
yes date_role(M7,D4,OnDay)
yes date_role(M8,D5,OnDay)
yes date_role(M9,D6,OnDay)
yes date_role(M10,D7,OnDay)
yes date_role(M11,D7,OnDay)
input adjacent_positive_conjuncts(left:Mention,right:Mention) closed
yes adjacent_positive_conjuncts(M0,M1)
yes adjacent_positive_conjuncts(M2,M3)
define share_day(left:Mention, right:Mention)
  under "Same date and same use" if some d:Binding (some r:Reading (date_role(left,d,r) and date_role(right,d,r)))

define can_share(left:Mention,right:Mention)
  under "Same direct positive sequence" if adjacent_positive_conjuncts(left,right) and share_day(left,right)
```

Run `law why dates.law 'can_share(M0,M1)'` and then try `M2,M3`.
Only the second pair qualifies. In a copy called `conflict.law`, add
`yes date_role(M0,D0,OnDay)` without removing the ByDay fact.
`law distinguish dates.law conflict.law 'can_share(M0,M1)'` reports
false versus true. An existential match accepts either supplied sense.
Reject conflicting and missing mappings before shortening. In a further
trial a check for two different senses on the same binding blocked that
pair and still admitted the second pair.

A direct comparison of binding and use gave the same six answers as
`share_day`. Both implementations need the exporter to resolve scope,
adjacency, polarity, binding identity and the sense of each occurrence.
Even the one eligible pair needs a Hebrew wording check. The useful
extra here was an executable counterexample to a looser policy. A
runtime dependency would be worth reconsidering if independent
publishers need to maintain the same substantial set of interacting
exceptions and obtain explanations for disputed decisions.

## What to try next

Use a fresh group of books with repeated actors. Freeze the shared
grammar. Review the existing roles, one reversed transaction, one
shared object and two dates per pattern before supplying words.
Then allow only local role bindings and vocabulary. Record the
author effort and which answers require a model change. Keep reviewed
words tied to the edition, ordered fields, category, units and
definition. On an uncertain match, show the explicit call with a link.

Compare full numbered conditions with the proposed prose. Ask readers
who acted, which date controls, which alternatives suffice and which
facts remain open. Preserve the same tests after copying as plain text.
The design's own Hebrew model-reader results give a stronger reason
to test numbering than to prefer fluent prose everywhere. Try this
with people before selecting a new default. A reversible rendering
that systematically gives the wrong actor still fails the task.
