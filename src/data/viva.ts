import type { UnitId, VivaQuestion } from '../types/course';
import { VIVA_UNIT_1 } from './viva/unit1';
import { VIVA_UNIT_2 } from './viva/unit2';
import { VIVA_UNIT_3 } from './viva/unit3';
import { VIVA_UNIT_4 } from './viva/unit4';
import { VIVA_UNIT_5 } from './viva/unit5';
import { VIVA_UNIT_6 } from './viva/unit6';

export const VIVA_BY_UNIT: Record<UnitId, VivaQuestion[]> = {
  'unit-1': VIVA_UNIT_1,
  'unit-2': VIVA_UNIT_2,
  'unit-3': VIVA_UNIT_3,
  'unit-4': VIVA_UNIT_4,
  'unit-5': VIVA_UNIT_5,
  'unit-6': VIVA_UNIT_6,
};

export const ALL_VIVA_QUESTIONS: VivaQuestion[] = [
  ...VIVA_UNIT_1,
  ...VIVA_UNIT_2,
  ...VIVA_UNIT_3,
  ...VIVA_UNIT_4,
  ...VIVA_UNIT_5,
  ...VIVA_UNIT_6,
];
