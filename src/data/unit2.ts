import type { UnitData } from '../types/course';

export const UNIT_2: UnitData = {
  id: 'unit-2',
  roman: 'II',
  number: 2,
  title: 'Hadoop Architecture',
  shortTitle: 'Hadoop Architecture',
  description:
    'Exhaustive Unit II textbook covering overall Hadoop architecture, HDFS internals (NameNode, DataNode, Secondary NameNode checkpointing, block math, rack awareness, Read/Write steps, HA), all 25+ HDFS CLI commands, the MapReduce pipeline, dedicated MapReduce terminology, MRv1 vs YARN daemons, and CLI Word Count.',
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
  chapters: [
    {
      id: 'u2-ch1',
      unitId: 'unit-2',
      number: 1,
      title: 'Overall Hadoop Architecture',
      summary:
        'Understand how storage (HDFS), resource management (YARN), processing (MapReduce), and distributed worker nodes interlock to process massive datasets in parallel.',
      estimatedMinutes: 12,
      coMappings: ['CO2', 'CO3'],
      officialTopic: 'Hadoop Architecture',
      steps: [
        {
          id: 'u2c1-simple',
          type: 'simple',
          title: '1. Simple Explanation',
          paragraphs: [
            'Hadoop organizes a cluster of commodity machines around a **master–worker architecture**. Instead of separating storage servers from compute servers, Hadoop **co-locates HDFS DataNodes and YARN NodeManagers on the exact same physical machines** so computation runs directly where data already sits.',
          ],
        },
        {
          id: 'u2c1-diagram',
          type: 'diagram',
          title: '2. Hadoop Architecture & Ecosystem Stack',
          diagramId: 'hadoop-ecosystem',
        },
        {
          id: 'u2c1-table',
          type: 'table',
          title: '3. Architectural Layer Breakdown',
          table: {
            caption: 'Relationship Between Storage, Processing, Resource Management & Nodes',
            headers: ['Layer', 'Core Module', 'Master Daemon', 'Worker Daemon', 'Primary Responsibility'],
            rows: [
              ['**Storage**', 'HDFS', '**NameNode**', '**DataNode**', 'Split files into replicated blocks and track metadata'],
              ['**Resource Mgmt**', 'YARN', '**ResourceManager**', '**NodeManager**', 'Allocate RAM/vCore Containers and monitor node health'],
              ['**Processing**', 'MapReduce v2', '**ApplicationMaster** (per job)', 'Map / Reduce tasks in Containers', 'Parallel `(key, value)` transformation and aggregation'],
              ['**Shared Base**', 'Hadoop Common', 'N/A (Libraries)', 'N/A (Libraries)', 'Configuration, RPC, serialization, filesystem client APIs'],
            ],
          },
        },
      ],
    },
    {
      id: 'u2-ch2',
      unitId: 'unit-2',
      number: 2,
      title: 'HDFS — Hadoop Distributed File System',
      summary:
        'Master NameNode, DataNode, Secondary NameNode checkpointing, block storage, replication factor, heartbeats, block reports, rack awareness, step-by-step Read & Write operations, data locality, HA basics, and exact block-storage math.',
      estimatedMinutes: 20,
      coMappings: ['CO2', 'CO4'],
      officialTopic: 'Hadoop Storage: HDFS',
      steps: [
        {
          id: 'u2c2-def',
          type: 'definition',
          title: '1. Formal Definition & Why HDFS Is Required',
          callout: {
            kind: 'definition',
            title: 'HDFS (Hadoop Distributed File System)',
            body: '**HDFS** is a distributed, Java-based, **fault-tolerant** file system modeled on Google’s GFS. It stores multi-gigabyte to petabyte files reliably across clusters of commodity machines using large **blocks** (default **128 MB**), **replication** (default **RF = 3**), and a **write-once, read-many** sequential streaming model.',
          },
        },
        {
          id: 'u2c2-arch',
          type: 'diagram',
          title: '2. HDFS Master–Worker Architecture & Rack Awareness',
          diagramId: 'hdfs-architecture',
        },
        {
          id: 'u2c2-roles',
          type: 'list',
          title: '3. Core HDFS Components & Mechanisms',
          bullets: [
            '**NameNode (Master):** Keeps the entire namespace **in RAM**—directories, file permissions, and file-to-block-to-DataNode mappings. Persists state on disk via **FSImage** (full snapshot) and **EditLog** (append-only change journal). Never stores actual user file bytes.',
            '**DataNode (Worker):** Stores raw data blocks on local disks, handles direct client read/write streams, sends **Heartbeats** (every 3s default) to prove liveness, and transmits periodic **Block Reports** listing every block stored locally.',
            '**Secondary NameNode (Checkpointing Helper):** **NOT** a hot standby failover server! It periodically downloads `FSImage` + `EditLog`, merges them into a fresh compacted `FSImage`, and sends it back so `EditLog` does not grow unboundedly.',
            '**Block Storage:** Large **128 MB** blocks (64 MB in Hadoop 1.x) minimize NameNode metadata entries and maximize sequential disk read throughput.',
            '**Rack Awareness (RF = 3):** Replica 1 goes on the client’s node (or random node), Replica 2 goes on a **different rack**, and Replica 3 goes on a **different node inside that second rack**. Survives both single-node and whole-rack outages while minimizing inter-rack traffic.',
            '**Data Locality:** YARN prefers scheduling Map tasks **node-local** first, **rack-local** second, and **off-rack** only as a last resort.',
            '**High Availability (HA):** Eliminates the single-NameNode SPOF using **Active + Standby NameNodes** sharing edits via **Quorum Journal Manager (QJM)** with automatic failover coordinated by **ZooKeeper**.',
          ],
        },
        {
          id: 'u2c2-rw',
          type: 'diagram',
          title: '4. HDFS Write Pipeline Diagram',
          diagramId: 'hdfs-read-write',
        },
        {
          id: 'u2c2-write-steps',
          type: 'numbered',
          title: '5. Step-by-Step HDFS Write Operation',
          numbered: [
            'Client calls `create()` on `DistributedFileSystem` to register the new file path with the **NameNode**.',
            'NameNode verifies permissions and uniqueness, records metadata in **EditLog**, and returns a sorted list of target **DataNodes** (e.g., DN1, DN2, DN3 for RF = 3).',
            'Client splits data into packets (64 KB default) and streams packets to **DataNode 1**.',
            'DN1 writes each packet locally and **pipelines** (forwards) it to DN2; DN2 writes and forwards to DN3.',
            'Acknowledgements (**ACKs**) travel backwards along the pipeline (`DN3 -> DN2 -> DN1 -> Client`).',
            'When finished, client calls `close()`, and NameNode commits the final block mapping.',
          ],
        },
        {
          id: 'u2c2-read-steps',
          type: 'numbered',
          title: '6. Step-by-Step HDFS Read Operation',
          numbered: [
            'Client calls `open()` on `DistributedFileSystem`.',
            'NameNode returns the metadata locations of the first blocks, sorted **nearest to the client** (rack awareness).',
            'Client opens an RPC stream **directly to the closest DataNode** (data never flows through the NameNode!).',
            'Once Block 1 finishes, the client automatically disconnects and connects to the best DataNode holding Block 2.',
            'If a DataNode dies mid-read, the client transparently switches to the next healthy replica.',
          ],
        },
        {
          id: 'u2c2-math',
          type: 'math',
          title: '7. Block Count & Total Replicated Storage Formula',
          math: {
            latex: 'N_{\\text{blocks}} = \\left\\lceil \\frac{\\text{File Size}}{\\text{Block Size}} \\right\\rceil \\qquad \\text{Total Replicated Storage} = \\text{File Size} \\times RF',
            label: 'Exact HDFS Storage Math',
            explanation:
              'Important: The final partial block uses **only its actual bytes** on disk—never the full 128 MB block size! A 20 MB file with RF=3 consumes 60 MB, NOT 384 MB.',
          },
        },
        {
          id: 'u2c2-num',
          type: 'table',
          title: '8. Worked Numerical Example (500 MB, 128 MB Block, RF = 3)',
          table: {
            caption: 'Step-by-Step Block & Replica Storage Breakdown',
            headers: ['Block', 'Actual Data Size per Copy', 'Replica Count (RF = 3)', 'Total Disk Used'],
            rows: [
              ['Block 1 (`B1`)', '128 MB', '3 copies (e.g., DN1, DN3, DN4)', '384 MB'],
              ['Block 2 (`B2`)', '128 MB', '3 copies', '384 MB'],
              ['Block 3 (`B3`)', '128 MB', '3 copies', '384 MB'],
              ['Block 4 (`B4` remainder)', '116 MB (`500 - 384`)', '3 copies', '348 MB'],
              ['**TOTAL**', '**500 MB logical file**', '**12 block replicas**', '**1,500 MB (1.5 GB)**'],
            ],
          },
        },
        {
          id: 'u2c2-mistake',
          type: 'callout',
          title: '9. Common Exam Trap',
          callout: {
            kind: 'mistake',
            title: 'Secondary NameNode Is NOT a Failover Backup',
            body: 'Never write "Secondary NameNode takes over when NameNode fails." Its real role is **checkpointing** (`FSImage + EditLog` merge). Automatic failover requires **HDFS HA** (Active + Standby NameNode + QJM + ZooKeeper).',
          },
        },
      ],
    },
    {
      id: 'u2-ch3',
      unitId: 'unit-2',
      number: 3,
      title: 'HDFS Commands Complete Reference (All 25 Commands)',
      summary:
        'Master every required HDFS CLI command with syntax, purpose, examples, expected outputs, command comparisons, common errors, and octal permission calculation.',
      estimatedMinutes: 24,
      coMappings: ['CO4', 'CO5'],
      officialTopic: 'Hadoop Storage: HDFS',
      steps: [
        {
          id: 'u2c3-master-table',
          type: 'table',
          title: '1. Complete 25-Command Quick Matrix',
          table: {
            caption: 'Syntax, Purpose & Key Error Notes for All Required INT312 HDFS Commands',
            headers: ['Command', 'Purpose', 'Common Error / Note'],
            rows: [
              ['`hdfs dfs -mkdir /Library`', 'Create HDFS directory', 'Fails if parent missing unless `-p` is used'],
              ['`hdfs dfs -put Reviews.txt /Library/`', 'Upload local file (or stdin `-`) to HDFS', 'Use `-f` to overwrite existing file'],
              ['`hdfs dfs -copyFromLocal Students.txt /University/`', 'Upload strictly from local disk', 'Rejects non-local URI sources'],
              ['`hdfs dfs -ls /`', 'List directory entries & metadata', 'Shows perms, RF, owner, group, size, date'],
              ['`hdfs dfs -cat /Library/Reviews.txt`', 'Print full file contents', 'Avoid on multi-GB files'],
              ['`hdfs dfs -head /Library/Reviews.txt`', 'Print first 1 KB (Hadoop 3+)', 'Not available in Hadoop 1/early 2'],
              ['`hdfs dfs -tail /Library/Reviews.txt`', 'Print last 1 KB', 'Pipe `-cat` to `tail -n 5` for exact lines'],
              ['`hdfs dfs -touchz /University/Courses.txt`', 'Create empty 0-byte file', 'Parent dir must exist first'],
              ['`hdfs dfs -appendToFile details.txt /University/Courses.txt`', 'Append local file onto HDFS file', 'Creates target if absent'],
              ['`hdfs dfs -get /University/Courses.txt .`', 'Download HDFS file locally', 'Destination must be writable local dir'],
              ['`hdfs dfs -getmerge /University mergedata.txt`', 'Merge directory files into 1 local file', 'Great for combining `part-r-*` files'],
              ['`hdfs dfs -chmod 755 /University/Students.txt`', 'Change r/w/x permissions', '`rwx=7, r-x=5, rw-=6`'],
              ['`hdfs dfs -chown Faculty /Assignments/Task.txt`', 'Change file owner', 'Requires HDFS superuser privilege'],
              ['`hdfs dfs -chgrp admin /University`', 'Change group ownership', 'Group must be valid'],
              ['`hdfs dfs -du -h /University`', 'Human-readable file/dir sizes', 'Prints logical size & replicated disk size'],
              ['`hdfs dfs -count /University`', 'Count dirs, files & total bytes', 'Output: `DIR FILE BYTES PATH`'],
              ['`hdfs dfs -test -e /Library/Reviews.txt`', 'Check path exists', 'Silent! Check `echo $?` (0=true)'],
              ['`hdfs dfs -test -d /Library`', 'Check path is directory', 'Silent! Check `echo $?`'],
              ['`hdfs dfs -test -f /Library/Reviews.txt`', 'Check path is regular file', 'Silent! Check `echo $?`'],
              ['`hdfs dfs -test -z /University/Courses.txt`', 'Check file is 0 bytes (empty)', '0=empty, 1=non-empty'],
              ['`hdfs dfs -setrep 2 /finalexam/F1`', 'Change replication factor', 'Add `-R` for dirs, `-w` to wait'],
              ['`hdfs dfs -cp /src /dst/`', 'Copy inside HDFS', 'Keeps source file intact'],
              ['`hdfs dfs -mv /src /dst/`', 'Move / rename inside HDFS', 'Removes source entry immediately'],
              ['`hdfs dfs -rm /path/file`', 'Delete file', 'Add `-r` to delete non-empty dirs'],
              ['`hdfs dfs -rmdir /empty_directory`', 'Delete EMPTY directory only', 'Fails if directory holds any file'],
            ],
          },
        },
        {
          id: 'u2c3-create',
          type: 'code',
          title: '2. Creating Directories, Uploading, Listing & Viewing',
          code: {
            id: 'u2-hdfs-group1',
            filename: 'hdfs_basics.sh',
            language: 'hdfs',
            code: `hdfs dfs -mkdir /Library
hdfs dfs -mkdir -p /University/2026/CSE
hdfs dfs -put Reviews.txt /Library/
hdfs dfs -copyFromLocal Students.txt /University/
hdfs dfs -ls /
hdfs dfs -cat /Library/Reviews.txt
hdfs dfs -head /Library/Reviews.txt
hdfs dfs -tail /Library/Reviews.txt`,
            explanation: [
              '`-mkdir -p` creates any missing parent directories safely without throwing an error.',
              '`-put` accepts local files OR standard input (`-`); `-copyFromLocal` strictly requires local filesystem sources.',
              '`-head` and `-tail` display the first 1 KB and last 1 KB respectively.',
            ],
            expectedOutput: `Found 2 items
drwxr-xr-x   - student supergroup          0 2026-12-29 10:00 /Library
drwxr-xr-x   - student supergroup          0 2026-12-29 10:01 /University`,
          },
        },
        {
          id: 'u2c3-files',
          type: 'code',
          title: '3. Empty Files, Appending, Downloading, Merging & Cleanup',
          code: {
            id: 'u2-hdfs-group2',
            filename: 'hdfs_files_merge.sh',
            language: 'hdfs',
            code: `hdfs dfs -touchz /University/Courses.txt
hdfs dfs -appendToFile details.txt /University/Courses.txt
hdfs dfs -get /University/Courses.txt .
hdfs dfs -getmerge /University mergedata.txt
hdfs dfs -cp /source/file /destination/
hdfs dfs -mv /source/file /destination/
hdfs dfs -rm /path/file
hdfs dfs -rmdir /empty_directory`,
          },
        },
        {
          id: 'u2c3-meta',
          type: 'code',
          title: '4. Permissions, Ownership, Usage, Tests & Replication',
          code: {
            id: 'u2-hdfs-group3',
            filename: 'hdfs_admin_tests.sh',
            language: 'hdfs',
            code: `hdfs dfs -chmod 755 /University/Students.txt
hdfs dfs -chown Faculty /Assignments/Task.txt
hdfs dfs -chgrp admin /University
hdfs dfs -du -h /University
hdfs dfs -count /University

hdfs dfs -test -e /Library/Reviews.txt && echo "Exists"
hdfs dfs -test -d /Library && echo "Is Directory"
hdfs dfs -test -f /Library/Reviews.txt && echo "Is Regular File"
hdfs dfs -test -z /University/Courses.txt; echo "Empty exit code: $?"

hdfs dfs -setrep 2 /finalexam/F1`,
            expectedOutput: `1   2   240   /University
Exists
Is Directory
Is Regular File
Empty exit code: 1
Replication 2 set: /finalexam/F1`,
          },
        },
        {
          id: 'u2c3-perm',
          type: 'table',
          title: '5. Permission Notation Breakdown (r = 4, w = 2, x = 1)',
          table: {
            caption: 'Octal Calculation for Common Exam Permissions',
            headers: ['Symbolic String', 'Owner (u)', 'Group (g)', 'Others (o)', 'Octal Code'],
            rows: [
              ['`rwxr-xr-x`', 'rwx = 4+2+1 = 7', 'r-x = 4+0+1 = 5', 'r-x = 4+0+1 = 5', '**755**'],
              ['`rwxr-xrwx`', 'rwx = 4+2+1 = 7', 'r-x = 4+0+1 = 5', 'rwx = 4+2+1 = 7', '**757**'],
              ['`rwxr-xrw-`', 'rwx = 4+2+1 = 7', 'r-x = 4+0+1 = 5', 'rw- = 4+2+0 = 6', '**756**'],
              ['`r--r--r--`', 'r-- = 4', 'r-- = 4', 'r-- = 4', '**444** (read-only)'],
            ],
          },
        },
        {
          id: 'u2c3-diffs',
          type: 'table',
          title: '6. Mandatory HDFS Command Comparisons',
          table: {
            caption: 'Exact Differences Tested in Theory & Viva Exams',
            headers: ['Command Pair', 'Exact Distinction'],
            rows: [
              ['**put vs copyFromLocal**', '`-put` accepts local files AND stdin (`-`); `-copyFromLocal` strictly restricts source to the local filesystem.'],
              ['**get vs copyToLocal**', 'Both download from HDFS to local disk; `-copyToLocal` strictly enforces a local destination path.'],
              ['**cp vs mv**', '`-cp` copies while preserving the source; `-mv` relocates/renames and removes the source entry atomically.'],
              ['**rm vs rmdir**', '`-rm` removes files (or non-empty dirs with `-r`); `-rmdir` removes ONLY empty directories.'],
              ['**ls vs count**', '`-ls` lists individual entries/permissions; `-count` outputs summary totals (`DIR_COUNT FILE_COUNT BYTES PATH`).'],
              ['**chmod / chown / chgrp**', '`chmod` edits r/w/x bits; `chown` changes owner (or `owner:group`); `chgrp` changes only group ownership.'],
            ],
          },
        },
      ],
    },
    {
      id: 'u2-ch4',
      unitId: 'unit-2',
      number: 4,
      title: 'MapReduce Paradigm & Job Execution Workflow',
      summary:
        'Follow data across every stage of MapReduce: InputSplits, RecordReader, Mapper, Combiner, Partitioner, Shuffle & Sort, Reducer, and OutputFormat.',
      estimatedMinutes: 14,
      coMappings: ['CO2'],
      officialTopic: 'Hadoop MapReduce paradigm',
      steps: [
        {
          id: 'u2c4-pipeline',
          type: 'diagram',
          title: '1. Complete MapReduce Execution Pipeline',
          diagramId: 'mapreduce-pipeline',
        },
        {
          id: 'u2c4-steps',
          type: 'numbered',
          title: '2. End-to-End Job Execution Workflow',
          numbered: [
            '**InputSplit:** `InputFormat` splits input logically (default matching 128 MB block size). **One Mapper task runs per InputSplit.**',
            '**RecordReader:** Parses raw split bytes into `(K1, V1)` records (default `TextInputFormat` yields `(byteOffset, lineText)`).',
            '**Mapper:** Applies user `map()` function to each input pair and writes intermediate `(K2, V2)` pairs.',
            '**Combiner (Optional Mini-Reducer):** Pre-aggregates identical keys locally inside each Mapper host to slash network shuffle volume.',
            '**Partitioner:** Routes every intermediate key to one Reducer using `hash(key) % numReducers`.',
            '**Shuffle & Sort:** Transfers intermediate partitions across the network, sorts keys, and groups values into `(K2, Iterable<V2>)`.',
            '**Reducer:** Executes `reduce()` once per distinct key and emits final `(K3, V3)` results.',
            '**OutputFormat & RecordWriter:** Writes sorted output files (`part-r-00000`, ...) plus a 0-byte `_SUCCESS` marker into a brand-new HDFS output directory.',
          ],
        },
      ],
    },
    {
      id: 'u2-ch5',
      unitId: 'unit-2',
      number: 5,
      title: 'MapReduce Terminology (With Simple Examples)',
      summary:
        'Dedicated glossary chapter explaining all eleven core MapReduce terms using a single running WordCount example.',
      estimatedMinutes: 10,
      coMappings: ['CO2'],
      officialTopic: 'MapReduce Terminology',
      steps: [
        {
          id: 'u2c5-terms',
          type: 'table',
          title: '1. Essential MapReduce Terms & Concrete Examples',
          table: {
            caption: 'Input Sentence: "big data big"',
            headers: ['Term', 'Clear Definition', 'Concrete Example'],
            rows: [
              ['**Key-Value Pairs**', 'Universal data unit passed between every MapReduce phase.', '`("big", 1)`'],
              ['**Mapper**', 'Transforms each input record into intermediate `(K2, V2)` pairs.', '`("big", 1), ("data", 1), ("big", 1)`'],
              ['**Reducer**', 'Aggregates grouped values sharing the same key.', '`("big", [1, 1]) -> ("big", 2)`'],
              ['**InputFormat**', 'Validates input path, defines InputSplits, creates RecordReader.', '`TextInputFormat` (default)'],
              ['**OutputFormat**', 'Formats final output written to HDFS.', '`TextOutputFormat` (tab-separated)'],
              ['**InputSplit**', 'Logical record-aligned chunk fed to one Mapper task.', '128 MB slice of `Reviews.txt`'],
              ['**Combiner**', 'Local pre-aggregator safe only for associative & commutative ops.', 'Local `("big", [1, 1]) -> ("big", 2)`'],
              ['**Partitioner**', 'Assigns each intermediate key to a specific Reducer index.', 'Words A–M -> R0, N–Z -> R1'],
              ['**Shuffle**', 'Transfers intermediate map outputs across the network to Reducers.', 'Copies all `"big"` entries to same Reducer'],
              ['**Sort**', 'Orders intermediate keys lexicographically before `reduce()`.', '`"big"` delivered before `"data"`'],
              ['**Distributed Processing**', 'Running many independent tasks simultaneously across cluster nodes.', '4 blocks processed on 4 DataNodes at once'],
            ],
          },
        },
        {
          id: 'u2c5-mistake',
          type: 'callout',
          title: 'Combiner Safety Rule',
          callout: {
            kind: 'mistake',
            title: 'Never Use Average Directly as a Combiner!',
            body: 'A Combiner works safely for **sum, count, min, max** (associative & commutative). Taking `avg(avg(2,4), 10) = 6.5` gives the **wrong answer** instead of `avg(2,4,10) = 5.33`! For averages, pass `(sum, count)` pairs.',
          },
        },
      ],
    },
    {
      id: 'u2-ch6',
      unitId: 'unit-2',
      number: 6,
      title: 'NameNode, DataNode, JobTracker & TaskTracker',
      summary:
        'Clearly distinguish HDFS storage daemons from legacy MRv1 daemons (JobTracker & TaskTracker) and modern YARN equivalents (ResourceManager, NodeManager, ApplicationMaster).',
      estimatedMinutes: 12,
      coMappings: ['CO2', 'CO3'],
      officialTopic: 'Hadoop NameNode, DataNode, Job Tracker and TaskTracker',
      steps: [
        {
          id: 'u2c6-compare',
          type: 'table',
          title: '1. Complete Daemon Responsibility Matrix (MRv1 vs. YARN)',
          table: {
            caption: 'Always State Which Generation a Daemon Belongs To',
            headers: ['Layer', 'Daemon', 'Hadoop Generation', 'Core Responsibility'],
            rows: [
              ['Storage Master', '**NameNode**', 'All (1.x, 2.x, 3.x)', 'Metadata, namespace, permissions, block-to-DataNode map'],
              ['Storage Worker', '**DataNode**', 'All (1.x, 2.x, 3.x)', 'Stores raw blocks, serves R/W, Heartbeats & Block Reports'],
              ['Processing Master', '**JobTracker**', '**Legacy MRv1 (1.x ONLY)**', 'Single master handling resources AND job monitoring'],
              ['Processing Worker', '**TaskTracker**', '**Legacy MRv1 (1.x ONLY)**', 'Runs fixed Map/Reduce slots on slave nodes'],
              ['Resource Master', '**ResourceManager**', '**Modern YARN (2.x / 3.x)**', 'Cluster-wide allocation (Scheduler + ApplicationsManager)'],
              ['Job Master', '**ApplicationMaster**', '**Modern YARN (2.x / 3.x)**', 'One per job; negotiates containers & tracks tasks'],
              ['Resource Worker', '**NodeManager**', '**Modern YARN (2.x / 3.x)**', 'Launches generic Containers & monitors host health'],
            ],
          },
        },
        {
          id: 'u2c6-diagram',
          type: 'diagram',
          title: '2. Visual Side-by-Side Architecture Comparison',
          diagramId: 'hadoop-v1-vs-yarn',
        },
        {
          id: 'u2c6-why',
          type: 'callout',
          title: 'Why MRv1 Was Replaced by YARN',
          callout: {
            kind: 'version',
            title: 'Three Bottlenecks Solved by YARN',
            body: [
              '**Single Master Bottleneck:** One JobTracker struggled past ~4,000 nodes.',
              '**Wasted Static Slots:** Empty Map slots could not run queued Reduce tasks.',
              '**MapReduce-Only Lock-In:** Clusters could not execute Spark, Tez, or Flink simultaneously.',
            ],
          },
        },
      ],
    },
    {
      id: 'u2-ch7',
      unitId: 'unit-2',
      number: 7,
      title: 'Word Count Using Hadoop Command Line',
      summary:
        'Execute the built-in Hadoop WordCount JAR end-to-end with sample input, output inspection, download, and the exact reason the output directory must not pre-exist.',
      estimatedMinutes: 12,
      coMappings: ['CO4', 'CO5'],
      officialTopic: 'Word Count on command line',
      steps: [
        {
          id: 'u2c7-cmd',
          type: 'code',
          title: '1. Complete 7-Step CLI Word Count Workflow',
          code: {
            id: 'u2-cli-wordcount',
            filename: 'cli_wordcount.sh',
            language: 'hdfs',
            versionNote: 'Uses bundled examples JAR in Apache Hadoop 3.3.6.',
            code: `# 1. Prepare local input file
cat << 'EOF' > sample.txt
hadoop stores big data
big data needs hadoop
EOF

# 2. Create HDFS input directory
hdfs dfs -mkdir -p /wc_input

# 3. Upload input file to HDFS
hdfs dfs -put sample.txt /wc_input/

# 4. Run Hadoop WordCount (DO NOT pre-create /wc_output!)
hadoop jar $HADOOP_HOME/share/hadoop/mapreduce/hadoop-mapreduce-examples-3.3.6.jar \\
  wordcount /wc_input /wc_output

# 5. Verify output files generated automatically
hdfs dfs -ls /wc_output

# 6. Inspect counted words
hdfs dfs -cat /wc_output/part-r-00000

# 7. Download result locally (optional)
hdfs dfs -get /wc_output/part-r-00000 ./wordcount_result.txt`,
            expectedOutput: `Found 2 items
-rw-r--r--   1 student supergroup   0 2026-12-29 10:15 /wc_output/_SUCCESS
-rw-r--r--   1 student supergroup  38 2026-12-29 10:15 /wc_output/part-r-00000

big\t2
data\t2
hadoop\t2
needs\t1
stores\t1`,
            outputNote: 'Hadoop sorts keys lexicographically and separates key and value with a tab character.',
          },
        },
        {
          id: 'u2c7-why-new',
          type: 'callout',
          title: 'Why Output Directory Must NOT Already Exist',
          callout: {
            kind: 'exam',
            title: 'Preventing FileAlreadyExistsException',
            body: 'Because MapReduce jobs often run for hours over terabytes, **`FileOutputFormat`** aborts immediately if the output path already exists to prevent overwriting valuable prior results. Fix: delete the old folder (`hdfs dfs -rm -r /wc_output`) or pick a fresh output directory name.',
          },
        },
      ],
    },
  ],
};
