export type DailySnapType =
  | 'Predict'
  | 'Extra detail'
  | 'Order the steps'
  | 'Spot the bug'
  | 'Which door'
  | 'Wonder';

export interface DailySnap {
  id: string;
  unitId: string;
  type: DailySnapType;
  prompt: string;
  options: string[];
  correctOption: string;
  revealText: string;
}

export const DAILY_SNAPS: DailySnap[] = [
  {
    id: 'snap-01',
    unitId: 'unit-01',
    type: 'Predict',
    prompt:
      'Anu & Banu found a box of 14 laddoos. Will it share fairly (Even) or leave 1 behind (Odd)?',
    options: ['Even', 'Odd'],
    correctOption: 'Even',
    revealText: '🟠 14 makes 7 clean pairs with 0 left over → Even!',
  },
  {
    id: 'snap-02',
    unitId: 'unit-01',
    type: 'Predict',
    prompt:
      '3 friends have 7 bananas to share one by one. Does someone miss out?',
    options: ['Yes, 1 left over', 'No, all equal'],
    correctOption: 'Yes, 1 left over',
    revealText: '🍌 2 each uses 6 bananas, and 1 banana is left over!',
  },
  {
    id: 'snap-03',
    unitId: 'unit-00',
    type: 'Extra detail',
    prompt:
      '"Ria, wearing a blue cap, scored 6 and 4 runs." Which detail is NOT needed to find her total?',
    options: ['Blue cap', '6 and 4 runs'],
    correctOption: 'Blue cap',
    revealText: '🧢 Her blue cap does not change the score — only 6 and 4 are inputs!',
  },
  {
    id: 'snap-04',
    unitId: 'unit-01',
    type: 'Order the steps',
    prompt:
      'Which step comes FIRST when checking if a box of laddoos is Even or Odd?',
    options: ['Open & count the box', 'Check what is left over'],
    correctOption: 'Open & count the box',
    revealText: '📦 Input comes first: open the box, pair them up, then check what is left!',
  },
  {
    id: 'snap-05',
    unitId: 'unit-01',
    type: 'Spot the bug',
    prompt:
      'Bug hunt! "Decide Even/Odd, then pair up the laddoos." What goes wrong?',
    options: ['You guessed before pairing', 'Nothing goes wrong'],
    correctOption: 'You guessed before pairing',
    revealText: '🐛 You cannot know if 1 is left over until you pair them up first!',
  },
  {
    id: 'snap-27',
    unitId: 'any',
    type: 'Wonder',
    prompt: 'Wonder: why does a calculator never get tired of repeating?',
    options: ['It follows clear steps every time', 'It memorises every answer'],
    correctOption: 'It follows clear steps every time',
    revealText: '🔁 Once steps are clear, a machine can repeat them forever without getting bored!',
  },
  {
    id: 'snap-28',
    unitId: 'any',
    type: 'Wonder',
    prompt: 'Wonder: how does a phone know your PIN is wrong?',
    options: ['It compares your digits with saved digits', 'It guesses randomly'],
    correctOption: 'It compares your digits with saved digits',
    revealText: '🔐 Just like a decision gate: match → unlock, mismatch → try again!',
  },
  {
    id: 'snap-29',
    unitId: 'any',
    type: 'Wonder',
    prompt: 'Wonder: how does a cricket app know the top scorer?',
    options: ['It compares scores & keeps the biggest', 'It picks the first player'],
    correctOption: 'It compares scores & keeps the biggest',
    revealText: '🏏 It checks each score one by one and remembers the current champion!',
  },
  {
    id: 'snap-30',
    unitId: 'any',
    type: 'Wonder',
    prompt: 'Wonder: how does a lift decide which floor to go to first?',
    options: ['It checks which floor is next on its path', 'It always goes to the top floor'],
    correctOption: 'It checks which floor is next on its path',
    revealText: '🛗 Simple rules in order: check direction, then stop at matching floors!',
  },
];

export function getEligibleDailySnaps(completedUnits: string[]): DailySnap[] {
  return DAILY_SNAPS.filter(
    (s) =>
      s.unitId === 'any' ||
      s.unitId === 'unit-00' ||
      s.unitId === 'unit-01' ||
      completedUnits.includes(s.unitId),
  );
}

export function getDailySnapForDate(
  dateKey: string,
  completedUnits: string[],
  offset = 0,
): DailySnap {
  const pool = getEligibleDailySnaps(completedUnits);
  // Deterministic date hash so each local calendar day rotates to a fresh snap
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const idx = (hash + offset) % pool.length;
  return pool[idx];
}