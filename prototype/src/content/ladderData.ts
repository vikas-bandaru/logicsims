import { LadderNode } from '../core/schema';

export const LADDER_NODES: LadderNode[] = [
  { id: 'unit-00', number: 0, title: 'You Already Think Like a Coder', skillLabel: 'Read, In/Out, By Hand', stage: 'intro', implemented: true },
  { id: 'unit-01', number: 1, title: 'Even or Odd?', skillLabel: 'Decide', stage: 'A', implemented: true },
  { id: 'unit-02', number: 2, title: 'Bigger of Two Numbers', skillLabel: 'Comparator Scale', stage: 'A', implemented: false },
  { id: 'unit-03', number: 3, title: 'Biggest of Three', skillLabel: 'Chained Decisions', stage: 'A', implemented: false },
  { id: 'unit-04', number: 4, title: 'Grade from Marks', skillLabel: 'Ranges & Edge Cases', stage: 'A', implemented: false },
  { id: 'unit-05', number: 5, title: 'Sum of 1 to N', skillLabel: 'Repeat, Track, Trace', stage: 'B', implemented: false },
  { id: 'unit-06', number: 6, title: 'Sum of a List', skillLabel: 'Repeat Over List', stage: 'B', implemented: false },
  { id: 'unit-07', number: 7, title: 'Count Passes', skillLabel: 'Repeat + Decide', stage: 'B', implemented: false },
  { id: 'unit-08', number: 8, title: 'Average Marks', skillLabel: 'Empty List Edge Case', stage: 'B', implemented: false },
];