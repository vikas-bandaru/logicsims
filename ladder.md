## Thinking skills (one new per unit)
1. **Read & restate**: what's asked, and what kind of answer
2. **Inputs & output**
3. **Solve one example by hand**
4. **Decide**: a condition
5. **Repeat**: spot the step that repeats
6. **Track**: a changing value (total, count, best so far)
7. **Assemble**: order the derived steps
8. **Trace & test**: run a test case through the steps
9. **Edge cases**: empty, zero, ties, boundaries
10. **Reuse**: adapt the last unit's solution

## Unit shape (grows gradually)
Derive lessons → Practice → Assemble → Test cases → Edge cases → Checkpoint.
- Units 1–3: only Derive, Practice and a tiny Assemble
- Edge cases start lightly in Unit 4, full from Unit 8
- Tracing starts in Unit 5

## The ladder
**Stage A: one value, no repetition**
1. Even or odd? *(read, in/out, by hand)*
2. Bigger of two numbers *(+ decide)*
3. Biggest of three *(chained decisions)*
4. Grade from marks *(ranges; first edge case: exactly 40)*
- **Mix A**, e.g. "Is the bigger number even?"

**Stage B: repetition**
5. Sum of 1 to N *(+ repeat, track, trace)*
6. Sum of a list of marks *(same idea, over a list)*
7. Count passes *(repeat + decide)*
8. Average marks *(sum + count; empty list)*
9. Largest in a list *(best so far; extends 3)*
10. Second largest *(duplicates, ties)*
- **Mix B**

**Stage C: search & digits**
11. Is X in the list? *(stop early)*
12. Position of first X, or "not found"
13. Count or reverse digits *(repeat until 0)*
14. Palindrome *(reuses 13 + compare)*
15. FizzBuzz *(order of checks matters)*
- **Mix C**

**Stage D: combine**
16. Is N prime? *(stop early; edges 0, 1, 2)*
17. All primes up to N *(reuses 16)*
18. Tally votes *(frequency)*
19. Remove duplicates
20. **Capstone:** class report card *(sum, average, max, pass count, grades)*

## Staying language-agnostic
Plain-English step cards, flowcharts and trace tables. A "see it in Python, Java or JS" view can come much later, as an optional extra.