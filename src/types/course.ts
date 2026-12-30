export type UnitId = 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5' | 'unit-6';

export type CodeLanguage =
  | 'bash'
  | 'hdfs'
  | 'java'
  | 'hiveql'
  | 'hbase'
  | 'cql'
  | 'pig'
  | 'xml'
  | 'text';

export interface CodeBlockData {
  id: string;
  title?: string;
  filename?: string;
  language: CodeLanguage;
  code: string;
  explanation?: string[];
  expectedOutput?: string;
  outputNote?: string;
  walkthrough?: string[];
  versionNote?: string;
}

export interface TableData {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface MathFormulaData {
  latex: string;
  label?: string;
  explanation?: string;
}

export type DiagramId =
  | 'hadoop-ecosystem'
  | 'hadoop-v1-vs-yarn'
  | 'hdfs-architecture'
  | 'hdfs-read-write'
  | 'mapreduce-pipeline'
  | 'yarn-workflow'
  | 'hive-architecture'
  | 'hive-partition-bucket'
  | 'hbase-architecture'
  | 'hbase-data-model'
  | 'cassandra-ring'
  | 'cassandra-read-write'
  | 'cassandra-partitioning'
  | 'five-vs';

export interface CalloutData {
  kind: 'definition' | 'analogy' | 'exam' | 'mistake' | 'version' | 'note' | 'quick';
  title: string;
  body: string | string[];
}

export interface TeachingStep {
  id: string;
  type:
    | 'simple'
    | 'definition'
    | 'why'
    | 'analogy'
    | 'working'
    | 'diagram'
    | 'example'
    | 'code'
    | 'table'
    | 'math'
    | 'list'
    | 'numbered'
    | 'callout'
    | 'advantages'
    | 'mistakes'
    | 'exam'
    | 'revision'
    | 'questions';
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  numbered?: string[];
  pros?: string[];
  cons?: string[];
  code?: CodeBlockData;
  table?: TableData;
  math?: MathFormulaData;
  diagramId?: DiagramId;
  callout?: CalloutData;
  qa?: { q: string; a: string }[];
}

export interface ChapterData {
  id: string;
  unitId: UnitId;
  number: number;
  title: string;
  summary: string;
  estimatedMinutes: number;
  coMappings: string[];
  officialTopic: string;
  steps: TeachingStep[];
}

export interface UnitData {
  id: UnitId;
  roman: string;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
  officialTopics: string[];
  coMappings: string[];
  versionAssumption: string;
  chapters: ChapterData[];
}

export interface CourseOutcome {
  code: string;
  statement: string;
  units: UnitId[];
  practicals: number[];
  pyqRefs: string[];
}

export interface PracticalData {
  id: string;
  number: number;
  title: string;
  unitId: UnitId;
  coMappings: string[];
  aim: string;
  theory: string[];
  requiredSoftware: string[];
  prerequisites: string[];
  inputDataset?: {
    filename: string;
    content: string;
    description: string;
  };
  procedure: string[];
  commands: CodeBlockData[];
  expectedOutput: string;
  outputInterpretation: string[];
  commonErrors: { error: string; fix: string }[];
  vivaQuestions: { q: string; a: string }[];
  result: string;
}

export type PyqPaperSet = 'Set A' | 'Set B';
export type PyqTechnology = 'HDFS' | 'MapReduce' | 'Hive' | 'HBase' | 'Cassandra' | 'Pig';
export type PyqDifficulty = 'Basic' | 'Intermediate' | 'Advanced';
export type PyqKind = 'Practical' | 'Theory & Practical' | 'Query & Design';

export interface PyqQuestion {
  id: string;
  paperSet: PyqPaperSet;
  questionNumber: string;
  title: string;
  unitId: UnitId | 'supplementary';
  isSupplementary?: boolean;
  supplementaryNote?: string;
  technology: PyqTechnology;
  difficulty: PyqDifficulty;
  kind: PyqKind;
  codeLanguages: CodeLanguage[];
  originalQuestion: string;
  subparts?: string[];
  inputDataset?: {
    label: string;
    content: string;
  };
  conceptsTested: string[];
  prerequisites: string[];
  hints: string[];
  solutionSteps: string[];
  codeBlocks: CodeBlockData[];
  lineByLineExplanation: string[];
  expectedOutput: string;
  expectedOutputTable?: TableData;
  commonMistakes: string[];
  alternativeApproach?: string;
  vivaQuestions: { q: string; a: string }[];
  coMappings: string[];
}

export type VivaCategory =
  | 'Basic Conceptual'
  | 'Intermediate'
  | 'Command / Code / Formula'
  | 'Scenario-Based'
  | 'Advanced Understanding';

export interface VivaQuestion {
  id: string;
  unitId: UnitId;
  number: number;
  category: VivaCategory;
  question: string;
  answer: string;
  codeSnippet?: string;
}

export type QuizQuestionType =
  | 'mcq'
  | 'true-false'
  | 'command'
  | 'code-output'
  | 'query'
  | 'scenario'
  | 'architecture'
  | 'error-id';

export interface QuizQuestion {
  id: string;
  unitId: UnitId;
  topic: string;
  type: QuizQuestionType;
  difficulty: PyqDifficulty;
  question: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
}

export interface FlashcardItem {
  id: string;
  unitId: UnitId;
  category: 'Term' | 'Command' | 'Architecture' | 'Query Syntax' | 'Viva';
  front: string;
  back: string;
  extra?: string;
}

export interface GlossaryItem {
  term: string;
  unitId: UnitId;
  definition: string;
  example?: string;
}

export interface ComparisonTableItem {
  id: string;
  title: string;
  unitIds: UnitId[];
  headers: string[];
  rows: string[][];
  takeaway: string;
}

export interface FormulaSheetItem {
  id: string;
  title: string;
  unitId: UnitId;
  latex: string;
  variables: string[];
  example: string;
}

export interface CommandSheetGroup {
  id: string;
  title: string;
  unitId: UnitId | 'supplementary';
  language: CodeLanguage;
  note?: string;
  commands: { cmd: string; purpose: string; example: string }[];
}

export interface HighlightColorOption {
  id: 'yellow' | 'sage' | 'pink' | 'lavender';
  label: string;
  lightBg: string;
  darkBg: string;
}

export interface TextHighlight {
  id: string;
  courseCode: 'INT312';
  unitId: UnitId;
  topicId: string;
  blockId: string;
  selectedText: string;
  prefixContext: string;
  suffixContext: string;
  startOffset: number;
  endOffset: number;
  color: 'yellow' | 'sage' | 'pink' | 'lavender';
  createdAt: string;
  note?: string;
}

export type AnnotationTool =
  | 'select'
  | 'lasso'
  | 'pen'
  | 'pencil'
  | 'highlighter'
  | 'eraser'
  | 'text'
  | 'arrow'
  | 'rect'
  | 'circle'
  | 'line'
  | 'sticky';

export interface AnnotationPoint {
  x: number; // normalized 0..1 relative to canvas width
  y: number; // normalized 0..1 relative to canvas height
}

export interface AnnotationItem {
  id: string;
  courseCode: 'INT312';
  unitId: UnitId;
  topicId: string;
  type: Exclude<AnnotationTool, 'select' | 'lasso' | 'eraser'>;
  color: string;
  strokeWidth: number;
  opacity: number;
  points?: AnnotationPoint[];
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  text?: string;
  createdAt: string;
}

export interface DownloadResource {
  id: string;
  title: string;
  description: string;
  category: 'Viva PDF' | 'Viva LaTeX' | 'PYQ PDF' | 'PYQ LaTeX' | 'Sheet PDF' | 'Archive' | 'Code';
  url: string;
  filename: string;
  sizeLabel?: string;
  unitId?: UnitId;
}

export type RouteId =
  | 'dashboard'
  | 'overview'
  | 'unit-1'
  | 'unit-2'
  | 'unit-3'
  | 'unit-4'
  | 'unit-5'
  | 'unit-6'
  | 'practicals'
  | 'pyq'
  | 'viva'
  | 'quiz'
  | 'revision'
  | 'formulas'
  | 'flashcards'
  | 'glossary'
  | 'highlights'
  | 'annotations'
  | 'progress'
  | 'settings';
