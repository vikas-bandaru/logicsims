import { UnitLogicSpec } from '../../core/schema';
import { UNIT_0 } from './unit0';
import { UNIT_1 } from './unit1';

export const UNITS: UnitLogicSpec[] = [UNIT_0, UNIT_1];

export const UNITS_BY_ID: Record<string, UnitLogicSpec> = Object.fromEntries(
  UNITS.map((u) => [u.id, u]),
);