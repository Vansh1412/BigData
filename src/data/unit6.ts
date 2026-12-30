import type { UnitData } from '../types/course';

export const UNIT_6: UnitData = {
  id: 'unit-6',
  roman: 'VI',
  number: 6,
  title: 'Introduction to Apache Cassandra',
  shortTitle: 'Apache Cassandra',
  description:
    'Complete 8-chapter Apache Cassandra textbook: decentralized peer-to-peer architecture, gossip protocol, all 8 consistency levels, Read & Write paths, query-driven data model (partition vs clustering keys), installation, full CQL reference, quorum math (R + W > RF), and compaction strategies (STCS/LCS/TWCS).',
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
  versionAssumption: 'Apache Cassandra 4.1.x with `cqlsh` (Python 3) and OpenJDK 11',
  chapters: [
    {
      id: 'u6-ch1',
      unitId: 'unit-6',
      number: 1,
      title: 'Introduction to Apache Cassandra',
      summary:
        'Understand why Cassandra delivers zero single points of failure, linear horizontal scaling, and always-on multi-datacenter availability.',
      estimatedMinutes: 10,
      coMappings: ['CO3'],
      officialTopic: 'Introduction to Cassandra',
      steps: [
        {
          id: 'u6c1-simple',
          type: 'simple',
          title: '1. What is Apache Cassandra?',
          paragraphs: [
            '**Apache Cassandra** is a decentralized, distributed, wide-column **NoSQL** database created at Facebook and engineered for **massive write throughput**, **linear horizontal scalability**, and **zero single points of failure (SPOF)**.',
            'Combining Amazon Dynamo’s **peer-to-peer ring** with Google Bigtable’s **SSTable storage model**, Cassandra is **tunable AP** in CAP theorem terms (prioritizes Availability & Partition Tolerance with configurable per-query consistency).',
          ],
        },
        {
          id: 'u6c1-apps',
          type: 'list',
          title: '2. Key Characteristics & Real-World Applications',
          bullets: [
            '**Fault Tolerance & High Availability:** Automatic replication across racks and data centers; losing a node never halts reads or writes.',
            '**Elastic Linear Scale:** Doubling node count roughly doubles write throughput and storage capacity.',
            '**Real-World Use:** Messaging histories, IoT sensor time-series streams, e-commerce activity feeds, fraud telemetry, and global media watch history.',
          ],
        },
      ],
    },
    {
      id: 'u6-ch2',
      unitId: 'unit-6',
      number: 2,
      title: 'Cassandra Architecture (P2P, Gossip & Replication)',
      summary:
        'Explore the masterless token ring, nodes/clusters/DCs/vnodes, gossip protocol, SimpleStrategy vs NetworkTopologyStrategy, and all 8 consistency levels.',
      estimatedMinutes: 14,
      coMappings: ['CO3'],
      officialTopic: 'Cassandra Architecture, Peer-to-peer & Gossip Protocol',
      steps: [
        {
          id: 'u6c2-ring',
          type: 'diagram',
          title: '1. Peer-to-Peer Token Ring & Gossip Protocol',
          diagramId: 'cassandra-ring',
        },
        {
          id: 'u6c2-concepts',
          type: 'list',
          title: '2. Topology, VNodes, Gossip & Replication Strategies',
          bullets: [
            '**Peer-to-Peer (Masterless):** Every node is equal—any node receiving a client request acts as the **Coordinator**. No NameNode or HMaster bottleneck!',
            '**Virtual Nodes (VNodes):** Each node owns many small token ranges (default **16** in Cassandra 4.x) for uniform balance and fast node replacement.',
            '**Gossip Protocol:** Every second, each node exchanges health/state/schema metadata with up to 3 peers.',
            '**`SimpleStrategy`:** Places replicas clockwise around the ring (single DC / student labs ONLY).',
            '**`NetworkTopologyStrategy`:** Production standard specifying exact replication factor per data center with rack awareness.',
          ],
        },
        {
          id: 'u6c2-cl',
          type: 'table',
          title: '3. All 8 Core Consistency Levels',
          table: {
            headers: ['Consistency Level', 'Replica Acknowledgements Required', 'Typical Use Case'],
            rows: [
              ['**`ONE`**', '1 replica', 'Ultra-fast logging & telemetry'],
              ['**`TWO` / `THREE`**', '2 or 3 replicas', 'Custom redundancy tuning'],
              ['**`QUORUM`**', '`floor(RF/2) + 1` across cluster', 'Balanced strong consistency + fault tolerance'],
              ['**`ALL`**', 'Every single replica', 'Maximum consistency, lowest availability'],
              ['**`LOCAL_ONE`**', '1 replica in coordinator’s local DC', 'Multi-DC ultra-low latency'],
              ['**`LOCAL_QUORUM`**', 'Quorum inside local DC only', 'Standard multi-DC production setting'],
              ['**`EACH_QUORUM`**', 'Quorum inside EVERY data center', 'Global strong writes'],
            ],
          },
        },
      ],
    },
    {
      id: 'u6-ch3',
      unitId: 'unit-6',
      number: 3,
      title: 'Cassandra Read & Write Paths',
      summary:
        'Trace Cassandra’s ultra-fast append-only write path (Commit Log, Memtable, SSTable) and optimized read path (Bloom filter, Partition Index, Read Repair, Hinted Handoff).',
      estimatedMinutes: 12,
      coMappings: ['CO3'],
      officialTopic: 'Read and Write Paths',
      steps: [
        {
          id: 'u6c3-diagram',
          type: 'diagram',
          title: '1. Cassandra Write & Read Pipeline Diagram',
          diagramId: 'cassandra-read-write',
        },
        {
          id: 'u6c3-write',
          type: 'numbered',
          title: '2. Write Path (6 Fast Append-Only Steps)',
          numbered: [
            'Client sends `INSERT`/`UPDATE` to any node (**Coordinator**).',
            'Coordinator hashes the **partition key** (`Murmur3Partitioner`) to find owning replicas.',
            'Each replica appends sequentially to its on-disk **Commit Log** (crash durability).',
            'Replica writes simultaneously into its in-memory sorted **Memtable**.',
            'Once `W` replicas confirm, Coordinator sends **ACK** to the client.',
            'Full Memtables flush sequentially to disk as immutable **SSTables**.',
          ],
        },
        {
          id: 'u6c3-read',
          type: 'numbered',
          title: '3. Read Path (6 Steps)',
          numbered: [
            'Coordinator sends a full read to the fastest replica and digest hashes to others (when `CL > ONE`).',
            'Replica checks **Memtable** and **Row Cache** first.',
            '**Bloom Filters** immediately skip SSTables guaranteed NOT to hold the partition key.',
            '**Key Cache -> Partition Summary -> Partition Index** jump straight to the SSTable byte offset.',
            'Rows from Memtable and matching SSTables merge using **Last-Write-Wins (newest timestamp)**.',
            'If digests mismatch, Coordinator performs **Read Repair** to heal stale replicas transparently.',
          ],
        },
      ],
    },
    {
      id: 'u6-ch4',
      unitId: 'unit-6',
      number: 4,
      title: 'Cassandra Data Model',
      summary:
        'Master Keyspaces, Tables, Primary Keys, Partition Keys, Clustering Columns, Wide Rows, Composite Keys, and query-driven schema design.',
      estimatedMinutes: 12,
      coMappings: ['CO5', 'CO6'],
      officialTopic: 'Cassandra Data Model',
      steps: [
        {
          id: 'u6c4-diagram',
          type: 'diagram',
          title: '1. Composite Primary Key Anatomy',
          diagramId: 'cassandra-partitioning',
        },
        {
          id: 'u6c4-diff',
          type: 'table',
          title: '2. Partition Key vs. Clustering Column',
          table: {
            headers: ['Property', 'Partition Key', 'Clustering Column'],
            rows: [
              ['Position in `PRIMARY KEY`', 'First element (or inner parentheses)', 'Remaining columns after partition key'],
              ['Primary Role', 'Determines **WHICH NODE** stores data', 'Determines **SORT ORDER** inside partition'],
              ['WHERE Clause Rule', 'Equality (`=` or `IN`)', 'Range (`>`, `<`, `BETWEEN`) & `ORDER BY`'],
              ['Example', '`student_id` in `((student_id), borrow_date, book_id)`', '`borrow_date DESC, book_id ASC`'],
            ],
          },
        },
        {
          id: 'u6c4-rule',
          type: 'callout',
          title: 'Golden Rule: Model Around Queries, Not Normalization',
          callout: {
            kind: 'exam',
            title: 'No JOINs in Cassandra',
            body: 'Identify your exact application query **first** (e.g., "last 3 books borrowed by student S101 newest-first"), then design one denormalized table whose **partition key** matches the `WHERE` filter and whose **clustering column** matches the sort order.',
          },
        },
      ],
    },
    {
      id: 'u6-ch5',
      unitId: 'unit-6',
      number: 5,
      title: 'Installation of Apache Cassandra (4.1.x)',
      summary:
        'Install prerequisites (Java 11 + Python 3), launch Cassandra, verify node state with `nodetool status`, and connect via `cqlsh`.',
      estimatedMinutes: 10,
      coMappings: ['CO5'],
      officialTopic: 'Installation of Apache Cassandra',
      steps: [
        {
          id: 'u6c5-install',
          type: 'code',
          title: '1. Installing & Verifying Cassandra 4.1.x',
          code: {
            id: 'u6-install',
            filename: 'install_cassandra.sh',
            language: 'bash',
            versionNote: 'Apache Cassandra 4.1.x requires OpenJDK 11 (or 8) and Python 3 for `cqlsh`.',
            code: `java -version
python3 --version

wget https://downloads.apache.org/cassandra/4.1.5/apache-cassandra-4.1.5-bin.tar.gz
tar -xzf apache-cassandra-4.1.5-bin.tar.gz
sudo mv apache-cassandra-4.1.5 /usr/local/cassandra

export CASSANDRA_HOME=/usr/local/cassandra
export PATH=$PATH:$CASSANDRA_HOME/bin

cassandra -R &
nodetool status   # Wait until status shows UN (Up & Normal)
cqlsh`,
            expectedOutput: `Datacenter: datacenter1
=======================
--  Address    Load       Tokens  Owns (effective)  Rack
UN  127.0.0.1  112.4 KiB  16      100.0%            rack1`,
          },
        },
      ],
    },
    {
      id: 'u6-ch6',
      unitId: 'unit-6',
      number: 6,
      title: 'CQL — Cassandra Query Language',
      summary:
        'Master CQL data types, all 11 core commands (`CREATE KEYSPACE`, `USE`, `CREATE TABLE`, `DESCRIBE`, `INSERT`, `SELECT`, `UPDATE`, `DELETE`, `DROP`), secondary indexes, and `ALLOW FILTERING` risks.',
      estimatedMinutes: 14,
      coMappings: ['CO5'],
      officialTopic: 'CQL',
      steps: [
        {
          id: 'u6c6-types',
          type: 'table',
          title: '1. Common CQL Data Types',
          table: {
            headers: ['Category', 'Types'],
            rows: [
              ['Strings & IDs', '`text`, `varchar`, `ascii`, `uuid`, `timeuuid`'],
              ['Numeric', '`int`, `bigint`, `smallint`, `tinyint`, `float`, `double`, `decimal`, `varint`, `counter`'],
              ['Date/Time & Bool', '`date`, `time`, `timestamp`, `boolean`'],
              ['Collections', '`list<T>`, `set<T>`, `map<K, V>`, `tuple<...>`'],
            ],
          },
        },
        {
          id: 'u6c6-cql',
          type: 'code',
          title: '2. Complete CQL DDL & DML Reference',
          code: {
            id: 'u6-cql-all',
            filename: 'cassandra_cql_ref.cql',
            language: 'cql',
            code: `CREATE KEYSPACE IF NOT EXISTS university_library
WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 2};

USE university_library;
DESCRIBE KEYSPACE university_library;

CREATE TABLE IF NOT EXISTS borrowing_history (
  student_id text,
  borrow_date date,
  book_id text,
  return_date date,
  department text,
  PRIMARY KEY ((student_id), borrow_date, book_id)
) WITH CLUSTERING ORDER BY (borrow_date DESC, book_id ASC);

DESCRIBE TABLE borrowing_history;

INSERT INTO borrowing_history (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-12-18', 'B305', NULL, 'CSE');

SELECT * FROM borrowing_history WHERE student_id = 'S101' LIMIT 3;

UPDATE borrowing_history SET return_date = '2026-12-28'
WHERE student_id = 'S101' AND borrow_date = '2026-12-18' AND book_id = 'B305';

DELETE FROM borrowing_history
WHERE student_id = 'S101' AND borrow_date = '2026-12-18' AND book_id = 'B305';

CREATE INDEX IF NOT EXISTS ON borrowing_history (department);
-- Avoid ALLOW FILTERING on large production tables!
-- DROP TABLE IF EXISTS borrowing_history;
-- DROP KEYSPACE IF EXISTS university_library;`,
          },
        },
      ],
    },
    {
      id: 'u6-ch7',
      unitId: 'unit-6',
      number: 7,
      title: 'Replication, Consistency & Quorum Math (R + W > RF)',
      summary:
        'Work through numerical consistency examples for RF=2, RF=3, and RF=5, plus assumptions and availability trade-offs.',
      estimatedMinutes: 10,
      coMappings: ['CO6'],
      officialTopic: 'Replication & Consistency Levels',
      steps: [
        {
          id: 'u6c7-formula',
          type: 'math',
          title: '1. Strong Consistency Quorum Formula',
          math: {
            latex: 'R + W > RF \\qquad \\text{where } \\text{QUORUM} = \\left\\lfloor \\frac{RF}{2} \\right\\rfloor + 1',
            label: 'Overlapping Replica Guarantee',
            explanation: 'Assumes synchronized clocks (Last-Write-Wins) and healthy Coordinator routing across overlapping replica sets.',
          },
        },
        {
          id: 'u6c7-table',
          type: 'table',
          title: '2. Worked Numerical Examples (RF = 2, 3, 5)',
          table: {
            headers: ['RF', 'W (Write)', 'R (Read)', 'R + W', 'Strong? (`> RF`)', 'Node Failures Tolerated'],
            rows: [
              ['`2`', '`QUORUM` (2)', '`ONE` (1)', '`3`', 'Yes (`3 > 2`)', 'Reads: 1 down; Writes: 0 down'],
              ['`3`', '`QUORUM` (2)', '`QUORUM` (2)', '`4`', 'Yes (`4 > 3`)', '**1 down for both R & W**'],
              ['`3`', '`ALL` (3)', '`ONE` (1)', '`4`', 'Yes (`4 > 3`)', 'Reads: 2 down; Writes: 0 down'],
              ['`3`', '`ONE` (1)', '`ONE` (1)', '`2`', '**No (Eventual)**', '2 down for both R & W'],
              ['`5`', '`QUORUM` (3)', '`QUORUM` (3)', '`6`', 'Yes (`6 > 5`)', '2 down for both R & W'],
            ],
          },
        },
      ],
    },
    {
      id: 'u6-ch8',
      unitId: 'unit-6',
      number: 8,
      title: 'Cassandra Administration — Compaction & Tombstones',
      summary:
        'Understand SSTable merging, Tombstones, `gc_grace_seconds`, and trade-offs between STCS, LCS, and TWCS.',
      estimatedMinutes: 10,
      coMappings: ['CO3', 'CO6'],
      officialTopic: 'Cassandra Administration: Compaction',
      steps: [
        {
          id: 'u6c8-simple',
          type: 'simple',
          title: '1. Why Compaction & Tombstones Exist',
          paragraphs: [
            'Because **SSTables are immutable**, `UPDATE` writes a newer cell version and `DELETE` writes a deletion marker called a **Tombstone**. **Compaction** merges multiple SSTables periodically to discard stale cell versions, physically purge expired tombstones (once older than **`gc_grace_seconds`**, default 10 days), shrink disk usage, and keep read latency low.',
          ],
        },
        {
          id: 'u6c8-table',
          type: 'table',
          title: '2. Comparing Compaction Strategies',
          table: {
            headers: ['Strategy', 'Merge Mechanism', 'Best Workload', 'Disk & Performance Trade-Off'],
            rows: [
              ['**STCS** (`SizeTieredCompactionStrategy`)', 'Merges similarly sized SSTables (default 4).', 'Write-heavy general workloads (**default**).', 'Needs up to ~50% free disk headroom; slower reads.'],
              ['**LCS** (`LeveledCompactionStrategy`)', 'Fixed-size non-overlapping levels (L0, L1, L2...).', 'Read-heavy predictable latency workloads.', '~10% disk overhead; higher write amplification I/O.'],
              ['**TWCS** (`TimeWindowCompactionStrategy`)', 'Groups SSTables within time windows (hour/day).', '**Time-series IoT logs & TTL data.**', 'Avoid if records are frequently updated out of order.'],
            ],
          },
        },
      ],
    },
  ],
};
