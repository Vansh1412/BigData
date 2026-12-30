import type { UnitData } from '../types/course';

export const UNIT_5: UnitData = {
  id: 'unit-5',
  roman: 'V',
  number: 5,
  title: 'Introduction to Apache HBase',
  shortTitle: 'Apache HBase',
  description:
    'Complete 7-chapter Apache HBase textbook: NoSQL fundamentals, 4D sparse data model with realistic Student table, HMaster/RegionServer/ZooKeeper/WAL/MemStore/HFile architecture, installation, all 18 shell commands individually documented, PrefixFilter & SingleColumnValueFilter, and column-family TTL.',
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
  chapters: [
    {
      id: 'u5-ch1',
      unitId: 'unit-5',
      number: 1,
      title: 'Introduction to Apache HBase',
      summary:
        'Understand why Apache HBase sits on top of HDFS to provide millisecond random reads and writes, and compare HBase vs RDBMS vs HDFS.',
      estimatedMinutes: 10,
      coMappings: ['CO3'],
      officialTopic: 'HBase Fundamentals',
      steps: [
        {
          id: 'u5c1-simple',
          type: 'simple',
          title: '1. What is Apache HBase?',
          paragraphs: [
            '**Apache HBase** is an open-source, distributed, **column-family-oriented NoSQL database** modeled after Google’s **Bigtable** paper and built directly atop **HDFS**.',
            'While HDFS shines at sequential batch scans (**Write-Once, Read-Many**), HBase provides **low-latency random reads and writes** over billions of rows and millions of columns.',
          ],
        },
        {
          id: 'u5c1-vs',
          type: 'table',
          title: '2. HBase vs. RDBMS vs. HDFS',
          table: {
            headers: ['Feature', 'Traditional RDBMS', 'Apache HBase', 'Raw HDFS'],
            rows: [
              ['Data Model', 'Fixed-schema rows & columns', 'Sparse **column-family** 4D map', 'Raw files & blocks'],
              ['Random Read/Write', 'Fast (medium scale)', '**Very fast (petabyte scale)**', 'Poor (sequential batch only)'],
              ['SQL & Joins', 'Full SQL + ACID joins', 'No native SQL/joins (Phoenix add-on)', 'None (use Hive/Spark)'],
              ['CAP Focus', 'ACID / CA or CP', '**CP** (strong row-level consistency)', 'High-throughput storage'],
              ['Scaling', 'Mainly vertical', 'Horizontal (**region splitting**)', 'Horizontal (DataNodes)'],
            ],
          },
        },
      ],
    },
    {
      id: 'u5-ch2',
      unitId: 'unit-5',
      number: 2,
      title: 'HBase Data Model (4D Sparse Map)',
      summary:
        'Master Table, Row Key, Column Family, Column Qualifier, Cell, Timestamp, and Versions using a realistic multi-family Student table.',
      estimatedMinutes: 12,
      coMappings: ['CO3', 'CO6'],
      officialTopic: 'HBase Data Model',
      steps: [
        {
          id: 'u5c2-diagram',
          type: 'diagram',
          title: '1. HBase 4D Sparse Map Data Model',
          diagramId: 'hbase-data-model',
        },
        {
          id: 'u5c2-table',
          type: 'table',
          title: '2. Realistic Multi-Column-Family Student Table View',
          table: {
            caption: 'Notice Row 102 omits subject2 — sparse storage uses ZERO bytes for missing qualifiers!',
            headers: ['Row Key', 'Timestamp', '`subjects:subject1`', '`subjects:subject2`', '`address:city`', '`address:state`'],
            rows: [
              ['`101`', '`t2`', '`Big Data`', '`DBMS`', '`Chandigarh`', '`Punjab`'],
              ['`101`', '`t1` (older version)', '`Data Mining`', '—', '`Mohali`', '—'],
              ['`102`', '`t3`', '`Java`', '*(not stored — 0 bytes)*', '`Delhi`', '`Delhi`'],
            ],
          },
        },
        {
          id: 'u5c2-terms',
          type: 'list',
          title: '3. Key Data Model Terminology',
          bullets: [
            '**Row Key:** Unique byte-array identifier; rows are stored **sorted lexicographically**.',
            '**Column Family (CF):** Physical grouping of columns sharing the same disk store (`HFiles`). **MUST be declared upfront** in `create`.',
            '**Column Qualifier:** Individual column label (`address:city`). **Dynamic**—created on the fly during `put`.',
            '**Cell:** Intersection of `(row key, CF:qualifier, timestamp)` holding one raw byte value.',
            '**Versions:** Historical cells retained per column (default `1` in HBase 2.x; alter with `VERSIONS => 4`).',
          ],
        },
      ],
    },
    {
      id: 'u5-ch3',
      unitId: 'unit-5',
      number: 3,
      title: 'HBase Architecture, Read & Write Paths',
      summary:
        'Learn HMaster, RegionServer, Regions, ZooKeeper, WAL, MemStore, HFiles, BlockCache, Region Splitting, Minor vs Major Compaction, and exact Read/Write flows.',
      estimatedMinutes: 14,
      coMappings: ['CO3'],
      officialTopic: 'HBase Architecture',
      steps: [
        {
          id: 'u5c3-diagram',
          type: 'diagram',
          title: '1. Apache HBase Architecture Diagram',
          diagramId: 'hbase-architecture',
        },
        {
          id: 'u5c3-components',
          type: 'list',
          title: '2. Core Architecture Components',
          bullets: [
            '**HMaster:** Lightweight coordinator handling DDL (`create`/`alter`/`drop`), Region assignment, and load balancing. **NOT** on the hot data read/write path!',
            '**RegionServer:** Worker host serving client reads/writes directly for its assigned Regions.',
            '**Region:** Contiguous horizontal slice of sorted row keys. **Auto-splits** into two child Regions once it exceeds threshold (e.g., 10 GB).',
            '**ZooKeeper:** Tracks live RegionServers, active HMaster failover, and location of catalog table **`hbase:meta`**.',
            '**WAL (Write-Ahead Log):** Append-only HDFS crash-durability log written before ACK.',
            '**MemStore:** In-memory sorted write buffer that flushes to immutable **`HFile`s** on HDFS when full.',
            '**BlockCache:** In-memory read cache storing hot HFile blocks.',
          ],
        },
        {
          id: 'u5c3-paths',
          type: 'numbered',
          title: '3. Write Path & Read Path (Step-by-Step)',
          numbered: [
            '**Write 1:** Client locates owning RegionServer via ZooKeeper & `hbase:meta` (cached client-side).',
            '**Write 2:** RegionServer appends mutation to the **WAL** on HDFS for crash recovery.',
            '**Write 3:** RegionServer writes mutation into the sorted in-memory **MemStore** and sends ACK.',
            '**Write 4:** When MemStore fills up, it flushes sequentially to disk as an immutable **HFile** on HDFS.',
            '**Read:** Checks **BlockCache** + **MemStore** + relevant **HFiles** (Bloom filters skip irrelevant files) and returns the newest timestamp.',
            '**Compaction:** **Minor compaction** merges a few small HFiles; **Major compaction** merges ALL HFiles into one and physically purges deleted/TTL-expired cells.',
          ],
        },
      ],
    },
    {
      id: 'u5-ch4',
      unitId: 'unit-5',
      number: 4,
      title: 'Installation of Apache HBase (2.5.x)',
      summary:
        'Configure Java, Hadoop integration, `hbase-site.xml`, start HBase, open `hbase shell`, verify with `status`, and resolve common setup issues.',
      estimatedMinutes: 12,
      coMappings: ['CO5'],
      officialTopic: 'Installation of Apache HBase',
      steps: [
        {
          id: 'u5c4-install',
          type: 'code',
          title: '1. Installing & Launching HBase 2.5.x',
          code: {
            id: 'u5-install',
            filename: 'install_hbase.sh',
            language: 'bash',
            code: `wget https://downloads.apache.org/hbase/2.5.8/hbase-2.5.8-bin.tar.gz
tar -xzf hbase-2.5.8-bin.tar.gz
sudo mv hbase-2.5.8 /usr/local/hbase

export HBASE_HOME=/usr/local/hbase
export PATH=$PATH:$HBASE_HOME/bin
source ~/.bashrc

# Set JAVA_HOME in $HBASE_HOME/conf/hbase-env.sh
# Minimal conf/hbase-site.xml (standalone local mode):
#   hbase.rootdir = file:///home/student/hbase_data
#   hbase.zookeeper.property.dataDir = /home/student/zk_data
# (Pseudo-distributed over HDFS: hbase.cluster.distributed=true, hbase.rootdir=hdfs://localhost:9000/hbase)

start-hbase.sh
hbase shell
# Verify inside shell: status
# Stop when done: stop-hbase.sh`,
            expectedOutput: `HBase Shell
hbase:001:0> status
1 active master, 0 backup masters, 1 servers, 0 dead`,
          },
        },
      ],
    },
    {
      id: 'u5-ch5',
      unitId: 'unit-5',
      number: 5,
      title: 'General Commands in Apache HBase (All 18 Commands)',
      summary:
        'Complete reference table and runnable Student table script covering every single command: version, status, help, whoami, list, create, describe, alter, put, get, scan, count, delete, deleteall, disable, enable, drop, and truncate.',
      estimatedMinutes: 16,
      coMappings: ['CO5'],
      officialTopic: 'General Commands in Apache HBase',
      steps: [
        {
          id: 'u5c5-table',
          type: 'table',
          title: '1. Master Table of All 18 HBase Shell Commands',
          table: {
            headers: ['Command', 'Purpose', 'Quick Syntax'],
            rows: [
              ['`version`', 'Display installed HBase version', '`version`'],
              ['`status`', 'Cluster health, active masters & RegionServers', "`status` / `status 'detailed'`"],
              ['`help`', 'Interactive shell documentation', "`help 'create'`"],
              ['`whoami`', 'Show current HBase user & groups', '`whoami`'],
              ['`list`', 'List all user tables', '`list`'],
              ['`create`', 'Create table with column families', "`create 'Student', 'subjects', 'address'`"],
              ['`describe`', 'Show schema, VERSIONS, TTL & compression', "`describe 'Student'`"],
              ['`alter`', 'Add/modify/delete column family', "`alter 'Student', {NAME=>'subjects', VERSIONS=>4}`"],
              ['`put`', 'Insert OR update a cell', "`put 'Student', '101', 'address:city', 'Delhi'`"],
              ['`get`', 'Read one row (or single column)', "`get 'Student', '101', {COLUMN=>'address:city'}`"],
              ['`scan`', 'Read multiple rows / full table', "`scan 'Student'`"],
              ['`count`', 'Count rows in a table', "`count 'Student'`"],
              ['`delete`', 'Delete a specific cell', "`delete 'Student', '101', 'subjects:subject2'`"],
              ['`deleteall`', 'Delete an entire row', "`deleteall 'Student', '102'`"],
              ['`disable`', 'Take table offline (required before drop)', "`disable 'Student'`"],
              ['`enable`', 'Bring a disabled table back online', "`enable 'Student'`"],
              ['`drop`', 'Permanently delete a DISABLED table', "`drop 'Student'`"],
              ['`truncate`', 'Disable + drop + recreate empty table', "`truncate 'Student'`"],
            ],
          },
        },
        {
          id: 'u5c5-cmds',
          type: 'code',
          title: '2. Complete Runnable Student Table Script',
          code: {
            id: 'u5-shell-all',
            filename: 'hbase_general_commands.hbase',
            language: 'hbase',
            code: `version
status 'detailed'
whoami
create 'Student', 'subjects', 'address'
list
describe 'Student'
alter 'Student', NAME => 'personal'
alter 'Student', {NAME => 'subjects', VERSIONS => 4}

put 'Student', '101', 'subjects:subject1', 'Big Data'
put 'Student', '101', 'subjects:subject2', 'DBMS'
put 'Student', '101', 'address:city', 'Chandigarh'
put 'Student', '102', 'address:city', 'Delhi'

get 'Student', '101'
get 'Student', '101', {COLUMN => 'address:city'}
scan 'Student'
count 'Student'

delete 'Student', '101', 'subjects:subject2'
deleteall 'Student', '102'

disable 'Student'
enable 'Student'
truncate 'Student'
disable 'Student'
drop 'Student'`,
          },
        },
      ],
    },
    {
      id: 'u5-ch6',
      unitId: 'unit-5',
      number: 6,
      title: 'Filtering in HBase (PrefixFilter & SingleColumnValueFilter)',
      summary:
        'Master row-key filtering vs column-value filtering, comparison operators, sample datasets, expected output, and the binary string sorting pitfall.',
      estimatedMinutes: 12,
      coMappings: ['CO5', 'CO6'],
      officialTopic: 'Filtering: Prefix and Single Value Column',
      steps: [
        {
          id: 'u5c6-callout',
          type: 'callout',
          title: 'Row-Key Filtering vs. Column-Value Filtering',
          callout: {
            kind: 'exam',
            title: 'Key Difference',
            body: '**`PrefixFilter`** inspects only the **ROW KEY** prefix (fast—matches sorted row order). **`SingleColumnValueFilter`** inspects the **CELL VALUE** inside a specific `cf:qualifier` (slower unless paired with start/stop row keys).',
          },
        },
        {
          id: 'u5c6-code',
          type: 'code',
          title: '1. Runnable Filter Examples & Expected Output',
          code: {
            id: 'u5-filters',
            filename: 'hbase_filters.hbase',
            language: 'hbase',
            code: `create 'Marks', 'info'
put 'Marks', 'CSE_101', 'info:city', 'Delhi'
put 'Marks', 'CSE_101', 'info:score', '88'
put 'Marks', 'CSE_102', 'info:city', 'Mumbai'
put 'Marks', 'CSE_102', 'info:score', '72'
put 'Marks', 'ECE_201', 'info:city', 'Delhi'
put 'Marks', 'ECE_201', 'info:score', '91'

# Row-key prefix match (fast)
scan 'Marks', {FILTER => "PrefixFilter('CSE_')"}

# Column value match (=, !=, <, <=, >, >=)
scan 'Marks', {FILTER => "SingleColumnValueFilter('info', 'city', =, 'binary:Delhi')"}
scan 'Marks', {FILTER => "SingleColumnValueFilter('info', 'score', >=, 'binary:85')"}`,
            expectedOutput: `# PrefixFilter('CSE_') -> CSE_101, CSE_102
# SingleColumnValueFilter('info','city',=,'binary:Delhi') -> CSE_101, ECE_201`,
            outputNote: 'Caution: binary comparison evaluates lexicographically ("9" > "85")! Zero-pad numeric strings (e.g., "009" vs "085") or store binary ints.',
          },
        },
      ],
    },
    {
      id: 'u5-ch7',
      unitId: 'unit-5',
      number: 7,
      title: 'TTL (Time To Live) for Columns in HBase',
      summary:
        'Configure automatic data expiration in seconds at the column-family level, control `MIN_VERSIONS`, and understand cleanup during major compaction.',
      estimatedMinutes: 10,
      coMappings: ['CO5', 'CO6'],
      officialTopic: 'TTL for Columns in HBase',
      steps: [
        {
          id: 'u5c7-code',
          type: 'code',
          title: '1. Column-Family TTL Configuration & Verification',
          code: {
            id: 'u5-ttl',
            filename: 'hbase_ttl.hbase',
            language: 'hbase',
            code: `# Create table with 60-second TTL and up to 3 retained versions
create 'UserSessions', {NAME => 'sessions', TTL => 60, VERSIONS => 3}

# Alter existing family to expire after 1 hour (3600 sec), keeping at least 1 newest version
alter 'UserSessions', {NAME => 'sessions', TTL => 3600, MIN_VERSIONS => 1}

put 'UserSessions', 'u101', 'sessions:token', 'tok_abc123'
scan 'UserSessions'

# After age > TTL: reads immediately hide expired cells.
# Physical disk deletion happens on the next MAJOR COMPACTION:
major_compact 'UserSessions'`,
            explanation: [
              '**Unit:** TTL is strictly measured in **seconds** (default `FOREVER` / `2147483647`).',
              '**Scope:** Applied at the **column-family** level (not per individual cell by default).',
              '**Use Cases:** Session tokens, OTP codes, rolling IoT sensor caches, temporary audit logs.',
              '**Limitation:** Expired cells still occupy disk space until the next **Major Compaction** rewrites the HFiles.',
            ],
          },
        },
      ],
    },
  ],
};
