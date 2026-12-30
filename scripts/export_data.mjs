import { writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { VIVA_UNIT_1 } from '../src/data/viva/unit1.ts';
import { VIVA_UNIT_2 } from '../src/data/viva/unit2.ts';
import { VIVA_UNIT_3 } from '../src/data/viva/unit3.ts';
import { VIVA_UNIT_4 } from '../src/data/viva/unit4.ts';
import { VIVA_UNIT_5 } from '../src/data/viva/unit5.ts';
import { VIVA_UNIT_6 } from '../src/data/viva/unit6.ts';
import { PYQ_SET_A } from '../src/data/pyqSetA.ts';
import { PYQ_SET_B } from '../src/data/pyqSetB.ts';
import { PRACTICALS } from '../src/data/practicals.ts';
import { UNIT_METAS, COURSE_INFO } from '../src/data/syllabus.ts';
import { QUICK_REVISION_UNITS, FORMULA_SHEET, COMMAND_SHEET } from '../src/data/revision.ts';

const VIVA_BY_UNIT = {
  'unit-1': VIVA_UNIT_1,
  'unit-2': VIVA_UNIT_2,
  'unit-3': VIVA_UNIT_3,
  'unit-4': VIVA_UNIT_4,
  'unit-5': VIVA_UNIT_5,
  'unit-6': VIVA_UNIT_6,
};

mkdirSync(resolve('scripts/_export'), { recursive: true });
writeFileSync(
  resolve('scripts/_export/bundle.json'),
  JSON.stringify(
    {
      COURSE_INFO,
      UNIT_METAS,
      VIVA_BY_UNIT,
      PYQ_SET_A,
      PYQ_SET_B,
      PRACTICALS,
      QUICK_REVISION_UNITS,
      FORMULA_SHEET,
      COMMAND_SHEET,
    },
    null,
    2
  ),
  'utf8'
);
console.log(
  'Exported bundle.json! Practicals:',
  PRACTICALS.length,
  'Viva:',
  Object.values(VIVA_BY_UNIT).reduce((a, b) => a + b.length, 0)
);
