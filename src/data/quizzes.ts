import type { QuizQuestion } from '../types/course';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // UNIT I
  {
    id: 'q1-1', unitId: 'unit-1', topic: 'Types of Data', type: 'mcq', difficulty: 'Basic',
    question: 'Which of the following is the BEST example of semi-structured data?',
    options: ['A relational SQL marks table', 'Website access logs and JSON API responses', 'A 4K CCTV video file', 'An Excel payroll sheet with strict columns'],
    correctIndex: 1, hint: 'Look for self-describing tags or key-value markers without rigid tables.',
    explanation: 'JSON, XML, and website server logs contain structured markers/tags without enforcing a fixed relational table schema.'
  },
  {
    id: 'q1-2', unitId: 'unit-1', topic: "5 V's", type: 'mcq', difficulty: 'Basic',
    question: 'A bank receives fake bot reviews and missing salary entries in its analytics pipeline. Which V of Big Data does this problem directly represent?',
    options: ['Volume', 'Velocity', 'Veracity', 'Variety'],
    correctIndex: 2, hint: 'Think about trustworthiness and data quality.',
    explanation: 'Veracity captures data accuracy, noise, completeness, and trustworthiness.'
  },
  {
    id: 'q1-3', unitId: 'unit-1', topic: 'Components', type: 'mcq', difficulty: 'Intermediate',
    question: 'Which core Hadoop module acts as the shared library base for HDFS, YARN, and MapReduce?',
    options: ['Hadoop Common', 'Hive Metastore', 'ZooKeeper', 'Pig Latin'],
    correctIndex: 0, hint: 'All other modules depend on its Java utilities and RPC layer.',
    explanation: 'Hadoop Common contains shared Java libraries, configuration APIs, and filesystem abstractions.'
  },
  {
    id: 'q1-4', unitId: 'unit-1', topic: 'Hadoop Modes', type: 'true-false', difficulty: 'Basic',
    question: 'In Hadoop Standalone (Local) mode, NameNode and DataNode daemons must both be running.',
    options: ['True', 'False'],
    correctIndex: 1, hint: 'Standalone mode is meant for single-JVM local debugging.',
    explanation: 'False. Standalone mode launches zero daemons and runs directly against the local OS filesystem.'
  },
  {
    id: 'q1-5', unitId: 'unit-1', topic: 'Installation', type: 'command', difficulty: 'Intermediate',
    question: 'Which XML configuration file stores the `fs.defaultFS` property (`hdfs://localhost:9000`)?',
    options: ['hdfs-site.xml', 'core-site.xml', 'mapred-site.xml', 'yarn-site.xml'],
    correctIndex: 1, hint: 'It controls core Hadoop properties shared by all modules.',
    explanation: 'core-site.xml specifies the default filesystem URI (`fs.defaultFS`).'
  },
  {
    id: 'q1-6', unitId: 'unit-1', topic: 'Installation', type: 'mcq', difficulty: 'Intermediate',
    question: 'What is the default NameNode Web UI port in Apache Hadoop 3.3.x?',
    options: ['50070', '8088', '9870', '9000'],
    correctIndex: 2, hint: 'Hadoop 3 shifted the old Hadoop 2 port 50070 to a new number.',
    explanation: 'Hadoop 3.x uses port 9870 for the NameNode Web UI (port 8088 is ResourceManager UI; 9000 is RPC).'
  },
  {
    id: 'q1-7', unitId: 'unit-1', topic: 'Troubleshooting', type: 'error-id', difficulty: 'Advanced',
    question: 'You ran `hdfs namenode -format` a second time on a working lab cluster and now `DataNode` is missing from `jps`. What is the cause?',
    options: ['SSH key expired', 'clusterID mismatch between NameNode and DataNode VERSION files', 'Java 11 does not support DataNode', 'mapred-site.xml was overwritten'],
    correctIndex: 1, hint: 'Formatting regenerates metadata identifiers.',
    explanation: 'Re-formatting assigns a brand-new clusterID to the NameNode that conflicts with the existing DataNode VERSION file.'
  },
  {
    id: 'q1-8', unitId: 'unit-1', topic: 'Hadoop vs RDBMS', type: 'scenario', difficulty: 'Intermediate',
    question: 'A system must run millisecond single-row ATM debit updates with strict ACID guarantees. Which tool is best?',
    options: ['HDFS + MapReduce', 'Traditional RDBMS (OLTP)', 'Apache Hive on TEXTFILE', 'CLI WordCount'],
    correctIndex: 1, hint: 'Hadoop targets high-throughput batch analytics, not millisecond transactions.',
    explanation: 'Relational databases excel at low-latency ACID OLTP transactions.'
  },

  // UNIT II
  {
    id: 'q2-1', unitId: 'unit-2', topic: 'HDFS Architecture', type: 'mcq', difficulty: 'Basic',
    question: 'What is the true responsibility of the Secondary NameNode?',
    options: ['Instant automatic failover backup', 'Storing extra block replicas', 'Checkpointing (merging FSImage + EditLog)', 'Running Reducer tasks'],
    correctIndex: 2, hint: 'It prevents the EditLog from growing indefinitely.',
    explanation: 'Secondary NameNode periodically merges FSImage and EditLog; HA failover requires Active+Standby NameNodes + ZooKeeper/QJM.'
  },
  {
    id: 'q2-2', unitId: 'unit-2', topic: 'Block Math', type: 'mcq', difficulty: 'Intermediate',
    question: 'A 300 MB file is stored in HDFS with 128 MB block size and replication factor 3. How many blocks and total replicated storage?',
    options: ['2 blocks, 600 MB', '3 blocks, 900 MB', '3 blocks, 1,152 MB', '4 blocks, 900 MB'],
    correctIndex: 1, hint: 'Check ceil(300 / 128) and remember unused space inside the final block is NOT allocated on disk.',
    explanation: 'ceil(300/128) = 3 blocks (128 + 128 + 44 MB). Total replicated disk used = 300 MB × 3 = 900 MB!'
  },
  {
    id: 'q2-3', unitId: 'unit-2', topic: 'HDFS Commands', type: 'command', difficulty: 'Basic',
    question: 'What is the octal numeric permission corresponding to `rwxr-xrw-`?',
    options: ['754', '755', '756', '764'],
    correctIndex: 2, hint: 'r=4, w=2, x=1. Evaluate each 3-character group separately.',
    explanation: 'Owner rwx = 7, Group r-x = 5, Others rw- = 4+2+0 = 6 -> 756.'
  },
  {
    id: 'q2-4', unitId: 'unit-2', topic: 'HDFS Commands', type: 'command', difficulty: 'Intermediate',
    question: 'Which command combines all files inside `/University` into a single local file `mergedata.txt`?',
    options: ['hdfs dfs -get /University mergedata.txt', 'hdfs dfs -getmerge /University mergedata.txt', 'hdfs dfs -cat /University > mergedata.txt', 'hdfs dfs -appendToFile /University mergedata.txt'],
    correctIndex: 1, hint: 'Look for the merge keyword.',
    explanation: '`-getmerge` concatenates all files in an HDFS source directory into one local destination file.'
  },
  {
    id: 'q2-5', unitId: 'unit-2', topic: 'HDFS Tests', type: 'mcq', difficulty: 'Intermediate',
    question: 'What does `hdfs dfs -test -z /University/Courses.txt` return via `$?` if the file is 0 bytes (empty)?',
    options: ['Prints "TRUE"', 'Exit code 0', 'Exit code 1', 'Prints "0"'],
    correctIndex: 1, hint: 'Unix test commands communicate via exit status.',
    explanation: '`-test` produces no stdout; exit status 0 means TRUE (empty).'
  },
  {
    id: 'q2-6', unitId: 'unit-2', topic: 'Architecture Generations', type: 'architecture', difficulty: 'Basic',
    question: 'JobTracker and TaskTracker belong exclusively to which Hadoop generation?',
    options: ['Hadoop 1.x (Legacy MRv1)', 'Hadoop 2.x YARN only', 'Hadoop 3.x only', 'Apache HBase'],
    correctIndex: 0, hint: 'YARN replaced them with ResourceManager and NodeManager.',
    explanation: 'JobTracker and TaskTracker existed only in MRv1 (Hadoop 1.x).'
  },
  {
    id: 'q2-7', unitId: 'unit-2', topic: 'WordCount CLI', type: 'error-id', difficulty: 'Basic',
    question: 'Running WordCount throws `FileAlreadyExistsException: Output directory already exists`. How do you fix it?',
    options: ['Format the NameNode', 'Delete the old output directory or specify a new path', 'Increase block size', 'Run with -f flag'],
    correctIndex: 1, hint: 'MapReduce protects prior outputs from overwriting.',
    explanation: 'Run `hdfs dfs -rm -r /output_path` or pass a brand-new output directory name.'
  },
  {
    id: 'q2-8', unitId: 'unit-2', topic: 'MapReduce Pipeline', type: 'true-false', difficulty: 'Intermediate',
    question: 'A Combiner is guaranteed to always run inside every MapReduce job once configured.',
    options: ['True', 'False'],
    correctIndex: 1, hint: 'Hadoop treats Combiner strictly as an optional optimization.',
    explanation: 'False. The framework may invoke the Combiner 0, 1, or multiple times depending on spill behavior.'
  },

  // UNIT III
  {
    id: 'q3-1', unitId: 'unit-3', topic: 'Writables', type: 'mcq', difficulty: 'Basic',
    question: 'Which Hadoop Writable class replaces Java `String`?',
    options: ['StringWritable', 'CharWritable', 'Text', 'Utf8Writable'],
    correctIndex: 2, hint: 'It is a short 4-letter class name in `org.apache.hadoop.io`.',
    explanation: '`org.apache.hadoop.io.Text` is Hadoop’s UTF-8 serializable string type.'
  },
  {
    id: 'q3-2', unitId: 'unit-3', topic: 'Mapper Signature', type: 'command', difficulty: 'Intermediate',
    question: 'In `Mapper<LongWritable, Text, Text, IntWritable>`, what does `LongWritable` represent?',
    options: ['Total lines in file', 'Byte offset of the current line', 'Word frequency count', 'Reducer ID'],
    correctIndex: 1, hint: 'Default `TextInputFormat` generates this key automatically.',
    explanation: 'LongWritable holds the starting byte offset of the input line inside the HDFS file.'
  },
  {
    id: 'q3-3', unitId: 'unit-3', topic: 'Factorial Overflow', type: 'code-output', difficulty: 'Intermediate',
    question: 'What is the smallest `n` that overflows a signed 64-bit Java `long` when computing `n!`?',
    options: ['13', '17', '21', '50'],
    correctIndex: 2, hint: '20! ≈ 2.43 × 10^18, while Long.MAX_VALUE ≈ 9.22 × 10^18.',
    explanation: '21! exceeds Long.MAX_VALUE; use `BigInteger` for n > 20. (32-bit `int` overflows at 13!.)'
  },
  {
    id: 'q3-4', unitId: 'unit-3', topic: 'Armstrong Number', type: 'code-output', difficulty: 'Basic',
    question: 'Why is 1634 an Armstrong number?',
    options: ['1+6+3+4 = 14', '1³+6³+3³+4³ = 1634', '1⁴+6⁴+3⁴+4⁴ = 1634', '16² + 34² = 1634'],
    correctIndex: 2, hint: 'Count the number of digits `d`.',
    explanation: '1634 has 4 digits: 1 + 1296 + 81 + 256 = 1634.'
  },
  {
    id: 'q3-5', unitId: 'unit-3', topic: 'YARN', type: 'architecture', difficulty: 'Intermediate',
    question: 'Which YARN component runs ONE instance per submitted application to negotiate task containers?',
    options: ['ResourceManager', 'NodeManager', 'ApplicationMaster', 'Secondary NameNode'],
    correctIndex: 2, hint: 'If it crashes, only that single job is affected.',
    explanation: 'The ApplicationMaster manages lifecycle, container requests, and task retries for one specific application.'
  },
  {
    id: 'q3-6', unitId: 'unit-3', topic: 'YARN Schedulers', type: 'mcq', difficulty: 'Intermediate',
    question: 'Which YARN scheduler is the default in Apache Hadoop 3.x?',
    options: ['FIFO Scheduler', 'Capacity Scheduler', 'Round-Robin Scheduler', 'Shortest Job First'],
    correctIndex: 1, hint: 'Uses hierarchical queues with guaranteed % resource shares.',
    explanation: 'Capacity Scheduler is Hadoop 3’s default multi-tenant scheduler.'
  },
  {
    id: 'q3-7', unitId: 'unit-3', topic: 'Build Commands', type: 'command', difficulty: 'Basic',
    question: 'Which command dynamically injects all Hadoop libraries while compiling a Java MapReduce file?',
    options: ['javac -cp "$(hadoop classpath)" MyJob.java', 'java -jar MyJob.java', 'hdfs dfs -compile MyJob.java', 'yarn build MyJob.java'],
    correctIndex: 0, hint: 'Use `javac` with the output of `hadoop classpath`.',
    explanation: '`hadoop classpath` prints the exact JAR directories needed by `javac`.'
  },

  // UNIT IV
  {
    id: 'q4-1', unitId: 'unit-4', topic: 'Managed vs External', type: 'mcq', difficulty: 'Basic',
    question: 'What happens when you run `DROP TABLE` on an EXTERNAL Hive table?',
    options: ['Deletes both metadata and HDFS files', 'Deletes metadata only; HDFS files stay intact', 'Throws an error', 'Moves files to Recycle Bin'],
    correctIndex: 1, hint: 'Hive does not own external data.',
    explanation: 'Dropping an External table removes only Metastore metadata while preserving underlying HDFS files.'
  },
  {
    id: 'q4-2', unitId: 'unit-4', topic: 'Dynamic Partitioning', type: 'query', difficulty: 'Intermediate',
    question: 'In a dynamic partition `INSERT`, where MUST the partition column appear in the `SELECT` list?',
    options: ['First column', 'Anywhere', 'Last column', 'Omitted completely'],
    correctIndex: 2, hint: 'Hive maps trailing columns positionally.',
    explanation: 'Dynamic partition columns must appear LAST in `SELECT`.'
  },
  {
    id: 'q4-3', unitId: 'unit-4', topic: 'Bucketing', type: 'mcq', difficulty: 'Basic',
    question: 'Which column is the BEST candidate for Hive bucketing (`INTO 4 BUCKETS`)?',
    options: ['gender', 'country', 'emp_id', 'section (A/B/C)'],
    correctIndex: 2, hint: 'Bucketing excels on high-cardinality columns.',
    explanation: 'High-cardinality identifiers like `emp_id` distribute evenly across hash buckets without creating millions of folders.'
  },
  {
    id: 'q4-4', unitId: 'unit-4', topic: 'Hive Operators', type: 'query', difficulty: 'Basic',
    question: 'In Set B Q4 (`employee_data`), how many employees satisfy `department = \'IT\' AND salary > 75000`?',
    options: ['0', '1 (Charlie)', '2 (Bob and Charlie)', '4'],
    correctIndex: 1, hint: 'Check Bob (70000) vs Charlie (80000).',
    explanation: 'Only Charlie (emp_id 103, salary 80000) satisfies both conditions.'
  },
  {
    id: 'q4-5', unitId: 'unit-4', topic: 'ACID Delete', type: 'error-id', difficulty: 'Advanced',
    question: 'Why does `DELETE FROM weather_info WHERE street = \'Regent Street\'` fail on a standard TEXTFILE Hive table?',
    options: ['Wrong string quotes', 'Row-level DELETE requires a transactional ACID ORC table', 'Missing semicolon', 'Hive has no WHERE clause'],
    correctIndex: 1, hint: 'HDFS files are append-only by default.',
    explanation: 'Use either a transactional ORC ACID table or rewrite the table using `INSERT OVERWRITE ... WHERE street <> \'Regent Street\'`.'
  },
  {
    id: 'q4-6', unitId: 'unit-4', topic: 'Sorting', type: 'mcq', difficulty: 'Intermediate',
    question: 'Which HiveQL clause guarantees a GLOBAL sort across the entire result set (using 1 Reducer)?',
    options: ['SORT BY', 'ORDER BY', 'DISTRIBUTE BY', 'GROUP BY'],
    correctIndex: 1, hint: 'Think carefully: local vs global sort.',
    explanation: '`ORDER BY` enforces global ordering using 1 Reducer; `SORT BY` sorts locally per Reducer.'
  },
  {
    id: 'q4-7', unitId: 'unit-4', topic: 'Data Types', type: 'mcq', difficulty: 'Basic',
    question: 'Which Hive complex data type stores named fields of different types (like `city:STRING, pin:INT`)?',
    options: ['ARRAY', 'MAP', 'STRUCT', 'UNIONTYPE'],
    correctIndex: 2, hint: 'Fields are accessed using dot notation (`addr.city`).',
    explanation: '`STRUCT` groups heterogeneous named fields together.'
  },

  // UNIT V
  {
    id: 'q5-1', unitId: 'unit-5', topic: 'Data Model', type: 'mcq', difficulty: 'Basic',
    question: 'Which schema element MUST be declared upfront when creating an HBase table?',
    options: ['Column qualifiers', 'Row keys', 'Column families', 'Cell values'],
    correctIndex: 2, hint: 'Qualifiers are added dynamically during `put`.',
    explanation: 'Column families define physical HFile storage groups and must be specified during `create` (or `alter`).'
  },
  {
    id: 'q5-2', unitId: 'unit-5', topic: 'Architecture', type: 'architecture', difficulty: 'Intermediate',
    question: 'In the HBase Write Path, what ensures durability if a RegionServer crashes before MemStore flushes?',
    options: ['BlockCache', 'Write-Ahead Log (WAL)', 'HMaster cache', 'PrefixFilter'],
    correctIndex: 1, hint: 'Mutations are appended to this HDFS log first.',
    explanation: 'WAL records every mutation persistently on HDFS before returning ACK.'
  },
  {
    id: 'q5-3', unitId: 'unit-5', topic: 'Shell Commands', type: 'error-id', difficulty: 'Basic',
    question: 'What happens if you run `drop \'Student\'` while the table is still enabled?',
    options: ['Drops immediately', 'Throws TableNotDisabledException', 'Truncates instead', 'Disables automatically'],
    correctIndex: 1, hint: 'Two-step deletion safety rule.',
    explanation: 'You must always execute `disable \'Student\'` before `drop \'Student\'`.'
  },
  {
    id: 'q5-4', unitId: 'unit-5', topic: 'Filtering', type: 'mcq', difficulty: 'Intermediate',
    question: 'Which HBase filter checks ONLY the leading bytes of the row key?',
    options: ['SingleColumnValueFilter', 'PrefixFilter', 'TimestampFilter', 'TTLFilter'],
    correctIndex: 1, hint: 'Named after matching the start of sorted keys.',
    explanation: '`PrefixFilter` filters rows matching a given row-key prefix.'
  },
  {
    id: 'q5-5', unitId: 'unit-5', topic: 'TTL', type: 'mcq', difficulty: 'Intermediate',
    question: 'In what time unit is HBase `TTL` configured on a column family?',
    options: ['Milliseconds', 'Seconds', 'Minutes', 'Hours'],
    correctIndex: 1, hint: '1 hour = 3600.',
    explanation: 'HBase TTL is specified strictly in seconds.'
  },
  {
    id: 'q5-6', unitId: 'unit-5', topic: 'Compaction', type: 'true-false', difficulty: 'Intermediate',
    question: 'Major compaction physically removes deleted tombstones and TTL-expired cells from disk.',
    options: ['True', 'False'],
    correctIndex: 0, hint: 'Compare Minor vs Major compaction.',
    explanation: 'True. Reads hide expired cells immediately, and Major Compaction reclaims disk space by purging them.'
  },
  {
    id: 'q5-7', unitId: 'unit-5', topic: 'Java API', type: 'command', difficulty: 'Advanced',
    question: 'In HBase 2.x Java API, which builder creates a table descriptor?',
    options: ['HTableBuilder', 'TableDescriptorBuilder', 'RegionBuilder', 'HBaseSchemaMaker'],
    correctIndex: 1, hint: 'Replaces deprecated HTableDescriptor.',
    explanation: '`TableDescriptorBuilder.newBuilder(tableName)` is the modern HBase 2.x API.'
  },

  // UNIT VI
  {
    id: 'q6-1', unitId: 'unit-6', topic: 'Architecture', type: 'architecture', difficulty: 'Basic',
    question: 'Which statement accurately describes Apache Cassandra’s topology?',
    options: ['Single NameNode master + DataNodes', 'Masterless peer-to-peer token ring', 'Active HMaster + ZooKeeper', 'Centralized primary replica only'],
    correctIndex: 1, hint: 'Every node can serve as Coordinator.',
    explanation: 'Cassandra uses a decentralized peer-to-peer ring with no single point of failure.'
  },
  {
    id: 'q6-2', unitId: 'unit-6', topic: 'Quorum Math', type: 'mcq', difficulty: 'Intermediate',
    question: 'Given RF = 3, W = QUORUM, R = QUORUM: what is `R + W`, and is strong consistency guaranteed?',
    options: ['R + W = 2 (No)', 'R + W = 3 (No)', 'R + W = 4 > 3 (Yes)', 'R + W = 6 > 3 (Yes)'],
    correctIndex: 2, hint: 'QUORUM = floor(3/2) + 1 = 2.',
    explanation: '2 + 2 = 4 > 3 satisfies `R + W > RF`, guaranteeing overlapping replica sets.'
  },
  {
    id: 'q6-3', unitId: 'unit-6', topic: 'Data Model', type: 'query', difficulty: 'Intermediate',
    question: 'In `PRIMARY KEY ((student_id), borrow_date, book_id)`, which column determines WHICH NODE stores the row?',
    options: ['borrow_date', 'book_id', 'student_id', 'department'],
    correctIndex: 2, hint: 'Look inside the inner parentheses.',
    explanation: '`student_id` is the Partition Key hashed to locate replica nodes; `borrow_date` and `book_id` are clustering columns.'
  },
  {
    id: 'q6-4', unitId: 'unit-6', topic: 'CQL', type: 'query', difficulty: 'Intermediate',
    question: 'Why does adding `book_id` after `borrow_date DESC` matter in Set B Q8?',
    options: ['Required for RF=2', 'Prevents two books borrowed on the same date from overwriting each other', 'Enables SQL JOINs', 'Replaces Commit Log'],
    correctIndex: 1, hint: 'Every primary key must uniquely identify a row.',
    explanation: 'Without `book_id`, borrowing a second book on the same date overwrites the first row.'
  },
  {
    id: 'q6-5', unitId: 'unit-6', topic: 'Compaction', type: 'mcq', difficulty: 'Intermediate',
    question: 'Which compaction strategy is BEST suited for TTL-expiring IoT time-series logs?',
    options: ['SizeTieredCompactionStrategy (STCS)', 'LeveledCompactionStrategy (LCS)', 'TimeWindowCompactionStrategy (TWCS)', 'HashCompactionStrategy'],
    correctIndex: 2, hint: 'Groups SSTables written in the same chronological window.',
    explanation: 'TWCS groups time-windowed data cleanly so fully expired SSTables can be dropped efficiently.'
  },
  {
    id: 'q6-6', unitId: 'unit-6', topic: 'Write Path', type: 'mcq', difficulty: 'Basic',
    question: 'During a Cassandra write, where is data persisted FIRST on disk for crash durability?',
    options: ['SSTable', 'Bloom filter', 'Commit Log', 'Partition Index'],
    correctIndex: 2, hint: 'Append-only log written alongside the in-memory Memtable.',
    explanation: 'Every write appends sequentially to the Commit Log and inserts into Memtable before acknowledging the client.'
  },
  {
    id: 'q6-7', unitId: 'unit-6', topic: 'Filtering', type: 'true-false', difficulty: 'Intermediate',
    question: 'Using `ALLOW FILTERING` on a large production Cassandra table is fast and recommended.',
    options: ['True', 'False'],
    correctIndex: 1, hint: 'It scans partitions across the whole cluster.',
    explanation: 'False. Design tables around query partition keys instead of relying on `ALLOW FILTERING`.'
  },
];

// Check exact count: 8+8+7+7+7+7 = 44 rich multi-type questions across all 6 units
