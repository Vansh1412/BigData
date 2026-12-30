import type { CourseOutcome, UnitId } from '../types/course';

export const COURSE_INFO = {
  code: 'INT312',
  name: 'Big Data Fundamentals',
  title: 'INT312 — Big Data Fundamentals Learning Hub',
  session: '2026–27',
  subtitle: 'Complete Digital Textbook, Practical Lab, PYQ Bank & Viva Preparation System',
  totalUnits: 6,
  totalPracticals: 7,
  versionNote:
    'Primary examples target Apache Hadoop 3.3.x (Java 8/11), Apache Hive 3.1.x (Hive 2.x/3.x notes where relevant), Apache HBase 2.5.x, and Apache Cassandra 4.1.x. Older MapReduce v1 concepts (JobTracker/TaskTracker) are explicitly distinguished from YARN (MapReduce v2).',
};

export interface UnitMeta {
  id: UnitId;
  roman: string;
  number: number;
  title: string;
  shortTitle: string;
  description: string;
  officialTopics: string[];
  coMappings: string[];
  versionAssumption: string;
}

export const UNIT_METAS: UnitMeta[] = [
  {
    id: 'unit-1',
    roman: 'I',
    number: 1,
    title: 'Introduction to Hadoop',
    shortTitle: 'Intro to Hadoop',
    description:
      'Foundations of Big Data, data types, the 5 V’s, Apache Hadoop ecosystem, core components (Common, HDFS, YARN, MapReduce), and installation modes.',
    officialTopics: [
      'Introduction to Big Data',
      'Types of Data',
      "V's of Big Data",
      'Introduction to Hadoop',
      'Components of Hadoop',
      'Installation of Apache Hadoop',
    ],
    coMappings: ['CO1', 'CO3', 'CO4'],
    versionAssumption: 'Apache Hadoop 3.3.6 on Linux / WSL2 with OpenJDK 8 or 11',
  },
  {
    id: 'unit-2',
    roman: 'II',
    number: 2,
    title: 'Hadoop Architecture',
    shortTitle: 'Hadoop Architecture',
    description:
      'Distributed master-worker architecture, HDFS internals, block math, 25+ annotated HDFS CLI commands, MapReduce paradigm, v1 vs YARN daemons, and CLI Word Count.',
    officialTopics: [
      'Hadoop Architecture',
      'Hadoop Storage: HDFS',
      'Hadoop MapReduce paradigm',
      'MapReduce Terminology',
      'Hadoop NameNode',
      'DataNode',
      'Job Tracker and TaskTracker',
      'Word Count on command line',
    ],
    coMappings: ['CO2', 'CO3', 'CO4'],
    versionAssumption: 'Hadoop 3.3.6 HDFS CLI (default block size 128 MB, RF = 3); MRv1 explicitly marked legacy',
  },
  {
    id: 'unit-3',
    roman: 'III',
    number: 3,
    title: 'MapReduce and YARN',
    shortTitle: 'MapReduce & YARN',
    description:
      'Java Writable types, Mapper, Reducer, and Driver anatomy, complete Java MapReduce programs (Word Count, Sum of Even Numbers, Palindrome, Factorial, Armstrong), and YARN scheduling.',
    officialTopics: [
      'Java code for Mapper class',
      'Java code for Reducer class',
      'Program Driver',
      'YARN Model',
      'Java Word Count',
      'Sum of Even Numbers',
      'Palindrome',
      'Factorial',
      'Armstrong Number',
    ],
    coMappings: ['CO2', 'CO4', 'CO5'],
    versionAssumption: 'Hadoop 3.3.6 MapReduce API (org.apache.hadoop.mapreduce.*) with Java 8/11',
  },
  {
    id: 'unit-4',
    roman: 'IV',
    number: 4,
    title: 'Introduction to Apache Hive',
    shortTitle: 'Apache Hive',
    description:
      'Data warehousing on HDFS, Hive architecture and Metastore, installation, primitive and complex data types, managed vs external tables, HiveQL operations, operators, partitioning, and bucketing.',
    officialTopics: [
      'Hive Installation',
      'Hive Data Types',
      'Hive Bucketing',
      'Hive Partitioning',
      'HiveQL Operations',
      'Hive Operators',
    ],
    coMappings: ['CO3', 'CO5', 'CO6'],
    versionAssumption: 'Apache Hive 3.1.3 on Hadoop 3.3.x with Derby or MySQL Metastore',
  },
  {
    id: 'unit-5',
    roman: 'V',
    number: 5,
    title: 'Introduction to Apache HBase',
    shortTitle: 'Apache HBase',
    description:
      'Wide-column NoSQL storage on HDFS, data model (row key, column family, qualifier, timestamp, versions), architecture (HMaster, RegionServer, WAL, MemStore, HFile), 18 shell commands, filters, and TTL.',
    officialTopics: [
      'Installation of Apache HBase',
      'HBase Fundamentals',
      'HBase Data Model',
      'HBase Architecture',
      'General Commands in Apache HBase',
      'Filtering: Prefix and Single Value Column',
      'TTL for Columns in HBase',
    ],
    coMappings: ['CO3', 'CO5', 'CO6'],
    versionAssumption: 'Apache HBase 2.5.x (standalone or pseudo-distributed over HDFS)',
  },
  {
    id: 'unit-6',
    roman: 'VI',
    number: 6,
    title: 'Introduction to Apache Cassandra',
    shortTitle: 'Apache Cassandra',
    description:
      'Peer-to-peer decentralized NoSQL database, gossip protocol, replication strategies, consistency levels, quorum math (R + W > RF), read/write paths, query-driven data modeling, CQL, and compaction.',
    officialTopics: [
      'Installation of Apache Cassandra',
      'Cassandra Architecture',
      'Peer-to-peer architecture',
      'Gossip Protocol',
      'Replication',
      'Consistency Levels',
      'Read and Write Paths',
      'Cassandra Data Model',
      'CQL',
      'Cassandra Administration: Compaction',
    ],
    coMappings: ['CO3', 'CO5', 'CO6'],
    versionAssumption: 'Apache Cassandra 4.1.x with cqlsh (Python 3) and OpenJDK 11',
  },
];

export const COURSE_OUTCOMES: CourseOutcome[] = [
  {
    code: 'CO1',
    statement:
      'Understand the need and importance of fundamental concepts and principles of Big Data.',
    units: ['unit-1'],
    practicals: [1],
    pyqRefs: ['Set A Q1', 'Set A Q10', 'Set B Q1', 'Set B Q2', 'Set B Q5'],
  },
  {
    code: 'CO2',
    statement:
      'Analyze internal functioning of different modules of Big Data and Hadoop.',
    units: ['unit-2', 'unit-3'],
    practicals: [1, 2, 3],
    pyqRefs: ['Set A Q2', 'Set A Q8', 'Set B Q1'],
  },
  {
    code: 'CO3',
    statement:
      'Illustrate the Big Data ecosystem and appreciate its key components.',
    units: ['unit-1', 'unit-2', 'unit-4', 'unit-5', 'unit-6'],
    practicals: [1, 2, 4, 5, 6, 7],
    pyqRefs: ['Set A Q3', 'Set A Q4', 'Set A Q5', 'Set B Q3', 'Set B Q6'],
  },
  {
    code: 'CO4',
    statement:
      'Evaluate how Hadoop solves Big Data problems.',
    units: ['unit-1', 'unit-2', 'unit-3'],
    practicals: [1, 2, 3],
    pyqRefs: ['Set A Q1', 'Set A Q2', 'Set A Q8', 'Set A Q10', 'Set B Q1', 'Set B Q2'],
  },
  {
    code: 'CO5',
    statement:
      'Apply tools and techniques to analyze Big Data.',
    units: ['unit-3', 'unit-4', 'unit-5', 'unit-6'],
    practicals: [3, 4, 5, 6, 7],
    pyqRefs: ['Set A Q4', 'Set A Q7', 'Set A Q9', 'Set B Q4', 'Set B Q9', 'Set B Q10'],
  },
  {
    code: 'CO6',
    statement:
      'Examine solutions for a given problem using suitable Big Data techniques.',
    units: ['unit-4', 'unit-5', 'unit-6'],
    practicals: [4, 5, 6, 7],
    pyqRefs: ['Set A Q3', 'Set A Q5', 'Set B Q3', 'Set B Q6', 'Set B Q7', 'Set B Q8'],
  },
];

export const UNIT_LABEL_MAP: Record<string, string> = {
  'unit-1': 'Unit I — Introduction to Hadoop',
  'unit-2': 'Unit II — Hadoop Architecture',
  'unit-3': 'Unit III — MapReduce and YARN',
  'unit-4': 'Unit IV — Apache Hive',
  'unit-5': 'Unit V — Apache HBase',
  'unit-6': 'Unit VI — Apache Cassandra',
  supplementary: 'Supplementary (PYQ-Only: Apache Pig)',
};
