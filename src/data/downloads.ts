import type { DownloadResource } from '../types/course';

export const DOWNLOAD_RESOURCES: DownloadResource[] = [
  // Viva PDFs
  { id: 'dl-v1-pdf', title: 'Unit I Viva Bank (PDF)', description: '50 unique Q&As — Introduction to Hadoop', category: 'Viva PDF', url: '/downloads/viva/INT312_Unit_I_Viva.pdf', filename: 'INT312_Unit_I_Viva.pdf', unitId: 'unit-1' },
  { id: 'dl-v2-pdf', title: 'Unit II Viva Bank (PDF)', description: '50 unique Q&As — Hadoop Architecture & HDFS', category: 'Viva PDF', url: '/downloads/viva/INT312_Unit_II_Viva.pdf', filename: 'INT312_Unit_II_Viva.pdf', unitId: 'unit-2' },
  { id: 'dl-v3-pdf', title: 'Unit III Viva Bank (PDF)', description: '50 unique Q&As — MapReduce & YARN', category: 'Viva PDF', url: '/downloads/viva/INT312_Unit_III_Viva.pdf', filename: 'INT312_Unit_III_Viva.pdf', unitId: 'unit-3' },
  { id: 'dl-v4-pdf', title: 'Unit IV Viva Bank (PDF)', description: '50 unique Q&As — Apache Hive', category: 'Viva PDF', url: '/downloads/viva/INT312_Unit_IV_Viva.pdf', filename: 'INT312_Unit_IV_Viva.pdf', unitId: 'unit-4' },
  { id: 'dl-v5-pdf', title: 'Unit V Viva Bank (PDF)', description: '50 unique Q&As — Apache HBase', category: 'Viva PDF', url: '/downloads/viva/INT312_Unit_V_Viva.pdf', filename: 'INT312_Unit_V_Viva.pdf', unitId: 'unit-5' },
  { id: 'dl-v6-pdf', title: 'Unit VI Viva Bank (PDF)', description: '50 unique Q&As — Apache Cassandra', category: 'Viva PDF', url: '/downloads/viva/INT312_Unit_VI_Viva.pdf', filename: 'INT312_Unit_VI_Viva.pdf', unitId: 'unit-6' },
  { id: 'dl-v-all-pdf', title: 'Complete Combined Viva Bank (PDF)', description: 'All 300 unique Q&As across Units I–VI', category: 'Viva PDF', url: '/downloads/viva/INT312_Complete_Viva_Bank.pdf', filename: 'INT312_Complete_Viva_Bank.pdf' },

  // Viva LaTeX
  { id: 'dl-v1-tex', title: 'Unit I Viva Source (.tex)', description: 'Editable LaTeX source for Unit I Viva', category: 'Viva LaTeX', url: '/downloads/viva/INT312_Unit_I_Viva.tex', filename: 'INT312_Unit_I_Viva.tex', unitId: 'unit-1' },
  { id: 'dl-v2-tex', title: 'Unit II Viva Source (.tex)', description: 'Editable LaTeX source for Unit II Viva', category: 'Viva LaTeX', url: '/downloads/viva/INT312_Unit_II_Viva.tex', filename: 'INT312_Unit_II_Viva.tex', unitId: 'unit-2' },
  { id: 'dl-v3-tex', title: 'Unit III Viva Source (.tex)', description: 'Editable LaTeX source for Unit III Viva', category: 'Viva LaTeX', url: '/downloads/viva/INT312_Unit_III_Viva.tex', filename: 'INT312_Unit_III_Viva.tex', unitId: 'unit-3' },
  { id: 'dl-v4-tex', title: 'Unit IV Viva Source (.tex)', description: 'Editable LaTeX source for Unit IV Viva', category: 'Viva LaTeX', url: '/downloads/viva/INT312_Unit_IV_Viva.tex', filename: 'INT312_Unit_IV_Viva.tex', unitId: 'unit-4' },
  { id: 'dl-v5-tex', title: 'Unit V Viva Source (.tex)', description: 'Editable LaTeX source for Unit V Viva', category: 'Viva LaTeX', url: '/downloads/viva/INT312_Unit_V_Viva.tex', filename: 'INT312_Unit_V_Viva.tex', unitId: 'unit-5' },
  { id: 'dl-v6-tex', title: 'Unit VI Viva Source (.tex)', description: 'Editable LaTeX source for Unit VI Viva', category: 'Viva LaTeX', url: '/downloads/viva/INT312_Unit_VI_Viva.tex', filename: 'INT312_Unit_VI_Viva.tex', unitId: 'unit-6' },

  // PYQ PDFs & LaTeX
  { id: 'dl-pyq-a-pdf', title: 'PYQ Set A — Complete Solved (PDF)', description: 'Q1–Q10 with code, outputs, caveats & Pig supplementary note', category: 'PYQ PDF', url: '/downloads/pyq/INT312_PYQ_Set_A_Solved.pdf', filename: 'INT312_PYQ_Set_A_Solved.pdf' },
  { id: 'dl-pyq-b-pdf', title: 'PYQ Set B — Complete Solved (PDF)', description: 'Q1–Q10 with exact Reviews.txt counts, employee_data & CQL', category: 'PYQ PDF', url: '/downloads/pyq/INT312_PYQ_Set_B_Solved.pdf', filename: 'INT312_PYQ_Set_B_Solved.pdf' },
  { id: 'dl-pyq-all-pdf', title: 'Complete PYQ Solutions (PDF)', description: 'Combined Set A + Set B solved handbook', category: 'PYQ PDF', url: '/downloads/pyq/INT312_Complete_PYQ_Solutions.pdf', filename: 'INT312_Complete_PYQ_Solutions.pdf' },
  { id: 'dl-pyq-rev-pdf', title: 'PYQ Quick Revision (PDF)', description: 'Concise exam checklist, command patterns & common mistakes', category: 'PYQ PDF', url: '/downloads/pyq/INT312_PYQ_Quick_Revision.pdf', filename: 'INT312_PYQ_Quick_Revision.pdf' },
  { id: 'dl-pyq-a-tex', title: 'PYQ Set A Source (.tex)', description: 'Editable LaTeX source for Set A solutions', category: 'PYQ LaTeX', url: '/downloads/pyq/INT312_PYQ_Set_A_Solved.tex', filename: 'INT312_PYQ_Set_A_Solved.tex' },
  { id: 'dl-pyq-b-tex', title: 'PYQ Set B Source (.tex)', description: 'Editable LaTeX source for Set B solutions', category: 'PYQ LaTeX', url: '/downloads/pyq/INT312_PYQ_Set_B_Solved.tex', filename: 'INT312_PYQ_Set_B_Solved.tex' },

  // Sheet PDFs
  { id: 'dl-sheet-prac', title: 'Practical Lab Manual (PDF)', description: 'All 7 official practicals with code, datasets & outputs', category: 'Sheet PDF', url: '/downloads/sheets/INT312_Practical_Lab_Manual.pdf', filename: 'INT312_Practical_Lab_Manual.pdf' },
  { id: 'dl-sheet-rev', title: 'Quick Revision Summary (PDF)', description: 'One-page conceptual summaries for Units I–VI', category: 'Sheet PDF', url: '/downloads/sheets/INT312_Quick_Revision.pdf', filename: 'INT312_Quick_Revision.pdf' },
  { id: 'dl-sheet-fc', title: 'Formula & Command Sheet (PDF)', description: 'All formulas, HDFS, MapReduce, HiveQL, HBase, CQL & Pig syntax', category: 'Sheet PDF', url: '/downloads/sheets/INT312_Formula_Command_Sheet.pdf', filename: 'INT312_Formula_Command_Sheet.pdf' },

  // Complete ZIP Archives
  { id: 'dl-zip-viva', title: 'All Viva Documents Bundle (ZIP)', description: '6 unit PDFs + 6 .tex sources + combined Viva PDF', category: 'Archive', url: '/downloads/viva/INT312_Viva_Complete_Bundle.zip', filename: 'INT312_Viva_Complete_Bundle.zip' },
  { id: 'dl-zip-all', title: 'Complete Course Pack (ZIP)', description: 'Every PDF, editable LaTeX source, and code script in one ZIP', category: 'Archive', url: '/downloads/INT312_All_Documents.zip', filename: 'INT312_All_Documents.zip' },
];
