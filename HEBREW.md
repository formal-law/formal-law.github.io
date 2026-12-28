# Reading the Hebrew rules

The [follow-up study](HEBREW-TIME.md) examines roles, dates and longer conditions in the next build.

A reader should be able to tell **who is involved, which conditions go together and what each limit counts**. The unit of editing is a grammatical construction in the [shared renderer](https://github.com/formal-law/reader/tree/86278b9ad7272d73ed6227b8a46e1695300e9cc5/register). The renderer gets the parsed rule, its declarations and vocabulary. It needs no law identifier, section number or replacement paragraph.

This review compares the Hebrew in **Rules in words** with the [earlier Pages build](https://github.com/formal-law/formal-law.github.io/blob/03ccb4a57275ca020a931f0b81aafd1967132550/release.json). Both use [the same lawbook](https://github.com/formal-law/lawbook-israel/tree/f65345ff6de5b8cfde4283985789f1cadabbddba). The examples describe what the formal rules say. Language models wrote the rules and conducted the review. No lawyer reviewed them.

## What readers saw

The site presents 128,206 definitions from 1,088 titles. The exporter used the structured renderer for 128,153, the annotated planner for 20 and the explicit printer for 33 in both versions. The structured renderer often knows a participant's type but lacks a verb linking that participant to the condition. The usual result was a short name, a middle dot and a list in declaration order. A first mention could already have a definite article. Even a two-part alternative could open a new list. Sometimes the words after a list belonged to the number of qualifying people or dates several lines above.

Israel's [government language guide](https://harhayeda.gov.il/guides-digital-transformation/language-characterization-guide/) recommends simple wording, precise terms and clear structure. Here, shortening a phrase is useful only if the reader can still recover the participants, alternatives, negation and limits. In particular, a quoted test may itself contain the word “or”.

## Examples from the exported pages

The excerpts omit citation links. Follow a heading to see its surrounding conditions, then use the code link to check the model. The links track the deployed edition.

### [What does 12 limit?](https://formal-law.github.io/israel/#/חוק-הקצבאות-פיצוי-בעד-איחור-בתשלום/reading/116)

Previously the comparison appeared after the last item. Reading straight down the page suggested a chain of two bounds on individual months.

<div dir="rtl" lang="he">

מספר החודשים שלגביהם מתקיימים כל אלה:
<ul>
<li>חודש קודם לתביעה · התשלום וחודש א׳</li>
<li>חודש ח׳ אינו עולה על חודש א׳ אינו עולה על 12</li>
</ul>
</div>

Now the threshold finishes the introduction. The last item compares the two month variables. Equality is allowed.

<div dir="rtl" lang="he">

מספר החודשים שלגביהם מתקיימים כל התנאים הבאים אינו עולה על 12:
<ul>
<li>חודש קודם לתביעה · התשלום וחודש א׳</li>
<li>חודש ח׳ אינו עולה על חודש א׳</li>
</ul>
</div>

The same construction works for a count with a minimum or an exact value, and for a population that meets any of several tests. The inspector follows each comparison to its own expression even when the outer limit now appears first.

### [Which condition goes with which minister?](https://formal-law.github.io/israel/#/חוק-מחיקת-הרשעות/reading/45)

The second and third alternatives each contained another list. For example, the second read as follows.

<div dir="rtl" lang="he">

מתקיימים כל אלה:
<ul>
<li>השר הוא שר הפנים</li>
<li>לא הועברה הסמכות למשטרה באותו יום</li>
</ul>
</div>

Each short pair of complete assertions now occupies one item. The date requirement stays above all three alternatives.

<div dir="rtl" lang="he">
<ul>
<li>השר הוא שר המשפטים</li>
<li>השר הוא שר הפנים וכן לא הועברה הסמכות למשטרה באותו יום</li>
<li>השר הוא שר המשטרה וכן הועברה הסמכות למשטרה באותו יום</li>
</ul>
</div>

### [Whose status?](https://formal-law.github.io/israel/#/פקודת-רופאי-השיניים-נוסח-חדש/reading/194)

A comparison between a field and a named category used the abstract wording “there is no identity between”. If the noun lacks known grammatical agreement, a neutral value phrase now works for both a single category and a list.

| Earlier | Revised |
| --- | --- |
| אין זהות בין מעמד ישיבה לבין ״אחר״ | הערך של מעמד ישיבה אינו ״אחר״ |

The label of a role can differ in gender from the type of the participant. In a reporting rule, for example, the sender and recipient are both authorities. Replacing their names with “the authority” would hide the distinction. Agreement now follows the displayed role. An indefinite noun introduces a new participant, and later references can use the definite form.

### [Which two people?](https://formal-law.github.io/israel/#/חוק-המקרקעין/reading/1023)

| Earlier | Revised |
| --- | --- |
| כתב מינוי חתום · אדם א׳, אדם ב׳ והפעולה | כתב מינוי חתום · אדם א׳, אדם ב׳ והפעולה |
| הוצג לנציגות · הפעולה | ״הוצג לנציגות״ לגבי הפעולה |

The second test names the action it concerns. The first still gives two people in order. Neither reader could identify the principal and representative from the sentence. Giving the first person the active verb would invent a direction. A reusable solution needs declared roles or a reviewed argument frame.

## Scope of the changes

| Observable feature | Earlier | Revised |
| --- | ---: | ---: |
| Readings containing a middle-dot argument list | 95,655 | 69,913 |
| Middle-dot separators | 315,887 | 181,704 |
| Ordered lists | 252,689 | 248,408 |
| Structured readings containing an identifier call | 112,819 | 112,761 |

The wording or list structure changed in **79,786 readings across 1,086 titles**. The small change in the last row matters. Many more calls now read as a named test about a participant, yet they still rely on the name in the model. Counting these as fully understood verbs would overstate progress. More words can make a condition easier to follow, but a string of quoted labels can also become tedious.

## How the review worked

The split uses the SHA-256 of each law's UTF-8 directory name, interpreted as a big-endian integer modulo ten. All the rules in a title stay together. These sets cover the current edition only.

| Group | Titles | Use |
| --- | ---: | --- |
| 0–6 | 771 | Four editorial passes on headings, argument lists, agreement and logical scope, then development examples and counterexamples |
| 7 | 106 | Twenty targeted comparisons during revision. These exposed a limit stranded after a date comparison even after simpler count lists had been fixed. |
| 8 | 103 | Twenty changed readings from different titles, with no wording filter |
| 9 | 108 | Four changed readings each for counts, paired assertions, named alternatives, absence and value tests |

For the two comparison sets the script limits each reading to 650 characters including indentation. It ranks titles and lines separately, takes at most one pair per title, and varies the side containing the revision. Reviewers saw the indented texts with the source identities and revision labels removed. They chose the clearer reading, allowed ties for cosmetic changes and flagged misleading implications. A separate exercise gave two readers opposite versions of the same eight examples and asked them to reconstruct the rules without seeing the other version.

The first comparison gave 28 preferences for the revision, seven ties and five for the earlier text. Readers found long shared topics and near-identical alternatives hard to scan inline. They also missed a direct time link. The final renderer keeps these alternatives separate and retains the time link where the condition has no time adverb. Rerunning selection changed three examples and the wording of a fourth. A fresh reader judged these four and reread four unchanged examples. The table uses the original judgments for the 36 identical pairs. **These are development findings after feedback**, with one primary model judgment per pair. They cannot estimate how often human readers would prefer a version.

| Final panel | Revised | Tie | Earlier |
| --- | ---: | ---: | ---: |
| General changed readings | 11 | 7 | 2 |
| Targeted readings | 18 | 1 | 1 |

Both reconstruction readers recovered the three numerical limits on people, dates and months. The earlier reader explicitly had to infer which quantities the limits modified. Both readers left the two parties in the proxy example unresolved. The four overlapping editorial judgments included two shifts to a tie. The clearest remaining losses were an event whose time was easier to read next to the verb, a negated change of election that read more directly in its original form, and a list mixing two conventions for arguments.

### Repeating the exercise

Build the two reading archives using the [public build instructions](README.md#public-build) and the renderer pins in each manifest. Run the following command with both archives of the same lawbook edition.

```sh
python3 -B review_readings.py earlier.jsonl.gz revised.jsonl.gz review
```

Give each reviewer only their assigned numbered files. Keep `key.tsv` separate. A middle dot introduces participants in declaration order. Ask what each bound limits, what must hold together, whether absence means no qualifying individual exists, and which roles can actually be identified. Check the answers against the source calls. The script verifies source hashes, declaration lines, rendering modes and the sequence of link and citation targets. Those checks cannot determine whether a Hebrew reader will attach a phrase to the right person.

For the next pass, sample longer rules separately. Prioritize repeated fields with declared roles, event dates separated from their verbs, and lists mixing bare arguments with named tests. Include unchanged hard cases as well as changed readings. Reserve fresh titles for evaluation before selecting a new construction.
