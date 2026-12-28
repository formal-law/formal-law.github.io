# When a list returns to the original person or date

A rule about the end of a trustee's service has three different instants.
The first ground mentions delivery and the start of service. The next
one just lists two conditions. Which instant do they concern?

In [trusts line 170](https://formal-law.github.io/israel/#/חוק-הנאמנות/reading/170) the list used to read

> מתקיימים כל אלה
> * סיום אחר
> * מכהן עד

It now reads

> מתקיימים כל אלה לעניין המסגרת, האדם ורגע הייחוס
> * סיום אחר
> * מכהן עד

The second heading points back to the reference instant. It adds no
new condition. The two labels are still terse. Follow their links to
inspect the definitions and inputs.

The [reader change](https://github.com/formal-law/reader/commit/132e9d1)
affects 33 of 128,206 readings in 28 titles compared with
[the previous site](https://github.com/formal-law/formal-law.github.io/blob/7712e10/release.json).
Both use the [same lawbook](https://github.com/formal-law/lawbook-israel/tree/f65345ff6de5b8cfde4283985789f1cadabbddba).
In every changed reading the difference is an insertion in one list
heading. The ordered declaration links, references to the text, kind
of reading, source line and book contents match. The
[draft study](https://github.com/formal-law/israel/blob/revision/primary/inventory/questions/alternatives.md)
asks a separate question about what the formal rules can distinguish.

## How much to repeat

Keep the first list short. After an alternative changes the fields,
check whether its last condition already uses all the original fields
in order. A final choice must do so on every branch. Otherwise, repeat
the fields on the following lists that use them all. Keep adjacent
lists parallel. For example, in [il2000504 line 789](https://formal-law.github.io/israel/#/חוק-הפיקוח-על-שירותים-פיננסיים-ייעוץ-שיווק-ומערכת-סליקה-פנסיוניים/reading/789) one alternative introduces
a second party. The next list refers to the original party and event.

This applies to lists of bare positive conditions on the same ordered
fields. A repeated type, local witness, constant, polarity change or
different order in that list rules out this shortcut. It uses the
existing checks for recognizable types and the identity of each
argument. A table and a rule with a separate coverage condition retain
their existing layout.

## What the comparisons showed

These were blind preferences by language models. Each pair went to two
readers in independently shuffled sets with the two versions randomly
assigned to sides. They judged clarity, repetition and apparent meaning.
These are small samples. They tell us little about the reading speed or
preferences of Hebrew speakers. No lawyer has checked the examples.

* Repeating the fields even at the beginning changed 100 released
  readings. The first sample used 23 released examples and one draft.
  Of ten examples where the first change came immediately after the
  opening, nine had two votes for the shorter wording. For fourteen
  later changes, ten had two votes for repeating the fields, three split
  and one had two votes for the shorter wording.
* Repeating only when returning to the heading after a different
  selection of fields changed 41 released readings. In a fresh sample
  of twelve, both readers preferred the reminder in eight, the shorter
  wording in three and split on one. In a separate draft example one
  order expressly concerned a particular document and detail. A second
  order had the same arguments but kept a bare list. Both readers
  noticed the difference in emphasis.
* The final rule keeps parallel lists together and skips the reminder
  when the previous ground has already restored the fields in order.
  All fourteen changed released definitions outside the earlier samples
  went to two new readers. Both preferred the reminder in nine and the
  original in three. They split on two and reported no clear change of
  meaning. The shorter version can still work better when the subject
  is obvious from the words themselves.

## Final comparison set

The links follow the live site. Use the two renderer revisions for an
exact comparison. One title can have several definitions in the study.
The selections were disjoint by definition. Some titles recur.

| Reading | Preference | Fields restored |
| --- | --- | --- |
| [trusts line 149](https://formal-law.github.io/israel/#/חוק-הנאמנות/reading/149) | Both prefer reminder | לעניין המסגרת, האדם ורגע הייחוס |
| [trusts line 170](https://formal-law.github.io/israel/#/חוק-הנאמנות/reading/170) | Both prefer reminder | לעניין המסגרת, האדם ורגע הייחוס |
| [ombudsman line 473](https://formal-law.github.io/israel/#/חוק-הרשויות-המקומיות-ממונה-על-תלונות-הציבור/reading/473) | Both prefer reminder | לעניין החומר, הגוף והרגע |
| [il2000440 line 680](https://formal-law.github.io/israel/#/חוק-הנפט/reading/680) | Both prefer reminder | לעניין האדם, הקרקע ויום הייחוס |
| [il2064029 line 18](https://formal-law.github.io/israel/#/חוק-קרן-קיימת-לישראל-תחולת-דיני-המס-והוראת-שעה/reading/18) | Both prefer shorter | לעניין הגוף והתאריך |
| [il2001186 line 409](https://formal-law.github.io/israel/#/חוק-רואי-חשבון/reading/409) | Both prefer shorter | לעניין האדם והמועד |
| [il2001091 line 87](https://formal-law.github.io/israel/#/חוק-מקרקעי-ישראל/reading/87) | Both prefer reminder | לעניין העסקה והמועד |
| [il2000172 line 416](https://formal-law.github.io/israel/#/חוק-האזרחים-הוותיקים/reading/416) | Split | לעניין האדם, הדירה והתאריך |
| [il2000706 line 195](https://formal-law.github.io/israel/#/חוק-כלי-הירייה/reading/195) | Both prefer reminder | לעניין האדם, הכלי ויום הייחוס |
| [il2000479 line 698](https://formal-law.github.io/israel/#/חוק-העונשין/reading/698) | Both prefer shorter | לעניין האדם והמעשה |
| [il2000504 line 789](https://formal-law.github.io/israel/#/חוק-הפיקוח-על-שירותים-פיננסיים-ייעוץ-שיווק-ומערכת-סליקה-פנסיוניים/reading/789) | Both prefer reminder | לעניין גורם א׳ והאירוע |
| [il2007081 line 424](https://formal-law.github.io/israel/#/חוק-הפיקוח-על-שירותים-פיננסיים-שירותים-פיננסיים-מוסדרים/reading/424) | Both prefer reminder | לעניין הגורם והתאריך |
| [il2000613 line 2714](https://formal-law.github.io/israel/#/חוק-התכנון-והבנייה/reading/2714) | Split | לעניין התכנית והמקרקעין |
| [il2001104 line 713](https://formal-law.github.io/israel/#/חוק-ניירות-ערך/reading/713) | Both prefer reminder | לעניין הצד וההצעה |
