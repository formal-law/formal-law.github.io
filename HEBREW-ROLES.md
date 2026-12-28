# When two people have the same type

In a rule about a couple, the first person can be the applicant in one
alternative and the respondent in the next. The [shared Hebrew
renderer](https://github.com/formal-law/reader/tree/07b1bfa/register)
now shows an input's role next to its argument when the role is explicit
and a letter alone would obscure the distinction. The letter still
identifies the same person elsewhere in that rule.

The [previous wording](https://github.com/formal-law/formal-law.github.io/blob/888b5b3/release.json)
and this one read [the same book](https://github.com/formal-law/lawbook-israel/tree/f65345ff6de5b8cfde4283985789f1cadabbddba).
**299 of 128,206 readings changed in 88 titles**. In 246 of those
readings there are more explicit position labels. Other changes include
construct phrases, possible roles and the grouping of compound field names.

The [formal participant study](https://github.com/formal-law/israel/blob/revision/primary/inventory/questions/roles.md)
has a different aim. It checks what the rules themselves can distinguish.
Changes on the revision branch have no effect here until the lawbook is
released. Language models produced and reviewed both studies. No lawyer
has verified the readings or the rules.

### [Which partner applied?](https://formal-law.github.io/israel/#/חוק-שיפוט-בענייני-התרת-נישואין-מקרים-מיוחדים-וסמכות-בין-לאומית/reading/43)

Earlier

> זוג · הבקשה, אדם א׳ ואדם ב׳

Revised

> זוג · הבקשה, מבקש – אדם א׳ ומשיב – אדם ב׳

The letters alone identify two people. Now the reader can follow the
applicant and respondent through each call, even when they exchange places. [Inspect the rule](https://formal-law.github.io/israel/#/חוק-שיפוט-בענייני-התרת-נישואין-מקרים-מיוחדים-וסמכות-בין-לאומית/code/43).

### [Employer first](https://formal-law.github.io/israel/#/חוק-שירות-התעסוקה/reading/1193)

Earlier

> ימי העסקה תוך הפרה · אדם ג׳, אדם ק׳ וכמות כ׳

Revised

> ימי העסקה תוך הפרה · מעסיק – אדם ג׳, עובד – אדם ק׳ וכמות כ׳

This condition counts days of employment. Its first person is the employer. [Inspect the rule](https://formal-law.github.io/israel/#/חוק-שירות-התעסוקה/code/1193).

### [Employee first](https://formal-law.github.io/israel/#/חוק-ההתייעלות-הכלכלית-תיקוני-חקיקה-ליישום-התכנית-הכלכלית-לשנים-2009-ו-2010/reading/1201)

Earlier

> עובד בספטמבר 2009 · אדם ע׳ ואדם מ׳

Revised

> עובד בספטמבר 2009 · עובד – אדם ע׳ ומעביד – אדם מ׳

This condition about September 2009 puts the worker first. Inferring
the order from the employment topic would reverse one of these examples. [Inspect the rule](https://formal-law.github.io/israel/#/חוק-ההתייעלות-הכלכלית-תיקוני-חקיקה-ליישום-התכנית-הכלכלית-לשנים-2009-ו-2010/code/1201).

### [A negative condition](https://formal-law.github.io/israel/#/פקודת-מס-הכנסה/reading/10702)

Earlier

> התנאי ״מסדב ניכה״ אינו מתקיים · צד א׳, צד ב׳, הפריט והתאריך

Revised

> התנאי ״מסדב ניכה״ אינו מתקיים · משלם – צד א׳, מקבל – צד ב׳, הפריט והתאריך

Here the payer and recipient are fields of a test that fails. Their
presence in the list does not imply that the deduction took place. [Inspect the rule](https://formal-law.github.io/israel/#/פקודת-מס-הכנסה/code/10702).

### [When the roles remain unknown](https://formal-law.github.io/israel/#/פקודת-הסחורות-הנטרפות-ודמי-הצלה/reading/317)

Both versions

> דמי הצלה הוגנים כולל הוצאות כדין · אדם ב׳, אדם א׳, הנכס והמועד

Neither the two fields nor the local names say who owes whom salvage
pay. The text remains unchanged. Better evidence belongs in the model. [Inspect the rule](https://formal-law.github.io/israel/#/פקודת-הסחורות-הנטרפות-ודמי-הצלה/code/317).

## How the wording was tested

The question was whether someone could name both positions in a marked
condition, in order, and say whether the test was negated. It did not ask
which participant ultimately wins a case.

* In development, three readers each compared six different short
  examples. In all 18 they preferred the role before the reference over
  either a bare list or a role in parentheses after it.
* The next exercise used entire readings. Four readers saw a mixture of
  versions without version labels. Each item went to two readers, with
  one version apiece. In each of the 19 changed conditions the reader of
  the new version recovered both declared positions. Both readers caught
  the one negation. The earlier readers often left roles unknown, though
  context sometimes led to a correct inference. No numerical accuracy
  comparison was made for those inferences.
* Four unchanged conditions with two lettered people served as controls.
  Some roles could be inferred, others remained unclear. The exercise
  checks the selected field positions against declarations. The facts,
  the meaning of a complete sentence and the lawfulness of a decision
  would require separate checks.

## Validation set

Partition titles by the SHA-256 of `positions/` followed by the exact
folder name in UTF-8. Read the digest as a big-endian integer modulo ten.
Development used zero to five. This exercise used seven to nine. The
partition is specific to this study. Other wording studies may have seen
the same titles.

Take one eligible reading per title from the first position-label trial.
Prefer a negative labelled condition, then a shorter reading and the lower
rule line number. The selected line must have two position labels. The
control readings have at most 450 characters and a list with two distinct
lettered people. The table fixes the selection. The marked lines still
match the final export. Links track the live site. Compare the linked
call with its declaration in Code. The [earlier study](HEBREW-TIME.md)
explains how to compare exports.

| Item | Reader ID | Definition | Marked condition in the final export |
| --- | --- | --- | --- |
| R01 | il2000444 | [Line 142](https://formal-law.github.io/israel/#/חוק-הסדרים-במגזר-החקלאי-המשפחתי/reading/142) | יש גורם נ׳ כך שמתקיים התנאי ״חוב של״ · החוב, חייב – גורם ג׳ ונושה – גורם נ׳ |
| R02 | il2000944 | [Line 10702](https://formal-law.github.io/israel/#/פקודת-מס-הכנסה/reading/10702) | התנאי ״מסדב ניכה״ אינו מתקיים · משלם – צד א׳, מקבל – צד ב׳, הפריט והתאריך |
| R03 (control) | il2080919 | [Line 50](https://formal-law.github.io/israel/#/דבר-המלך-הגנה/reading/50) | כרוז מסירה · אדם א׳, אדם ב׳, הכרוז ותאריך י׳ |
| R04 | contractor | [Line 438](https://formal-law.github.io/israel/#/חוק-חוזה-קבלנות/reading/438) | הגיע לתשלום · החוב, החוזה, חייב – אדם מ׳, נושה – אדם ק׳ והתאריך |
| R05 (control) | il2070159 | [Line 77](https://formal-law.github.io/israel/#/פקודת-חסינויות-האומות-המאוחדות/reading/77) | ״סוכן יועץ או עורך דינו״ · אדם א׳ ואדם ב׳ |
| R06 | il2206732 | [Line 506](https://formal-law.github.io/israel/#/חוק-הסדרת-העיסוק-בשירותי-תשלום-וייזום-תשלום/reading/506) | צדדים להעברה · ההעברה, מעביר – גוף מ׳ ונעבר – גוף נ׳ |
| R07 | il2001403 | [Line 1193](https://formal-law.github.io/israel/#/חוק-שירות-התעסוקה/reading/1193) | ימי העסקה תוך הפרה · מעסיק – אדם ג׳, עובד – אדם ק׳ וכמות כ׳ |
| R08 | il2000265 | [Line 51](https://formal-law.github.io/israel/#/הסדרים-התשנו/reading/51) | הוצאות חריגות גבוהות במיוחד בשל טיפול רפואי · מחזיק – אדם א׳, מטופל – אדם מ׳ והשנה |
| R09 | il2000452 | [Line 441](https://formal-law.github.io/israel/#/חוק-הסדרת-העיסוק-בייצוג-על-ידי-יועצי-מס/reading/441) | יש אדם ב׳ כך שמתקיים התנאי ״העסקה אסורה״ · מעסיק – אדם א׳, עובד – אדם ב׳ והתאריך |
| R10 | il2000626 | [Line 1235](https://formal-law.github.io/israel/#/חוק-התקנים/reading/1235) | העברה בין עוסקים · ההעברה, מוסר – אדם א׳, מקבל – אדם ב׳, המצרך והתאריך |
| R11 (control) | il2001108 | [Line 260](https://formal-law.github.io/israel/#/חוק-נכסי-גרמנים/reading/260) | ״דרישת מסמכים או מידע״ · אדם ב׳, אדם א׳, הנכס, המסמך ומועד ז׳ |
| R12 | il2000468 | [Line 105](https://formal-law.github.io/israel/#/חוק-הספנות-כלי-שיט/reading/105) | ״מנהל רכושו או עיזבונו״ · מנהל – אדם א׳ ובעלים – אדם ב׳ |
| R13 | il2000262 | [Line 265](https://formal-law.github.io/israel/#/חוק-הסדרים-במשק-המדינה-תיקוני-חקיקה-להשגת-יעדי-התקציב-1992/reading/265) | יש קשר כך שמתקיים התנאי ״ילדו של״ · ילד – אדם י׳, מחזיק – אדם א׳ והקשר |
| R14 | il2001236 | [Line 74](https://formal-law.github.io/israel/#/חוק-שיקום-מתמודדי-נפש-בקהילה/reading/74) | הגיש לוועדה · פונה – אדם פ׳, הוועדה, מקבל – אדם א׳ והבקשה |
| R15 | il2000055 | [Line 1117](https://formal-law.github.io/israel/#/חוק-אוויר-נקי/reading/1117) | ניתנה הוראה · נותן – אדם נ׳, נמען – אדם ב׳, הוראה אישית ותאריך ק׳ |
| R16 | il2000279 | [Line 1201](https://formal-law.github.io/israel/#/חוק-ההתייעלות-הכלכלית-תיקוני-חקיקה-ליישום-התכנית-הכלכלית-לשנים-2009-ו-2010/reading/1201) | עובד בספטמבר 2009 · עובד – אדם ע׳ ומעביד – אדם מ׳ |
| R17 | il2000603 | [Line 298](https://formal-law.github.io/israel/#/חוק-התאגידים-הביטחוניים-הגנה-על-אינטרסים-ביטחוניים/reading/298) | יש גורם ת׳ כך שמתקיים התנאי ״בקשה של״ · הבקשה, מבקש – גורם ל׳ ותאגיד – גורם ת׳ |
| R18 (control) | il2000897 | [Line 317](https://formal-law.github.io/israel/#/פקודת-הסחורות-הנטרפות-ודמי-הצלה/reading/317) | דמי הצלה הוגנים כולל הוצאות כדין · אדם ב׳, אדם א׳, הנכס והמועד |
| R19 | il2000465 | [Line 167](https://formal-law.github.io/israel/#/חוק-הספנות-הגבלת-אחריותם-של-בעלי-כלי-שיט/reading/167) | יש צירוף של אדם א׳ ואדם ב׳ כך שמתקיים התנאי ״תביעה״ · התביעה, תובע – אדם א׳, נתבע – אדם ב׳ והאירוע |
| R20 | il2001230 | [Line 43](https://formal-law.github.io/israel/#/חוק-שיפוט-בענייני-התרת-נישואין-מקרים-מיוחדים-וסמכות-בין-לאומית/reading/43) | זוג · הבקשה, מבקש – אדם א׳ ומשיב – אדם ב׳ |
| R21 | il2068051 | [Line 111](https://formal-law.github.io/israel/#/חוק-לצמצום-השימוש-במזומן/reading/111) | הכלל חל אם יש צירוף של אדם ק׳, עניין ותאריך כך שמתקיים התנאי ״שולם״ · המעשה, נותן – אדם א׳, מקבל – אדם ק׳, העניין והתאריך. |
| R22 | assignment | [Line 283](https://formal-law.github.io/israel/#/חוק-המחאת-חיובים/reading/283) | הודיע · מודיע – אדם א׳, נמען – אדם ח׳, ההמחאה והמועד |
| R23 | il2001124 | [Line 359](https://formal-law.github.io/israel/#/חוק-סוכני-המכס/reading/359) | מינה את העבריין לפקיד · ממנה – אדם א׳, פקיד – אדם פ׳ והעבירה |
