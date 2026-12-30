import type {
  CommandSheetGroup,
  ComparisonTableItem,
  FlashcardItem,
  FormulaSheetItem,
  GlossaryItem,
  UnitId,
} from '../types/course';

export interface QuickRevisionCard {
  unitId: UnitId;
  roman: string;
  title: string;
  keyDefinitions: string[];
  coreArchitecture: string[];
  mustKnowCommands: string[];
  frequentExamPoints: string[];
  commonMistakes: string[];
}

export const QUICK_REVISION_UNITS: QuickRevisionCard[] = [
  {
    unitId: 'unit-1',
    roman: 'I',
    title: 'Introduction to Hadoop',
    keyDefinitions: [
      'Big Data: High-volume, high-velocity, high-variety data needing distributed systems.',
      'Structured (SQL tables), Semi-structured (JSON, XML, web logs), Unstructured (video, images, posts).',
      "5 V's: Volume (size), Velocity (speed), Variety (formats), Veracity (trust), Value (insight).",
      'Hadoop Core: Common, HDFS, YARN, MapReduce.',
    ],
    coreArchitecture: [
      'Horizontal scale-out on commodity hardware.',
      'Data Locality: move code to data, not data to code.',
      'Schema-on-Read (Hadoop) vs Schema-on-Write (RDBMS).',
    ],
    mustKnowCommands: [
      'hdfs namenode -format (run ONCE)',
      'start-dfs.sh && start-yarn.sh',
      'jps (verify 5 daemons)',
      'stop-yarn.sh && stop-dfs.sh',
    ],
    frequentExamPoints: [
      'Compare traditional RDBMS vs Hadoop.',
      'Explain all 5 V’s with real-world examples.',
      'List all 4 XML files: core-site, hdfs-site, mapred-site, yarn-site.',
    ],
    commonMistakes: [
      'Confusing Velocity (speed) with Volume (size).',
      'Re-formatting NameNode repeatedly (causes clusterID mismatch).',
    ],
  },
  {
    unitId: 'unit-2',
    roman: 'II',
    title: 'Hadoop Architecture',
    keyDefinitions: [
      'NameNode: Metadata master (FSImage + EditLog in RAM).',
      'DataNode: Raw block storage worker (Heartbeats every 3s, Block Reports).',
      'Secondary NameNode: Checkpointing helper (NOT failover backup!).',
      'JobTracker / TaskTracker: Legacy Hadoop 1.x (MRv1) ONLY.',
    ],
    coreArchitecture: [
      'Default block size 128 MB (Hadoop 2/3), default RF = 3.',
      'Rack awareness: local node -> other rack -> second node on other rack.',
      'MR Pipeline: InputSplit -> RecordReader -> Map -> Combiner -> Partition -> Shuffle/Sort -> Reduce -> Output.',
    ],
    mustKnowCommands: [
      'hdfs dfs -mkdir /dir | -put | -copyFromLocal | -get | -getmerge',
      'hdfs dfs -touchz | -appendToFile | -cat | -head | -tail',
      'hdfs dfs -chmod 756 | -chown | -chgrp | -setrep 2 | -count | -du -h',
      'hdfs dfs -test -e / -d / -f / -z (check echo $?)',
    ],
    frequentExamPoints: [
      'Block count & replicated storage math.',
      'Octal permissions (e.g., rwxr-xrw- = 756).',
      'Why output directory must NOT already exist.',
    ],
    commonMistakes: [
      'Calling Secondary NameNode a hot standby.',
      'Computing rwxr-xrw- as 754 instead of 756.',
    ],
  },
  {
    unitId: 'unit-3',
    roman: 'III',
    title: 'MapReduce and YARN',
    keyDefinitions: [
      'Writable types: IntWritable, LongWritable, Text, BooleanWritable.',
      'YARN: ResourceManager (Scheduler + AppsManager), NodeManager, ApplicationMaster, Containers.',
      'Schedulers: FIFO, Capacity (default Hadoop 3), Fair.',
    ],
    coreArchitecture: [
      'Mapper<K1,V1,K2,V2> -> Shuffle/Sort -> Reducer<K2,V2,K3,V3>.',
      'Driver configures Job, JAR class, types, paths, waitForCompletion(true).',
      'Combiner safe only for associative & commutative ops (sum/count/min/max).',
    ],
    mustKnowCommands: [
      'javac -classpath "$(hadoop classpath)" -d classes Prog.java',
      'jar -cvf prog.jar -C classes/ .',
      'hadoop jar prog.jar DriverClass /in /out',
    ],
    frequentExamPoints: [
      'Word Count, Sum of Even, Prime/Non-Prime, Words starting with a, Palindrome, Factorial, Armstrong.',
      'MRv1 vs YARN (MRv2) comparison.',
    ],
    commonMistakes: [
      'Using int/long for large factorials (use BigInteger for n > 20).',
      'Hard-coding cube (power 3) for Armstrong check (use digit count d).',
    ],
  },
  {
    unitId: 'unit-4',
    roman: 'IV',
    title: 'Apache Hive',
    keyDefinitions: [
      'Metastore: RDBMS holding schemas/paths (Derby default single-user, MySQL prod).',
      'Managed table: DROP deletes metadata + HDFS data. External: DROP deletes metadata only.',
      'Complex types: ARRAY, MAP, STRUCT, UNIONTYPE.',
    ],
    coreArchitecture: [
      'Partitioning = HDFS subdirectories (low cardinality).',
      'Bucketing = hash(col) % N files (high cardinality, e.g., emp_id).',
      'ORDER BY (global, 1 reducer) vs SORT BY (local per reducer).',
    ],
    mustKnowCommands: [
      'SET hive.exec.dynamic.partition=true; SET hive.exec.dynamic.partition.mode=nonstrict;',
      'PARTITIONED BY (section STRING) | CLUSTERED BY (emp_id) INTO 4 BUCKETS',
      'SHOW PARTITIONS tbl; | DESCRIBE FORMATTED tbl;',
    ],
    frequentExamPoints: [
      'Static vs dynamic partitioning & employee_data 5 operator queries.',
      'ACID ORC requirement for row-level DELETE (else INSERT OVERWRITE).',
    ],
    commonMistakes: [
      'Putting dynamic partition column first instead of last in SELECT.',
      'Using LOAD DATA instead of INSERT ... SELECT into bucketed tables.',
    ],
  },
  {
    unitId: 'unit-5',
    roman: 'V',
    title: 'Apache HBase',
    keyDefinitions: [
      '4D Sparse Map: (Table, Row Key, CF:Qualifier, Timestamp) -> Value.',
      'Column Families declared upfront; Qualifiers dynamic via put.',
      'TTL: Time To Live in seconds on a column family.',
    ],
    coreArchitecture: [
      'HMaster (DDL/balance) + ZooKeeper (coordination/hbase:meta) + RegionServer (Regions, BlockCache, MemStore).',
      'Write path: WAL (HDFS) -> MemStore -> flush immutable HFile.',
      'Major Compaction purges tombstones and TTL-expired cells physically.',
    ],
    mustKnowCommands: [
      'version | status \'detailed\' | list | describe | alter',
      'create \'T\', \'cf1\' | put | get | scan | count | delete | deleteall',
      'disable \'T\' -> drop \'T\' | truncate \'T\'',
      'PrefixFilter(\'CSE_\') | SingleColumnValueFilter(\'cf\',\'q\',=,\'binary:val\')',
    ],
    frequentExamPoints: [
      'HBase shell sequence (Library, Student tables) & Java API TableDescriptorBuilder.',
      'Row-key PrefixFilter vs column-value SingleColumnValueFilter.',
    ],
    commonMistakes: [
      'Dropping an enabled table (run disable first).',
      'Mismatched column family case (Books vs books).',
    ],
  },
  {
    unitId: 'unit-6',
    roman: 'VI',
    title: 'Apache Cassandra',
    keyDefinitions: [
      'Peer-to-peer masterless ring (no SPOF; any node = Coordinator).',
      'Gossip Protocol: state sync every 1s with up to 3 peers.',
      'Tombstone: deletion marker purged after gc_grace_seconds.',
    ],
    coreArchitecture: [
      'Write path: Coordinator -> Commit Log -> Memtable -> ACK -> flush SSTable.',
      'Read path: Memtable + Row Cache + Bloom filter -> Partition Index -> SSTables -> Read Repair.',
      'Partition Key = WHICH node; Clustering Column = SORT ORDER inside partition.',
    ],
    mustKnowCommands: [
      'nodetool status (UN = Up Normal) | cqlsh | CONSISTENCY QUORUM;',
      'CREATE KEYSPACE ks WITH replication = {\'class\':\'SimpleStrategy\',\'replication_factor\':2};',
      'PRIMARY KEY ((student_id), borrow_date, book_id) WITH CLUSTERING ORDER BY (borrow_date DESC)',
    ],
    frequentExamPoints: [
      'Quorum formula: R + W > RF, QUORUM = floor(RF/2) + 1.',
      'Compaction strategies: STCS (write-heavy), LCS (read-heavy), TWCS (time-series).',
    ],
    commonMistakes: [
      'Omitting tie-breaker column (book_id) in clustering key.',
      'Using ALLOW FILTERING instead of query-driven partition keys.',
    ],
  },
];

export const FORMULA_SHEET: FormulaSheetItem[] = [
  {
    id: 'f-hdfs-blocks',
    title: 'HDFS Number of Blocks',
    unitId: 'unit-2',
    latex: 'N_{\\text{blocks}} = \\left\\lceil \\frac{\\text{File Size}}{\\text{Block Size}} \\right\\rceil',
    variables: ['File Size: logical input file size (e.g., MB/GB)', 'Block Size: default 128 MB in Hadoop 2/3 (64 MB in Hadoop 1)'],
    example: '500 MB file with 128 MB block size => ceil(500 / 128) = 4 blocks (128, 128, 128, 116 MB).',
  },
  {
    id: 'f-hdfs-storage',
    title: 'HDFS Total Replicated Storage',
    unitId: 'unit-2',
    latex: '\\text{Total Disk Storage} = \\text{File Size} \\times RF',
    variables: ['RF: Replication Factor (default 3)', 'Partial final block stores only actual bytes, not full block size'],
    example: '500 MB × 3 = 1,500 MB (1.5 GB) across 12 block replicas.',
  },
  {
    id: 'f-perm-octal',
    title: 'Unix / HDFS Octal Permission Value',
    unitId: 'unit-2',
    latex: '\\text{Triplet} = 4r + 2w + 1x',
    variables: ['r, w, x ∈ {0, 1} for Read (4), Write (2), Execute (1)'],
    example: 'rwxr-xrw- => (4+2+1)(4+0+1)(4+2+0) = 756.',
  },
  {
    id: 'f-armstrong',
    title: 'Armstrong (Narcissistic) Number',
    unitId: 'unit-3',
    latex: '\\sum_{i=1}^{d} a_i^{\\,d} = n',
    variables: ['d: number of decimal digits', 'a_i: each individual digit of n'],
    example: '153 => 1³+5³+3³ = 153; 1634 => 1⁴+6⁴+3⁴+4⁴ = 1634.',
  },
  {
    id: 'f-factorial',
    title: 'Factorial & Overflow Thresholds',
    unitId: 'unit-3',
    latex: 'n! = \\prod_{k=1}^{n} k, \\qquad 0! = 1',
    variables: ['int overflows at 13!', 'long overflows at 21! (use BigInteger)'],
    example: '5! = 120; 25! = 15511210043330985984000000.',
  },
  {
    id: 'f-bucket',
    title: 'Hive Bucketing Hash Assignment',
    unitId: 'unit-4',
    latex: '\\text{bucket\\_id} = \\text{hash}(\\text{col}) \\bmod N_{\\text{buckets}}',
    variables: ['N_buckets: fixed integer from INTO N BUCKETS'],
    example: 'hash(emp_id) mod 4 maps every row deterministically to files 000000_0..000003_0.',
  },
  {
    id: 'f-quorum',
    title: 'Cassandra Strong Consistency Quorum',
    unitId: 'unit-6',
    latex: 'R + W > RF \\qquad \\text{and} \\qquad \\text{QUORUM} = \\left\\lfloor \\frac{RF}{2} \\right\\rfloor + 1',
    variables: ['R: read replica ACKs', 'W: write replica ACKs', 'RF: replication factor'],
    example: 'RF=3 => QUORUM=2; R=2, W=2 => 4 > 3 (strong consistency, tolerates 1 node failure).',
  },
];

export const COMMAND_SHEET: CommandSheetGroup[] = [
  {
    id: 'cmd-hdfs',
    title: 'HDFS CLI Commands (Unit II)',
    unitId: 'unit-2',
    language: 'hdfs',
    commands: [
      { cmd: 'hdfs dfs -mkdir [-p] <path>', purpose: 'Create directory', example: 'hdfs dfs -mkdir /Library' },
      { cmd: 'hdfs dfs -put <src> <dst>', purpose: 'Upload local file/stdin to HDFS', example: 'hdfs dfs -put Reviews.txt /Library/' },
      { cmd: 'hdfs dfs -copyFromLocal <src> <dst>', purpose: 'Upload strictly from local disk', example: 'hdfs dfs -copyFromLocal Students.txt /University/' },
      { cmd: 'hdfs dfs -ls <path>', purpose: 'List files & permissions', example: 'hdfs dfs -ls /' },
      { cmd: 'hdfs dfs -cat / -head / -tail', purpose: 'View all / first 1KB / last 1KB', example: 'hdfs dfs -head /Library/Reviews.txt' },
      { cmd: 'hdfs dfs -touchz <path>', purpose: 'Create empty 0-byte file', example: 'hdfs dfs -touchz /University/Courses.txt' },
      { cmd: 'hdfs dfs -appendToFile <src> <dst>', purpose: 'Append local content to HDFS file', example: 'hdfs dfs -appendToFile details.txt /University/Courses.txt' },
      { cmd: 'hdfs dfs -get <src> <local>', purpose: 'Download HDFS file locally', example: 'hdfs dfs -get /University/Courses.txt .' },
      { cmd: 'hdfs dfs -getmerge <dir> <local>', purpose: 'Merge directory into one local file', example: 'hdfs dfs -getmerge /University mergedata.txt' },
      { cmd: 'hdfs dfs -chmod / -chown / -chgrp', purpose: 'Permissions / owner / group', example: 'hdfs dfs -chmod 756 /University/Students.txt' },
      { cmd: 'hdfs dfs -du -h / -count', purpose: 'Size / dir+file+size counts', example: 'hdfs dfs -count /University' },
      { cmd: 'hdfs dfs -test -e|-d|-f|-z <path>', purpose: 'Test existence/dir/file/empty ($?)', example: 'hdfs dfs -test -f /Library/Reviews.txt' },
      { cmd: 'hdfs dfs -setrep <rf> <path>', purpose: 'Set replication factor', example: 'hdfs dfs -setrep 2 /finalexam/F1' },
      { cmd: 'hdfs dfs -cp / -mv / -rm / -rmdir', purpose: 'Copy / move / delete / empty dir', example: 'hdfs dfs -mv /finalexam/F1 /evaluation/' },
    ],
  },
  {
    id: 'cmd-mr',
    title: 'MapReduce Build & Execution (Units II & III)',
    unitId: 'unit-3',
    language: 'bash',
    commands: [
      { cmd: 'javac -classpath "$(hadoop classpath)" -d cls File.java', purpose: 'Compile Java MR source', example: 'javac -classpath "$(hadoop classpath)" -d cls SumEvenMR.java' },
      { cmd: 'jar -cvf out.jar -C cls/ .', purpose: 'Create runnable JAR', example: 'jar -cvf sumeven.jar -C cls/ .' },
      { cmd: 'hadoop jar <jar> <MainClass> <in> <out>', purpose: 'Submit MR job to YARN', example: 'hadoop jar sumeven.jar SumEvenMR /in /out' },
    ],
  },
  {
    id: 'cmd-hive',
    title: 'HiveQL Essential Syntax (Unit IV)',
    unitId: 'unit-4',
    language: 'hiveql',
    commands: [
      { cmd: 'LOAD DATA LOCAL INPATH \'<p>\' INTO TABLE <t>;', purpose: 'Load local file into table', example: "LOAD DATA LOCAL INPATH '/tmp/a.csv' INTO TABLE emp;" },
      { cmd: 'PARTITIONED BY (col TYPE)', purpose: 'Directory-level partitioning', example: 'PARTITIONED BY (section STRING)' },
      { cmd: 'CLUSTERED BY (col) INTO N BUCKETS', purpose: 'Hash-based bucketing', example: 'CLUSTERED BY (emp_id) INTO 4 BUCKETS' },
      { cmd: 'SHOW PARTITIONS <t>;', purpose: 'List created partitions', example: 'SHOW PARTITIONS part_student_marks;' },
      { cmd: 'DESCRIBE FORMATTED <t>;', purpose: 'Inspect type & HDFS path', example: 'DESCRIBE FORMATTED employee_data;' },
    ],
  },
  {
    id: 'cmd-hbase',
    title: 'HBase Shell Syntax (Unit V)',
    unitId: 'unit-5',
    language: 'hbase',
    commands: [
      { cmd: 'version | status \'detailed\' | whoami | list', purpose: 'Cluster & table info', example: "status 'detailed'" },
      { cmd: 'create \'<T>\', \'<cf1>\', \'<cf2>\'', purpose: 'Create table with CFs', example: "create 'Student', 'subjects', 'address'" },
      { cmd: 'alter \'<T>\', {NAME=>\'cf\', VERSIONS=>4, TTL=>60}', purpose: 'Modify CF properties', example: "alter 'Library', {NAME => 'Books', VERSIONS => 4}" },
      { cmd: 'put / get / scan / count', purpose: 'Write, read row, scan, count', example: "get 'Student', '1', {COLUMN => 'address:city'}" },
      { cmd: 'delete / deleteall / truncate / disable+drop', purpose: 'Delete cells/rows/tables', example: "disable 'Student'; drop 'Student'" },
    ],
  },
  {
    id: 'cmd-cql',
    title: 'Cassandra CQL Syntax (Unit VI)',
    unitId: 'unit-6',
    language: 'cql',
    commands: [
      { cmd: 'nodetool status', purpose: 'Check ring health (UN)', example: 'nodetool status' },
      { cmd: 'CREATE KEYSPACE ... WITH replication = {...};', purpose: 'Define RF & strategy', example: "CREATE KEYSPACE uni WITH replication={'class':'SimpleStrategy','replication_factor':2};" },
      { cmd: 'PRIMARY KEY ((pk), cc1, cc2) WITH CLUSTERING ORDER BY ...', purpose: 'Query-driven schema', example: 'PRIMARY KEY ((student_id), borrow_date, book_id)' },
      { cmd: 'CONSISTENCY <level>;', purpose: 'Set session CL', example: 'CONSISTENCY QUORUM;' },
    ],
  },
  {
    id: 'cmd-pig',
    title: 'Apache Pig Latin (Supplementary PYQ-Only: Set A Q6)',
    unitId: 'supplementary',
    language: 'pig',
    note: 'Not an official INT312 six-unit topic; included strictly for Set A Q6 preparation.',
    commands: [
      { cmd: 'pig -x local', purpose: 'Start Pig in local mode', example: 'pig -x local' },
      { cmd: 'LOAD ... USING PigStorage(\',\') AS (...)', purpose: 'Read dataset into relation', example: "c = LOAD 'cities.csv' USING PigStorage(',') AS (st:chararray,ct:chararray,pop:long);" },
      { cmd: 'FILTER <rel> BY <cond>', purpose: 'Select matching tuples', example: "ca = FILTER c BY st == 'California';" },
      { cmd: 'GROUP <rel> BY <col>', purpose: 'Group tuples by key', example: 'g = GROUP c BY st;' },
      { cmd: 'FOREACH <rel> GENERATE <expr>', purpose: 'Transform/project fields', example: 's = FOREACH c GENERATE st, ct, (pop / 100.0);' },
      { cmd: 'DUMP <rel>; / STORE <rel> INTO \'<dir>\';', purpose: 'Trigger lazy execution', example: "STORE s INTO '/tmp/out' USING PigStorage(',');" },
    ],
  },
];

export const COMPARISON_TABLES: ComparisonTableItem[] = [
  {
    id: 'cmp-hdfs-fs',
    title: 'HDFS vs. Traditional Local File System',
    unitIds: ['unit-2'],
    headers: ['Feature', 'HDFS', 'Traditional OS FS (ext4/NTFS)'],
    rows: [
      ['Block Size', '128 MB default (Hadoop 2/3)', '4 KB typical'],
      ['Scope', 'Distributed across many servers', 'Single machine disk'],
      ['Fault Tolerance', 'Built-in replication (RF=3)', 'Requires RAID / manual backups'],
      ['Access Pattern', 'Write-once, read-many (batch)', 'Random low-latency read/write'],
    ],
    takeaway: 'Huge blocks minimize metadata overhead and boost sequential streaming throughput.',
  },
  {
    id: 'cmp-hadoop-rdbms',
    title: 'Hadoop vs. RDBMS',
    unitIds: ['unit-1'],
    headers: ['Aspect', 'Apache Hadoop', 'Traditional RDBMS'],
    rows: [
      ['Data Types', 'Structured, semi-structured, unstructured', 'Structured tables'],
      ['Scaling', 'Horizontal (commodity nodes)', 'Vertical (bigger single server)'],
      ['Schema Timing', 'Schema-on-Read', 'Schema-on-Write'],
      ['Best For', 'OLAP batch analytics & data lakes', 'OLTP live transactions (ACID)'],
    ],
    takeaway: 'Hadoop complements RDBMS for massive analytical storage rather than replacing OLTP.',
  },
  {
    id: 'cmp-mrv1-yarn',
    title: 'MapReduce v1 vs. YARN (MapReduce v2)',
    unitIds: ['unit-1', 'unit-2', 'unit-3'],
    headers: ['Dimension', 'MRv1 (Hadoop 1.x)', 'YARN / MRv2 (Hadoop 2.x/3.x)'],
    rows: [
      ['Master Daemon', 'JobTracker (resources + jobs)', 'ResourceManager + per-job ApplicationMaster'],
      ['Worker Daemon', 'TaskTracker (fixed M/R slots)', 'NodeManager (dynamic Containers)'],
      ['Multi-Engine Support', 'MapReduce only', 'MR, Spark, Tez, Flink, etc.'],
      ['Scale Limit', '~4,000 nodes', '10,000+ nodes'],
    ],
    takeaway: 'Separating cluster resource allocation from job monitoring unlocked modern Hadoop.',
  },
  {
    id: 'cmp-nn-dn',
    title: 'NameNode vs. DataNode',
    unitIds: ['unit-2'],
    headers: ['Property', 'NameNode (Master)', 'DataNode (Worker)'],
    rows: [
      ['Stores', 'Metadata ONLY (namespace, block map)', 'Actual raw data blocks'],
      ['Storage Medium', 'RAM + FSImage/EditLog on disk', 'Local disks across worker nodes'],
      ['Count in Cluster', '1 Active (+ optional Standby HA)', 'Many (dozens to thousands)'],
    ],
    takeaway: 'Clients ask NameNode WHERE blocks live, then transfer data directly from DataNodes.',
  },
  {
    id: 'cmp-part-bucket',
    title: 'Hive Partitioning vs. Bucketing',
    unitIds: ['unit-4'],
    headers: ['Feature', 'Partitioning', 'Bucketing'],
    rows: [
      ['Storage Layout', 'Subdirectories per distinct value', 'Fixed count of hash files'],
      ['Distribution', 'Exact column value', 'hash(column) % num_buckets'],
      ['Ideal Column', 'Low cardinality (state, section)', 'High cardinality (emp_id, user_id)'],
    ],
    takeaway: 'Combine both for massive analytical tables: partition by year/dept, bucket by emp_id.',
  },
  {
    id: 'cmp-managed-ext',
    title: 'Managed (Internal) vs. External Hive Tables',
    unitIds: ['unit-4'],
    headers: ['Property', 'Managed Table', 'External Table'],
    rows: [
      ['Ownership', 'Hive owns data & metadata', 'Hive owns metadata only'],
      ['DROP TABLE Effect', 'Deletes metadata AND HDFS data', 'Deletes metadata ONLY (data safe)'],
      ['TRUNCATE Allowed?', 'Yes', 'No'],
    ],
    takeaway: 'Always use External tables when data is shared across Hive, Spark, and Pig.',
  },
  {
    id: 'cmp-hbase-cass',
    title: 'Apache HBase vs. Apache Cassandra',
    unitIds: ['unit-5', 'unit-6'],
    headers: ['Dimension', 'Apache HBase', 'Apache Cassandra'],
    rows: [
      ['Architecture', 'Master–worker (HMaster + RegionServers + ZooKeeper)', 'Peer-to-peer masterless ring (Gossip)'],
      ['Storage Engine', 'HDFS (HFiles)', 'Local disk (SSTables)'],
      ['CAP Focus', 'CP (strong row-level consistency)', 'AP (high availability, tunable consistency)'],
      ['Query Language', 'Shell / Java API (no native SQL)', 'CQL (SQL-like)'],
    ],
    takeaway: 'Choose HBase when already running HDFS needing strong consistency; choose Cassandra for multi-DC always-on writes.',
  },
  {
    id: 'cmp-pk-cc',
    title: 'Cassandra Partition Key vs. Clustering Column',
    unitIds: ['unit-6'],
    headers: ['Feature', 'Partition Key', 'Clustering Column'],
    rows: [
      ['Controls', 'Node placement across token ring', 'Sort order inside a single partition'],
      ['Query Filter', 'Equality (= or IN)', 'Range (>, <, BETWEEN) & ORDER BY'],
    ],
    takeaway: 'Model every table so your main SELECT hits a single partition key.',
  },
];

export const FLASHCARDS: FlashcardItem[] = [
  { id: 'fc-01', unitId: 'unit-1', category: 'Term', front: "What are the 5 V's of Big Data?", back: 'Volume, Velocity, Variety, Veracity, Value.', extra: 'Veracity = trust/quality; Value = actionable insight.' },
  { id: 'fc-02', unitId: 'unit-1', category: 'Architecture', front: 'Name the 4 core modules of Apache Hadoop.', back: 'Hadoop Common, HDFS, YARN, MapReduce.' },
  { id: 'fc-03', unitId: 'unit-1', category: 'Term', front: 'Schema-on-Write vs Schema-on-Read?', back: 'RDBMS validates before insert (on-write); Hadoop/Hive stores raw data and parses at query time (on-read).' },
  { id: 'fc-04', unitId: 'unit-2', category: 'Architecture', front: 'What does the Secondary NameNode actually do?', back: 'Checkpointing: merges FSImage + EditLog so EditLog stays bounded. It is NOT a hot standby backup.' },
  { id: 'fc-05', unitId: 'unit-2', category: 'Command', front: 'What is octal for `rwxr-xrw-`?', back: '756 (rwx=7, r-x=5, rw-=6).' },
  { id: 'fc-06', unitId: 'unit-2', category: 'Command', front: 'Which command merges an HDFS dir into one local file?', back: 'hdfs dfs -getmerge /HDFS_dir local_file.txt' },
  { id: 'fc-07', unitId: 'unit-2', category: 'Command', front: 'How do you check the result of `hdfs dfs -test -z`?', back: 'Run `echo $?` (0 = empty/true, 1 = non-empty/false).' },
  { id: 'fc-08', unitId: 'unit-2', category: 'Viva', front: 'Why must a MapReduce output dir NOT pre-exist?', back: 'Prevents accidentally overwriting expensive prior results (FileAlreadyExistsException).' },
  { id: 'fc-09', unitId: 'unit-3', category: 'Term', front: 'Which Writable replaces Java String?', back: 'org.apache.hadoop.io.Text' },
  { id: 'fc-10', unitId: 'unit-3', category: 'Architecture', front: 'What replaced JobTracker & TaskTracker in Hadoop 2/3?', back: 'ResourceManager + per-job ApplicationMaster + NodeManager (Containers).' },
  { id: 'fc-11', unitId: 'unit-3', category: 'Viva', front: 'When do int and long overflow for factorial?', back: 'int overflows at 13!; long overflows at 21!. Use BigInteger.' },
  { id: 'fc-12', unitId: 'unit-3', category: 'Command', front: 'Command to compile Java MR code?', back: 'javac -classpath "$(hadoop classpath)" -d classes MyJob.java' },
  { id: 'fc-13', unitId: 'unit-4', category: 'Query Syntax', front: 'Two settings needed for pure dynamic partitioning?', back: 'SET hive.exec.dynamic.partition=true; SET hive.exec.dynamic.partition.mode=nonstrict;' },
  { id: 'fc-14', unitId: 'unit-4', category: 'Viva', front: 'Effect of DROP TABLE on Managed vs External Hive table?', back: 'Managed deletes metadata + data. External deletes metadata only.' },
  { id: 'fc-15', unitId: 'unit-4', category: 'Query Syntax', front: 'Clause to bucket by emp_id into 4 buckets?', back: 'CLUSTERED BY (emp_id) INTO 4 BUCKETS' },
  { id: 'fc-16', unitId: 'unit-4', category: 'Viva', front: 'Why does DELETE FROM fail on plain TEXTFILE Hive tables?', back: 'Row-level DELETE requires ACID ORC transactional tables (otherwise use INSERT OVERWRITE).' },
  { id: 'fc-17', unitId: 'unit-5', category: 'Architecture', front: 'HBase Write Path order?', back: 'Client -> RegionServer -> WAL (HDFS) -> MemStore -> ACK -> flush HFile.' },
  { id: 'fc-18', unitId: 'unit-5', category: 'Command', front: 'PrefixFilter vs SingleColumnValueFilter?', back: 'PrefixFilter matches row-key prefix; SingleColumnValueFilter matches a cell value.' },
  { id: 'fc-19', unitId: 'unit-5', category: 'Command', front: 'Two steps required to drop an active HBase table?', back: "1) disable 'Table'   2) drop 'Table'" },
  { id: 'fc-20', unitId: 'unit-5', category: 'Term', front: 'Unit of HBase TTL?', back: 'Seconds (physically purged on Major Compaction).' },
  { id: 'fc-21', unitId: 'unit-6', category: 'Architecture', front: 'Cassandra strong consistency quorum formula?', back: 'R + W > RF, where QUORUM = floor(RF / 2) + 1.' },
  { id: 'fc-22', unitId: 'unit-6', category: 'Term', front: 'What is a Tombstone in Cassandra?', back: 'A deletion marker in immutable SSTables; cleared during compaction after gc_grace_seconds.' },
  { id: 'fc-23', unitId: 'unit-6', category: 'Query Syntax', front: 'Partition Key vs Clustering Column?', back: 'Partition key decides WHICH node stores rows; clustering column decides SORT ORDER inside that partition.' },
  { id: 'fc-24', unitId: 'unit-6', category: 'Architecture', front: 'STCS vs LCS vs TWCS compaction?', back: 'STCS: write-heavy (default). LCS: read-heavy. TWCS: time-series & TTL data.' },
];

export const GLOSSARY_ITEMS: GlossaryItem[] = [
  { term: 'ApplicationMaster', unitId: 'unit-3', definition: 'Per-application YARN coordinator negotiating containers and tracking task execution/retries.' },
  { term: 'Block Report', unitId: 'unit-2', definition: 'Periodic inventory sent by a DataNode listing every HDFS block it stores.' },
  { term: 'Bloom Filter', unitId: 'unit-6', definition: 'Compact probabilistic bitset letting HBase/Cassandra quickly skip SSTables/HFiles guaranteed not to contain a key.' },
  { term: 'Bucketing', unitId: 'unit-4', definition: 'Hash-based distribution of Hive rows into a fixed number of files via CLUSTERED BY ... INTO N BUCKETS.' },
  { term: 'Clustering Column', unitId: 'unit-6', definition: 'Primary key column(s) after the partition key controlling physical row sort order inside a partition.' },
  { term: 'Column Family', unitId: 'unit-5', definition: 'Physical grouping of columns in HBase declared at table creation and stored in its own HFile store.' },
  { term: 'Combiner', unitId: 'unit-2', definition: 'Optional local mini-reducer reducing Mapper output before Shuffle & Sort.' },
  { term: 'Commit Log', unitId: 'unit-6', definition: 'Append-only crash-durability log written first during every Cassandra mutation.' },
  { term: 'Compaction', unitId: 'unit-6', definition: 'Merging immutable SSTables/HFiles to discard stale versions and purge expired tombstones.' },
  { term: 'Data Locality', unitId: 'unit-1', definition: 'Running compute directly on the node or rack storing the target HDFS block.' },
  { term: 'EditLog', unitId: 'unit-2', definition: 'Append-only NameNode journal logging namespace modifications since the last FSImage snapshot.' },
  { term: 'FSImage', unitId: 'unit-2', definition: 'Persistent snapshot of the full HDFS namespace directory tree and block mappings.' },
  { term: 'Gossip Protocol', unitId: 'unit-6', definition: 'Peer-to-peer protocol syncing Cassandra cluster state with up to 3 peers every second.' },
  { term: 'HDFS', unitId: 'unit-2', definition: 'Hadoop Distributed File System — fault-tolerant replicated block storage across commodity nodes.' },
  { term: 'HFile', unitId: 'unit-5', definition: 'Immutable, sorted, indexed on-disk file format holding HBase column-family data inside HDFS.' },
  { term: 'Hive Metastore', unitId: 'unit-4', definition: 'RDBMS catalog storing Hive schemas, types, partition locations, and table properties.' },
  { term: 'InputSplit', unitId: 'unit-2', definition: 'Logical slice of input data fed to a single MapReduce Mapper task.' },
  { term: 'JobTracker', unitId: 'unit-2', definition: 'Legacy Hadoop 1.x (MRv1) master combining resource management and job scheduling (replaced by YARN).' },
  { term: 'Keyspace', unitId: 'unit-6', definition: 'Top-level Cassandra namespace defining replication strategy and replication factor.' },
  { term: 'MemStore / Memtable', unitId: 'unit-5', definition: 'In-memory sorted write buffer absorbing recent mutations before flushing to disk (HFile / SSTable).' },
  { term: 'Partition Key', unitId: 'unit-6', definition: 'First element of Cassandra PRIMARY KEY hashed to determine which replica nodes hold a row.' },
  { term: 'Partition Pruning', unitId: 'unit-4', definition: 'Hive optimization scanning only partition directories matching a WHERE clause filter.' },
  { term: 'PrefixFilter', unitId: 'unit-5', definition: 'HBase scan filter returning rows whose row key begins with a specified prefix.' },
  { term: 'Quorum (R + W > RF)', unitId: 'unit-6', definition: 'Overlap condition ensuring strong consistency when read plus write ACKs exceed replication factor.' },
  { term: 'Rack Awareness', unitId: 'unit-2', definition: 'HDFS replica placement spreading copies across racks to tolerate both node and rack failures.' },
  { term: 'Secondary NameNode', unitId: 'unit-2', definition: 'Checkpointing daemon merging FSImage + EditLog; NOT a failover standby.' },
  { term: 'SSTable', unitId: 'unit-6', definition: 'Sorted String Table — immutable sorted on-disk file written when a Cassandra Memtable flushes.' },
  { term: 'Tombstone', unitId: 'unit-6', definition: 'Marker written during DELETE so immutable SSTables know a cell was deleted.' },
  { term: 'TTL (Time To Live)', unitId: 'unit-5', definition: 'Column-family expiration timer in seconds automatically hiding old HBase cells.' },
  { term: 'VNodes (Virtual Nodes)', unitId: 'unit-6', definition: 'Multiple token ranges per Cassandra node ensuring balanced load distribution and smoother recovery.' },
  { term: 'WAL (Write-Ahead Log)', unitId: 'unit-5', definition: 'HDFS durability log recording HBase mutations before applying them to MemStore.' },
  { term: 'Writable', unitId: 'unit-3', definition: 'Fast, compact Hadoop binary serialization interface replacing standard Java serialization.' },
  { term: 'YARN', unitId: 'unit-3', definition: 'Yet Another Resource Negotiator — cluster resource management layer introduced in Hadoop 2.x.' },
];
