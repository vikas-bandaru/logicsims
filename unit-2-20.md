# LogicSims Units 2-20, Badges and Snaps

## How every unit works (same as Units 0-1)
Opening loop (Play, Notice, Predict, Name, Derive), then 3 steps with a quick check after each (70% new, 30% review), then Assemble with one distractor card, then Test, then the Checkpoint. The steps, test cases and answers stay the same for every age. Only the story, the step card's wording and the size of the numbers change.

Story columns: **K** = kids (up to 15), **Y** = young learners (16-24), **A** = adults (25+).

---

## Stage A: Decide
**U2 Bigger of Two** (Comparator scale, skill: compare)
Steps: 1. Take both numbers. 2. Ask: is the first bigger than the second? 3. Yes means the first wins; no means the second wins.
K: who scored more runs in the gully match. Y: which recharge plan gives more data. A: which job offer pays more a month.

**U3 Biggest of Three** (Comparator, skill: reuse)
Steps: 1. Take three numbers. 2. Keep the bigger of the first two as the champion. 3. Compare the champion with the third; the bigger one wins.
K: whose kite flew highest. Y: best of three internal marks. A: the cheapest of three plumber quotes (flip it to smallest; same steps).

**U4 Grade from Marks** (Sorting gates, skill: ranges, edge cases)
Steps: 1. Take the marks. 2. Check the highest gate first. 3. Move down the gates until one fits; that gate is the grade.
Edges: exactly on a line (40, 60), 0, 100, and over 100 (invalid). Also bring back U2's tie.
K: gold, silver or bronze stars. Y: CGPA to distinction or first class. A: electricity bill or tax slabs.

**Mix A, "Canteen Captain":** even/odd, bigger and grades in one story.

---

## Stage B: Repeat and track
**U5 Sum 1 to N** (Counter jar, skill: repeat, track, first trace table)
Steps: 1. Start the jar at 0. 2. For each number from 1 to N, add it to the jar. 3. When the numbers run out, read the jar.
K: save ₹1 on day 1, ₹2 on day 2, and so on. Y: a 30-day savings challenge. A: a step-up monthly savings plan.

**U6 Sum of a List** (Counter jar)
Same steps, with "each item in the list" in place of 1 to N.
K: runs in an over (calls back to Unit 0). Y: a week's UPI spends. A: a grocery bill.

**U7 Count Passes** (jar plus gate, skill: decide inside repeat)
Steps: 1. Start the count at 0. 2. For each mark, if it's at the pass line or above, add 1. 3. Read the count.
K: friends who got 5+ stars. Y: days you made the class. A: days you hit your step goal.

**U8 Average** (skill: reuse U6 plus counting)
Steps: 1. Add them up. 2. Count them. 3. Divide the total by the count.
Edge: an empty list says "No data yet", not an error.
K: average runs per match. Y: attendance %. A: average monthly power bill.

**U9 Largest in a List** (Line-up)
Steps: 1. Make the first one the champion. 2. For each next one, if it's bigger, it becomes the champion. 3. At the end, the champion is the answer.
Edges: all equal; only one item.
K: tallest in the class line. Y: class test topper. A: highest expense this month.

**U10 Second Largest** (Line-up, skill: track two values)
Steps: 1. Keep a champion and a runner-up. 2. A new champion pushes the old one down to runner-up. 3. A value between them becomes the new runner-up.
Edges: ties; fewer than two different values.
K: silver medal on sports day. Y: second-highest placement package. A: the backup vendor quote.

**Mix B, "Sports Day Report":** the total, count, average and top two for one event.

---

## Stage C: Search and digits
**U11 Is X in the List?** (Scanner, skill: stop early)
Steps: 1. Look at items one by one. 2. If one matches, say Found and stop. 3. If the list ends, say Not found.
K: is my name on the picnic list. Y: is my roll number in the results. A: did this payment show up on the statement.

**U12 Position of the First X** (Scanner)
Steps: 1. Start the position at 1. 2. Move along, adding 1 each step. 3. At the first match, report the position; at the end, report "not there".
K: which bus seat Ravi is in. Y: your rank in the merit list. A: which day the salary came in.

**U13 Count or Reverse Digits** (Splitter, skill: break a number apart)
Steps: 1. Peel off the last digit. 2. Drop it from the number. 3. Repeat until nothing is left.
K: flip a lock code. Y: check that an OTP has 6 digits. A: check that a phone number has 10 digits.

**U14 Palindrome** (skill: reuse U13 plus compare)
Steps: 1. Reverse it. 2. Compare it with the original. 3. Same means palindrome.
Edges: a single digit; a trailing zero (10).
K: 121, MADAM, MALAYALAM. Y: palindrome dates like 22-02-2022. A: vanity number plates.

**U15 FizzBuzz** (Sorting gates plus Splitter, skill: gate order matters)
Steps: 1. For each number from 1 to N. 2. Check "both 3 and 5" first, then 3, then 5. 3. Otherwise, say the number.
The big lesson: put "both" last and the sim never claps twice.
K: clap on 3s, stomp on 5s, both on 15s. Y: gym every 3rd day, laundry every 5th. A: bills every 3 months, renewals every 5.

**Mix C, "Detective Day":** find, locate and check a code.

---

## Stage D: Combine
**U16 Is N Prime?** (Splitter, skill: try and stop)
Steps: 1. Try dividing by 2, 3, 4 and so on, below N. 2. If any divides evenly, it's not prime; stop. 3. If none does, it's prime.
Edges: 1 and 2. Later upgrade: stop at the square root.
K: sweets that only make one long row, never a rectangle. Y: equal rows of seats for a fest. A: packing items into equal boxes.

**U17 Primes up to N** (skill: a loop around a reused unit)
Steps: 1. For each number from 2 to N. 2. Run U16's steps on it. 3. Keep the primes.
K: a prime treasure map from 1 to 50. Y: a coded-locker puzzle. A: a number-lock challenge.

**U18 Tally Votes** (many Counter jars)
Steps: 1. One jar per choice. 2. Drop each vote into its jar. 3. Find the fullest jar (reuses U9); a tie shows a tie.
K: class monitor election. Y: fest theme poll. A: society vote or team-lunch poll.

**U19 Remove Duplicates** (Scanner plus a new list)
Steps: 1. Start an empty "seen" list. 2. For each item, add it only if it isn't already in seen (reuses U11). 3. The seen list is the answer.
K: duplicate stickers. Y: merging two contact lists. A: double entries in an expense sheet.

**U20 Capstone, Report Card**
Uses total, average, grade gates, top scorer, pass count and search in one story.
K: a report card for 5 friends. Y: a semester result summary. A: a monthly household budget (total, daily average, biggest expense, categories over limit).

---

## Badges (reward thinking, never speed)
**Skill badges (one per thinking skill):** Restater, Sorter (in/out), Slow and Sure (by hand), Decider, Repeater, Tracker, Builder (assemble), Tracer, Edge Explorer, Reuser.
**Stage badges:** Decision Maker (A), Loop Master (B), Detective (C), Logic Architect (D), plus a Capstone Graduate certificate.
**Habit badges:** 3-day, 7-day and 30-day snap streaks, and Weekend Wonder.
**Mindset badges (the heart of your philosophy):**
- Brave Guesser: predicted before the sim ran, even when wrong.
- Comeback: got it right after a replay.
- Bug Hunter: fixed a wrong step order.
- Steps Don't Lie: proved a false claim wrong (like Banu's 13).
- Teacher: explained a step in their own words.

Names by age: kids keep the playful names. Young learners get the same badges with crisp names (Edge Explorer becomes Edge Case Hunter). Adults get quiet milestone names (Tracker becomes Variable Tracking).

---

## Daily Curiosity Snaps for kids (30)
Rotate six types: Predict, Extra detail, Order the steps, Spot the bug, Which door, Wonder. Each snap reuses an unlocked unit, so it doubles as spaced review.
1. 14 laddoos: fair share or one left? (U1)
2. 3 friends, 7 bananas: does someone miss out?
3. "Ria, in a blue cap, scored 6 and 4." Which detail doesn't matter?
4. Order: open the box, pair up, check what's left.
5. Bug: "Decide, then pair up." What goes wrong?
6. Rohit 48, Virat 52: who goes through the bigger door? (U2)
7. Both scored 30: what should the scale do?
8. Three kites at 12 m, 9 m and 15 m: which wins, and how many comparisons did you need? (U3)
9. 59 marks: silver or bronze if silver starts at 60? (U4)
10. Exactly 60: which gate?
11. Save ₹1, ₹2, ₹3 a day: will you pass ₹10 by day 4? (U5)
12. Jar shows 0, then 4 and 6 drop in: what does it read?
13. 6 friends, 4 got 5+ stars: what does the count jar say? (U7)
14. Average of 10, 10 and 10, without adding? (U8)
15. Class line 120, 135, 128: when does the champion change? (U9)
16. Two tallest are both 135: who gets silver? (U10)
17. Is "Aarav" on the list? When can you stop looking? (U11)
18. Ravi is the 3rd name: what if he's also 7th?
19. Flip 123: what comes out? (U13)
20. Is 1221 a magic mirror number? (U14)
21. Clap game: what do you do on 9? On 10? On 15? (U15)
22. Bug: checking 3 before "both". What happens at 15?
23. Can 7 sweets make a rectangle? (U16)
24. 9 sweets: rectangle or one row?
25. Votes: Dosa 3, Idli 3, Puri 2. Who wins? (U18)
26. Album: star, moon, star, sun. How many unique stickers? (U19)
27. Wonder: why does a calculator never get tired of repeating?
28. Wonder: how does a phone know your PIN is wrong?
29. Wonder: how does a cricket app know the top scorer?
30. Wonder: how does a lift decide which floor to go to first?

---

## Same steps, three ages
| Layer | Kids (up to 15) | Young (16-24) | Adults (25+) |
|---|---|---|---|
| Story | home, school, festivals, cricket | college, hostel, placements, phone plans | work, bills, EMIs, family budget |
| Step card wording (Unit 1) | "Pair them up, two at a time." | "Split into pairs. Anything left over?" | "Divide by 2 and check the remainder." |
| Numbers | up to 20, every item visible | up to 1,000 | real amounts, including decimals |
| Sim visuals | objects first, numbers after | objects and numbers together | numbers first; tap to see objects |
| Hints | one picture hint, always on | on request | on request, plus "why this matters at work" |
| Extra view | none | an optional flowchart | an optional flowchart and a "how a computer does it" line |
| Tone | playful, characters | peer-like, quick | respectful, practical |

Rule: test cases and answers never change between ages, so one question bank serves all three.

**App note:** the U2 card shows "Skill: Comparator Scale". That's the engine, so the skill should read "Compare".