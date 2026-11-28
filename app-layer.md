## Unit 0: "You already think like a programmer"
Open with no numbers on screen. Start from situations they've lived through, then reveal the math hiding in them.
- **Kids:** splitting a Dairy Milk fairly among friends, counting cricket runs, "How many sleeps till Diwali?"
- **Classic:** splitting a canteen bill on UPI, "Can I reach college by 9 if the bus is at 8:20?", the attendance-percentage panic
- **Grown-ups:** checking the Swiggy bill, EMI vs full payment, the salary hike math

**The message:** math rules are just shortcuts for decisions you already make. Every program is a decision written down. Each lesson ends with "You just did ___ (comparison / repetition / division)."

**For weak arithmetic:** small numbers first, a built-in hint ("split ₹120 among 3 → think 12 ÷ 3"), and never punish a slip on a calculation step. Score the *thinking*. The calculation can be checked by a tap.

## One problem, three skins (same logic, same answers)
| Logic | Kids | Classic | Grown-ups |
|---|---|---|---|
| Even or odd | Can we make pairs for a game? | Odd or even roll number in the exam seating? | Odd-even vehicle rule day? |
| Bigger of two | Who scored more runs? | Which recharge plan gives more data? | Which job offer pays more? |
| Grade ranges | Star stickers by marks | Board exam grade from marks | Income-tax slab |
| Sum of a list | Total pocket money for the week | Monthly canteen spend | Monthly expenses |
| Count with a condition | Days it rained in the holidays | Classes attended, toward 75% | Days you hit 10k steps |
| Average | Average runs per over | Semester average (SGPA-style) | Average monthly electricity bill |
| Largest / second largest | Tallest in the class line | Topper and runner-up | Highest and second-highest sale |
| Search | Find your name on the class list | Find your roll number in the results | Find a transaction in the bank statement |
| FizzBuzz | Clap on 3, stomp on 5 game | Bus pass discount rules | Offer rules: 3rd item free, 5th item 10% off |
| Prime check | Can sweets be put in equal rows? | Locker codes | Splitting a team into equal groups |
| Capstone | Sports day scoreboard | Class report card | Small shop's daily sales report |

## Design rules
- **Logic layer** (steps, test cases, edge cases) is fixed. **Story layer** (names, items, currency, places) is a swappable pack.
- Locale packs: India first (₹, cricket, UPI, festivals). Later the US, UK and others swap in, with the same lessons underneath.
- Edge cases come from the story too. For example: "What if nobody attended class that day?" is the empty list.
- Every unit opens with the real-life moment, and closes with "Here's how a computer would do it" as plain steps, never syntax.