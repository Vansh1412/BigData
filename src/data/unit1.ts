import type { UnitData } from '../types/course';

export const UNIT_1: UnitData = {
  id: 'unit-1',
  roman: 'I',
  number: 1,
  title: 'Introduction to Hadoop',
  shortTitle: 'Intro to Hadoop',
  description:
    'Complete beginner-to-advanced study guide covering Big Data fundamentals, structured vs semi-structured vs unstructured data, the 5 V’s, Apache Hadoop philosophy and ecosystem, core components (Common, HDFS, YARN, MapReduce), MRv1 vs YARN, and full Hadoop 3.3.6 installation.',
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
  chapters: [
    {
      id: 'u1-ch1',
      unitId: 'unit-1',
      number: 1,
      title: 'Introduction to Big Data & Types of Data',
      summary:
        'Start from zero: what data is, why Big Data emerged, how traditional RDBMS differs from Big Data processing, the three data types, real-world applications, challenges, and a layered Big Data architecture overview.',
      estimatedMinutes: 18,
      coMappings: ['CO1'],
      officialTopic: 'Introduction to Big Data & Types of Data',
      steps: [
        {
          id: 'u1c1-simple',
          type: 'simple',
          title: '1. Simple Explanation',
          paragraphs: [
            '**Data** is any raw fact, symbol, number, text, image, audio, or measurement describing something in the real world—such as a student’s roll number, an ATM withdrawal, a campus Wi-Fi login timestamp, or a classroom video recording.',
            '**Big Data** begins when datasets grow so large, arrive so rapidly, or take so many varied forms that a single laptop or a traditional **Relational Database Management System (RDBMS)** running on one server can no longer store, process, or analyze them reliably within a useful time window.',
          ],
        },
        {
          id: 'u1c1-def',
          type: 'definition',
          title: '2. Formal Definition',
          callout: {
            kind: 'definition',
            title: 'Big Data (Academic Definition)',
            body: '**Big Data** refers to high-volume, high-velocity, and/or high-variety information assets that require cost-effective, **distributed storage**, **parallel processing**, and scalable analytical techniques to turn raw records into reliable, actionable **insight**.',
          },
        },
        {
          id: 'u1c1-why',
          type: 'why',
          title: '3. Why Big Data Emerged',
          bullets: [
            '**Internet & Smartphone Explosion:** Billions of daily searches, messages, reels, clicks, and e-commerce orders generate continuous global data streams.',
            '**IoT & Sensors:** Smart meters, factory machines, hospital monitors, wearables, and aircraft engines emit time-stamped telemetry every second.',
            '**Cheaper Storage:** Declining disk costs allowed enterprises to retain multi-year historical logs instead of purging old records after 30 days.',
            '**Modern AI & Analytics:** Fraud detection, medical imaging, and personalized recommendations need large, diverse datasets to improve accuracy.',
            '**Limits of Vertical Scaling:** Buying one giant supercomputer (**scale-up**) hits physical disk I/O ceilings and becomes exponentially expensive.',
          ],
        },
        {
          id: 'u1c1-analogy',
          type: 'analogy',
          title: '4. Real-World Analogy',
          callout: {
            kind: 'analogy',
            title: 'Single Attendance Register vs. National University Archive',
            body: 'Recording 50 students’ marks in a paper register is **traditional data processing**. Now imagine collecting every exam booklet, recorded lecture video, library loan, biometric tap, canteen receipt, and server access log from 10,000 colleges simultaneously. One desk cannot hold it, so you split materials across many buildings managed by a central catalog—that is the **distributed Big Data model**.',
          },
        },
        {
          id: 'u1c1-types',
          type: 'table',
          title: '5. Types of Data: Structured, Semi-Structured & Unstructured',
          table: {
            caption: 'Classification of Data Types with Schema Behavior and INT312 Examples',
            headers: ['Data Type', 'Schema & Organization', 'Concrete Examples', 'Querying & Storage Tools'],
            rows: [
              [
                'Structured',
                'Rigid, predefined **rows and columns** (fixed schema). Strongly typed and easy to index.',
                'Student records (`roll_no`, `name`, `GPA`), banking transactions, employee payroll tables.',
                'RDBMS (MySQL, PostgreSQL, Oracle), Apache Hive tables.',
              ],
              [
                'Semi-Structured',
                'Self-describing **tags, keys, or delimiters**; flexible schema without strict tabular layout.',
                'Website server logs, JSON API payloads, XML configs, emails with headers, IoT JSON pings.',
                'Apache Cassandra, HBase, MongoDB, Hive (SerDe), Pig.',
              ],
              [
                'Unstructured',
                'No predefined schema or tabular model; roughly **80% of modern enterprise data**.',
                'Social media posts, photographs, videos, CCTV footage, audio calls, scanned PDFs, raw sensor blobs.',
                'HDFS, cloud object storage (S3), data lakes, ML pipelines.',
              ],
            ],
          },
        },
        {
          id: 'u1c1-examples',
          type: 'list',
          title: '6. Everyday Data Examples (Beginner Mapping)',
          bullets: [
            '**Student Records (Structured):** Fixed table columns like `roll_no`, `name`, `branch`, `semester`, and `cgpa`.',
            '**Banking Transactions (Structured):** Timestamped debit/credit ledger rows processed at thousands per second for balance checks and fraud detection.',
            '**Social Media Posts (Unstructured + Semi-Structured):** Free text, hashtags, images, and videos wrapped inside semi-structured JSON metadata (author ID, likes, timestamp).',
            '**Images & Videos (Unstructured):** Binary pixel/audio streams requiring large block-based distributed storage.',
            '**Sensor Readings (Semi-Structured):** Continuous JSON or delimited payloads such as `{"bus": 14, "temp": 38.2, "gps": [28.6, 77.2]}`.',
            '**Website Logs (Semi-Structured):** Line-oriented server records listing client IP, timestamp, HTTP method (`GET`/`POST`), URL path, and status code (`200`, `404`, `500`).',
          ],
        },
        {
          id: 'u1c1-compare',
          type: 'table',
          title: '7. Traditional Data Processing vs. Big Data Processing',
          table: {
            caption: 'Direct Comparison Between Single-Server RDBMS and Distributed Big Data',
            headers: ['Dimension', 'Traditional Processing (RDBMS)', 'Big Data Processing (Hadoop Ecosystem)'],
            rows: [
              ['Data Scale', 'Megabytes to Gigabytes (occasionally low TB)', 'Terabytes, Petabytes, and Exabytes'],
              ['Data Types', 'Primarily structured tables', 'Structured, semi-structured, and unstructured'],
              ['Scaling Strategy', '**Vertical scaling** (bigger CPU/RAM on one host)', '**Horizontal scaling** (adding many commodity nodes)'],
              ['Compute Strategy', 'Move data over network to the compute server', '**Data Locality**: move code directly to the data'],
              ['Schema Timing', '**Schema-on-Write** (validated before insert)', '**Schema-on-Read** (applied dynamically at query time)'],
              ['Hardware Cost', 'Expensive enterprise servers & licenses', 'Open-source stack on **commodity hardware**'],
              ['Failure Model', 'Rare hardware failure assumed; RAID backups', 'Failures expected at scale; **software replication**'],
            ],
          },
        },
        {
          id: 'u1c1-arch',
          type: 'table',
          title: '8. Big Data Architecture Overview (Layered View)',
          table: {
            caption: 'Five Logical Layers of a Modern Big Data Platform',
            headers: ['Layer', 'Primary Purpose', 'Representative Tools'],
            rows: [
              ['1. Data Sources', 'Generate raw structured, semi-structured & unstructured data.', 'Apps, RDBMS, social APIs, IoT sensors, web servers'],
              ['2. Ingestion', 'Move batch files or live streams reliably into storage.', 'Apache Sqoop (batch), Flume, Kafka (streaming)'],
              ['3. Distributed Storage', 'Persist huge datasets durably across commodity clusters.', '**HDFS**, **Apache HBase**, **Apache Cassandra**, S3'],
              ['4. Processing & Compute', 'Transform, aggregate, join, or train models in parallel.', '**MapReduce**, **YARN**, Spark, Tez, **Hive**'],
              ['5. Analytics & Governance', 'Visualize insights, ensure security, privacy & lineage.', 'BI dashboards, SQL engines, Ranger, Kerberos, Atlas'],
            ],
          },
        },
        {
          id: 'u1c1-apps',
          type: 'list',
          title: '9. Real-World Applications & Key Challenges',
          bullets: [
            '**Healthcare:** Disease outbreak surveillance, medical image analysis, patient risk scoring, and genomics.',
            '**Banking & Finance:** Real-time fraud detection, credit risk assessment, and anti-money-laundering analytics.',
            '**E-commerce & Retail:** Personalized recommendations, cart-abandonment analysis, dynamic pricing, and inventory forecasting.',
            '**Transportation:** Live GPS route optimization, ride-sharing surge prediction, and predictive engine maintenance.',
            '**Core Challenges:** **Data privacy & security**, **Veracity** (dirty/missing/biased data), storage and egress cost, network bottlenecks, skill shortages, and integrating legacy siloed databases.',
          ],
        },
        {
          id: 'u1c1-exam',
          type: 'callout',
          title: '10. Important Examination Points',
          callout: {
            kind: 'exam',
            title: 'High-Probability University Questions',
            body: [
              'Always classify **website logs, JSON, and XML** as **semi-structured**—never blindly as structured or unstructured.',
              'Explicitly contrast **Schema-on-Write** (RDBMS) with **Schema-on-Read** (HDFS/Hive) in comparison answers.',
              'Remember the **5-layer Big Data architecture** (Sources -> Ingestion -> Storage -> Processing -> Analytics/Governance).',
            ],
          },
        },
        {
          id: 'u1c1-rev',
          type: 'revision',
          title: '11. Quick Revision & Self-Check Questions',
          qa: [
            {
              q: 'Why can’t an organization simply attach a 1,000 TB hard drive to one computer instead of using Big Data frameworks?',
              a: 'One disk controller reads sequentially at limited MB/s—scanning 1,000 TB would take days, and a single hardware failure halts the entire system. Distributed frameworks split both storage and read/write bandwidth across hundreds of parallel nodes.',
            },
            {
              q: 'Give one university example each of structured, semi-structured, and unstructured data.',
              a: 'Structured: Exam marks SQL table. Semi-structured: LMS JSON login logs or XML syllabus file. Unstructured: Recorded lecture videos and scanned answer sheets.',
            },
          ],
        },
      ],
    },
    {
      id: 'u1-ch2',
      unitId: 'unit-1',
      number: 2,
      title: "The 5 V's of Big Data",
      summary:
        'Master Volume, Velocity, Variety, Veracity, and Value—each explained with formal definition, everyday analogy, real-world example, why it matters, and typical engineering challenge.',
      estimatedMinutes: 15,
      coMappings: ['CO1'],
      officialTopic: "V's of Big Data",
      steps: [
        {
          id: 'u1c2-simple',
          type: 'simple',
          title: '1. Simple Explanation',
          paragraphs: [
            'How do engineers decide whether a dataset is genuinely **Big Data** instead of a normal Excel sheet? They evaluate it across five dimensions known as the **5 V’s of Big Data**: **Volume**, **Velocity**, **Variety**, **Veracity**, and **Value**.',
            'Originally industry analysts started with 3 V’s (Volume, Velocity, Variety). Later **Veracity** (trust/data quality) and **Value** (actual business/academic benefit) were added because collecting huge fast data is useless if it is corrupted or produces no useful decision.',
          ],
        },
        {
          id: 'u1c2-diagram',
          type: 'diagram',
          title: '2. Visual Overview of the 5 V’s',
          diagramId: 'five-vs',
        },
        {
          id: 'u1c2-table',
          type: 'table',
          title: '3. Complete 5 V’s Reference Matrix',
          table: {
            caption: 'INT312 5 V’s — Definition, Analogy, Example, Importance & Challenge',
            headers: ['Dimension', 'Definition', 'Simple Analogy', 'Real-World Example', 'Why It Matters', 'Typical Challenge'],
            rows: [
              [
                '**1. Volume**',
                'The sheer **scale/quantity** of data generated and stored (TB, PB, EB, ZB).',
                'A single bucket of water vs. an entire ocean.',
                'YouTube storing petabytes of videos; bank ledgers spanning decades.',
                'Larger history reveals subtle long-term patterns and improves ML models.',
                'High storage cost, slow backups, and single-disk I/O bottlenecks.',
              ],
              [
                '**2. Velocity**',
                'The **speed** at which data is generated, ingested, and must be acted upon.',
                'Reading a printed newspaper vs. watching a live stock ticker.',
                'UPI / credit-card payments scored for fraud within milliseconds.',
                'Insights lose value if they arrive too late (e.g., after fraudulent transfer).',
                'Handling traffic bursts, streaming latency, and real-time backpressure.',
              ],
              [
                '**3. Variety**',
                'The **diversity of formats**, types, and sources within the dataset.',
                'A shopping basket holding apples, milk, detergent, and a paper receipt.',
                'A hospital uniting MRI scans, doctor notes, lab tables, and wearable streams.',
                'Fusing multiple modalities uncovers insights hidden in any single table.',
                'Schema mismatch, parsing failures, and combining media with SQL rows.',
              ],
              [
                '**4. Veracity**',
                'The **trustworthiness, accuracy, completeness**, and noise level of data.',
                'Checking whether news comes from a verified journal or a rumor.',
                'Fake bot reviews, duplicated sensor pings, missing salary fields (`NULL`).',
                '**Garbage In, Garbage Out**—noisy data produces flawed decisions.',
                'Deduplication, cleaning, validation rules, and outlier detection.',
              ],
              [
                '**5. Value**',
                'The **measurable benefit** extracted from data (revenue, safety, learning).',
                'Refining crude oil into usable aviation fuel.',
                'Retail demand forecasting cutting stockouts and lifting sales by 12%.',
                'Storing petabytes without actionable insight is purely an expense.',
                'Defining clear questions and turning analytics into real decisions.',
              ],
            ],
          },
        },
        {
          id: 'u1c2-mistakes',
          type: 'callout',
          title: '4. Common Mistakes in Exams',
          callout: {
            kind: 'mistake',
            title: 'Never Swap Velocity/Volume or Variety/Veracity',
            body: [
              '**Velocity** measures **rate/speed** (events per second or ms latency), NOT total disk size (**Volume**).',
              '**Variety** means **multiple formats** (CSV, JSON, audio, video); **Veracity** means **data quality & trust** (errors, duplicates, missing values).',
              'Always conclude 5 V’s answers with **Value**—it explains *why* the engineering effort is justified.',
            ],
          },
        },
        {
          id: 'u1c2-qa',
          type: 'questions',
          title: '5. Quick Revision & Scenario Questions',
          qa: [
            {
              q: 'An airline collects 500 MB of engine sensor telemetry per minute across 200 aircraft, with occasional faulty probes. Which V’s stand out?',
              a: 'Velocity (continuous per-minute streams), Volume (rapidly growing historical archive), and Veracity (faulty sensor probes requiring cleaning).',
            },
            {
              q: 'A retail app merges product reviews (text), unboxing videos, inventory SQL tables, and clickstream JSON. Which V is primarily challenged?',
              a: 'Variety—combining unstructured, semi-structured, and structured formats inside one analytics pipeline.',
            },
          ],
        },
      ],
    },
    {
      id: 'u1-ch3',
      unitId: 'unit-1',
      number: 3,
      title: 'Introduction to Apache Hadoop',
      summary:
        'Understand why Apache Hadoop was created, its five architectural pillars (distributed storage, parallel compute, horizontal scalability, fault tolerance, data locality), ecosystem overview, Hadoop vs RDBMS, and real-world deployments.',
      estimatedMinutes: 16,
      coMappings: ['CO1', 'CO3', 'CO4'],
      officialTopic: 'Introduction to Hadoop',
      steps: [
        {
          id: 'u1c3-simple',
          type: 'simple',
          title: '1. What is Apache Hadoop?',
          paragraphs: [
            '**Apache Hadoop** is an open-source Java framework that allows clusters of ordinary, affordable computers (**commodity hardware**) to reliably store and process massive datasets in parallel.',
            'Inspired by Google’s landmark papers on the **Google File System (GFS, 2003)** and **MapReduce (2004)**, Hadoop was created by **Doug Cutting** and **Mike Cafarella** (originally named after Doug’s son’s yellow toy elephant).',
          ],
        },
        {
          id: 'u1c3-pillars',
          type: 'numbered',
          title: '2. Five Core Pillars Behind Hadoop',
          numbered: [
            '**Distributed Storage:** Large files are split into fixed-size blocks (default **128 MB** in Hadoop 2/3) spread across many worker machines.',
            '**Distributed Computing & Parallel Processing:** Every machine reads and processes its local chunk simultaneously, slashing total runtime.',
            '**Horizontal Scalability (Scale-Out):** Add more inexpensive servers to grow both storage and CPU linearly without replacing existing machines.',
            '**Fault Tolerance:** Hardware failure is treated as normal. Blocks are replicated (**RF = 3** by default), and failed compute tasks restart automatically on healthy nodes.',
            '**Data Locality:** Sending a small Java program (kilobytes) to the server holding a 10 TB block is orders of magnitude faster than streaming 10 TB across the network.',
          ],
        },
        {
          id: 'u1c3-eco',
          type: 'diagram',
          title: '3. Apache Hadoop Ecosystem Overview',
          diagramId: 'hadoop-ecosystem',
        },
        {
          id: 'u1c3-ecotable',
          type: 'table',
          title: '4. Key Tools in the Hadoop Ecosystem',
          table: {
            caption: 'Where Each Tool Appears in INT312',
            headers: ['Ecosystem Tool', 'Category', 'Role in Big Data Pipelines', 'INT312 Unit'],
            rows: [
              ['**HDFS**', 'Storage', 'Fault-tolerant distributed block file system.', 'Unit II'],
              ['**YARN**', 'Resource Mgmt', 'Cluster scheduler & container allocator.', 'Unit III'],
              ['**MapReduce**', 'Batch Compute', 'Parallel `(key, value)` programming model.', 'Units II & III'],
              ['**Apache Hive**', 'Data Warehouse', 'SQL-like HiveQL analytics compiled to MR/Tez/Spark.', 'Unit IV'],
              ['**Apache HBase**', 'NoSQL DB', 'Wide-column random read/write store over HDFS.', 'Unit V'],
              ['**Apache Cassandra**', 'NoSQL DB (peer ecosystem)', 'Masterless P2P wide-column database (CQL).', 'Unit VI'],
              ['**Apache Pig**', 'Dataflow Scripting', 'Pig Latin procedural scripts (lazy evaluation).', 'PYQ-Only (Set A Q6)'],
              ['**ZooKeeper**', 'Coordination', 'Leader election, cluster config, HA failover.', 'Units II & V'],
            ],
          },
        },
        {
          id: 'u1c3-vs',
          type: 'table',
          title: '5. Hadoop vs. Traditional Databases (RDBMS)',
          table: {
            caption: 'Choosing Batch Analytics vs. Live Transactions',
            headers: ['Feature', 'Apache Hadoop', 'Traditional RDBMS'],
            rows: [
              ['Best Use Case', '**OLAP** batch analytics, archival logs, ETL, data lakes', '**OLTP** live bookings, banking transfers, inventory'],
              ['Latency', 'High (seconds to hours)', 'Very low (milliseconds)'],
              ['Data Volume', 'Terabytes to Petabytes', 'Gigabytes to low Terabytes'],
              ['Update Pattern', 'Write-once, read-many (append-friendly)', 'Frequent random inserts, updates & deletes (ACID)'],
              ['Scaling', 'Horizontal (**scale-out**)', 'Primarily vertical (**scale-up**)'],
              ['Schema', '**Schema-on-Read**', '**Schema-on-Write**'],
            ],
          },
        },
        {
          id: 'u1c3-proscons',
          type: 'advantages',
          title: '6. Advantages & Limitations of Hadoop',
          pros: [
            'Extremely cost-effective storage on commodity servers.',
            'Built-in fault tolerance via automatic block replication and task retry.',
            'Stores all data types (structured, semi-structured, unstructured) without upfront schema lock-in.',
            'Scales linearly to thousands of nodes and petabytes of data.',
          ],
          cons: [
            'High batch latency—unsuited for millisecond OLTP lookups.',
            'Inefficient for millions of tiny files (**small-files problem** exhausts NameNode RAM).',
            'Classic MapReduce is disk-heavy between Map and Reduce (Spark is faster for iterative ML).',
          ],
        },
        {
          id: 'u1c3-apps',
          type: 'list',
          title: '7. Real-World Hadoop Applications',
          bullets: [
            '**Telecommunications:** Processing billions of daily Call Detail Records (CDRs) to detect network congestion and billing anomalies.',
            '**E-commerce:** Storing multi-year clickstreams, search logs, and running nightly product recommendation jobs.',
            '**Banking & Insurance:** Archiving regulatory records, risk modeling, and batch fraud pattern discovery.',
            '**Web Search & Ad Tech:** Building inverted search indexes and aggregating ad-click metrics.',
          ],
        },
      ],
    },
    {
      id: 'u1-ch4',
      unitId: 'unit-1',
      number: 4,
      title: 'Components of Hadoop (MRv1 vs. YARN Architecture)',
      summary:
        'Examine Hadoop Common, HDFS, YARN, and MapReduce in detail, trace how Client, NameNode, DataNodes, ResourceManager, NodeManagers, ApplicationMaster, and Tasks cooperate, and distinguish MRv1 from YARN cleanly.',
      estimatedMinutes: 16,
      coMappings: ['CO2', 'CO3'],
      officialTopic: 'Components of Hadoop',
      steps: [
        {
          id: 'u1c4-core',
          type: 'table',
          title: '1. The Four Core Components of Apache Hadoop',
          table: {
            caption: 'Responsibilities, Daemons & Analogies',
            headers: ['Component', 'Primary Role', 'Key Daemons / APIs', 'Simple Analogy'],
            rows: [
              [
                '**Hadoop Common**',
                'Shared Java libraries, RPC layer, config parsers, and OS/filesystem abstractions.',
                '`core-site.xml`, `Configuration`, `FileSystem`',
                'The toolbox and electrical wiring connecting every room.',
              ],
              [
                '**HDFS**',
                'Distributed, replicated, fault-tolerant block storage.',
                '**NameNode**, **DataNode**, **Secondary NameNode**',
                'A warehouse splitting cargo across many shelves with spare copies.',
              ],
              [
                '**YARN**',
                'Cluster resource management & job scheduling (Hadoop 2.x/3.x).',
                '**ResourceManager**, **NodeManager**, **ApplicationMaster**, Containers',
                'Air-traffic control assigning CPU/RAM slots fairly across flights.',
              ],
              [
                '**MapReduce**',
                'Parallel key-value batch processing engine.',
                '`Mapper`, `Reducer`, `Driver`, `Combiner`, `Partitioner`',
                'A team counting books in separate aisles, then summing totals.',
              ],
            ],
          },
        },
        {
          id: 'u1c4-v1v2',
          type: 'diagram',
          title: '2. Hadoop MapReduce v1 (Legacy) vs. YARN / MRv2 (Modern)',
          diagramId: 'hadoop-v1-vs-yarn',
        },
        {
          id: 'u1c4-yarn-flow',
          type: 'diagram',
          title: '3. Client, NameNode, ResourceManager, NodeManager & ApplicationMaster Interaction',
          diagramId: 'yarn-workflow',
        },
        {
          id: 'u1c4-version',
          type: 'callout',
          title: '4. Critical Architectural Distinction (Never Mix Generations)',
          callout: {
            kind: 'version',
            title: 'Hadoop 1.x (MRv1) vs. Hadoop 2.x / 3.x (YARN / MRv2)',
            body: [
              '**Hadoop 1.x (MRv1):** Used **JobTracker** (single master managing both resources AND job lifecycle) and **TaskTracker** (rigid fixed Map/Reduce slots). Bottlenecked at ~4,000 nodes and ran MapReduce only.',
              '**Hadoop 2.x & 3.x (YARN / MRv2):** Decoupled resource management (**ResourceManager** + **NodeManager**) from per-job control (**ApplicationMaster**). Allows MapReduce, Spark, Tez, and Flink to share one cluster.',
            ],
          },
        },
        {
          id: 'u1c4-flow',
          type: 'numbered',
          title: '5. How All Seven Actors Cooperate End-to-End',
          numbered: [
            '**Client** uploads input data to HDFS via Hadoop Common libraries.',
            '**NameNode** splits file metadata logically and tracks which **DataNodes** hold each block replica.',
            '**Client** submits the compiled job JAR to the YARN **ResourceManager**.',
            '**ResourceManager** instructs a **NodeManager** to launch a per-job **ApplicationMaster** inside Container 0.',
            '**ApplicationMaster** queries block locations and requests task containers directly on the **DataNodes** holding input blocks (**Data Locality**).',
            '**NodeManagers** spawn Map and Reduce task containers on those hosts.',
            '**MapReduce Tasks** read input splits, shuffle intermediate `(K2, V2)` pairs, reduce, and write `part-r-*` back to HDFS.',
          ],
        },
      ],
    },
    {
      id: 'u1-ch5',
      unitId: 'unit-1',
      number: 5,
      title: 'Installing Apache Hadoop (3.3.6)',
      summary:
        'Complete installation walkthrough for Hadoop 3.3.6 in Pseudo-Distributed Mode: prerequisites, OpenJDK 11, passwordless SSH, environment variables, all four XML configs, NameNode format, startup verification, shutdown, and troubleshooting.',
      estimatedMinutes: 20,
      coMappings: ['CO3', 'CO5'],
      officialTopic: 'Installation of Apache Hadoop',
      steps: [
        {
          id: 'u1c5-modes',
          type: 'table',
          title: '1. Three Hadoop Installation Modes',
          table: {
            caption: 'Comparing Standalone, Pseudo-Distributed & Fully Distributed Modes',
            headers: ['Mode', 'Daemons Running', 'File System', 'Typical Use'],
            rows: [
              ['**Standalone (Local)**', 'None (single JVM process)', 'Local OS filesystem', 'Fast Java debugging & unit testing'],
              ['**Pseudo-Distributed**', 'All 5 daemons as separate JVMs on ONE host', 'HDFS (`localhost:9000`)', 'University labs, INT312 practicals & exams'],
              ['**Fully Distributed**', 'Daemons spread across multiple physical/cloud nodes', 'Multi-node HDFS with real RF=3', 'Production enterprise clusters'],
            ],
          },
        },
        {
          id: 'u1c5-prereq',
          type: 'code',
          title: '2. Prerequisites: OpenJDK 11, Passwordless SSH & Extraction',
          code: {
            id: 'u1-install-prereq',
            filename: 'install_hadoop_prereq.sh',
            language: 'bash',
            versionNote: 'Version assumption: Ubuntu / WSL2 with OpenJDK 11 and Apache Hadoop 3.3.6. Do not mix Hadoop 1.x/2.x port numbers (e.g., 50070) or JobTracker configs.',
            code: `# 1. Install OpenJDK 11, SSH server, and wget
sudo apt update && sudo apt install -y openjdk-11-jdk openssh-server wget

# 2. Verify Java installation
java -version

# 3. Configure passwordless SSH (required for start-dfs.sh / start-yarn.sh)
ssh-keygen -t rsa -P '' -f ~/.ssh/id_rsa
cat ~/.ssh/id_rsa.pub >> ~/.ssh/authorized_keys
chmod 0600 ~/.ssh/authorized_keys
ssh localhost exit

# 4. Download & extract Apache Hadoop 3.3.6
wget https://downloads.apache.org/hadoop/common/hadoop-3.3.6/hadoop-3.3.6.tar.gz
tar -xzf hadoop-3.3.6.tar.gz
sudo mv hadoop-3.3.6 /usr/local/hadoop`,
            explanation: [
              'Hadoop is implemented in Java; OpenJDK 8 or 11 is the recommended baseline for Hadoop 3.3.6.',
              'Passwordless SSH lets startup scripts spawn local daemons cleanly without interactive password prompts.',
              '`chmod 0600 ~/.ssh/authorized_keys` is mandatory—OpenSSH rejects keys if permissions are too wide.',
            ],
            expectedOutput: `openjdk version "11.0.22" 2024-01-16
OpenJDK Runtime Environment (build 11.0.22+7)
/usr/local/hadoop extracted successfully`,
          },
        },
        {
          id: 'u1c5-env',
          type: 'code',
          title: '3. Environment Variables (~/.bashrc & hadoop-env.sh)',
          code: {
            id: 'u1-install-env',
            filename: 'hadoop_env.sh',
            language: 'bash',
            code: `# Add to ~/.bashrc
export JAVA_HOME=/usr/lib/jvm/java-11-openjdk-amd64
export HADOOP_HOME=/usr/local/hadoop
export HADOOP_INSTALL=$HADOOP_HOME
export HADOOP_MAPRED_HOME=$HADOOP_HOME
export HADOOP_COMMON_HOME=$HADOOP_HOME
export HADOOP_HDFS_HOME=$HADOOP_HOME
export YARN_HOME=$HADOOP_HOME
export PATH=$PATH:$HADOOP_HOME/bin:$HADOOP_HOME/sbin

source ~/.bashrc

# Explicitly export JAVA_HOME inside hadoop-env.sh for non-interactive SSH daemons
echo "export JAVA_HOME=/usr/lib/jvm/java-11-openjdk-amd64" >> $HADOOP_HOME/etc/hadoop/hadoop-env.sh`,
          },
        },
        {
          id: 'u1c5-core',
          type: 'code',
          title: '4. core-site.xml (Default File System URI)',
          code: {
            id: 'u1-core-site',
            filename: 'core-site.xml',
            language: 'xml',
            code: `<configuration>
  <property>
    <name>fs.defaultFS</name>
    <value>hdfs://localhost:9000</value>
  </property>
</configuration>`,
            explanation: ['`fs.defaultFS` defines the default NameNode RPC address used by every `hdfs dfs` command.'],
          },
        },
        {
          id: 'u1c5-hdfs',
          type: 'code',
          title: '5. hdfs-site.xml (Replication & Storage Paths)',
          code: {
            id: 'u1-hdfs-site',
            filename: 'hdfs-site.xml',
            language: 'xml',
            code: `<configuration>
  <property>
    <name>dfs.replication</name>
    <value>1</value>
  </property>
  <property>
    <name>dfs.namenode.name.dir</name>
    <value>file:///home/student/hadoopdata/namenode</value>
  </property>
  <property>
    <name>dfs.datanode.data.dir</name>
    <value>file:///home/student/hadoopdata/datanode</value>
  </property>
</configuration>`,
            explanation: ['Replace `student` with your actual Linux username. Use `dfs.replication = 1` on a single-node lab (production defaults to `3`).'],
          },
        },
        {
          id: 'u1c5-mapred',
          type: 'code',
          title: '6. mapred-site.xml & yarn-site.xml',
          code: {
            id: 'u1-mapred-yarn',
            filename: 'mapred-site.xml & yarn-site.xml',
            language: 'xml',
            code: `<!-- mapred-site.xml -->
<configuration>
  <property>
    <name>mapreduce.framework.name</name>
    <value>yarn</value>
  </property>
</configuration>

<!-- yarn-site.xml -->
<configuration>
  <property>
    <name>yarn.nodemanager.aux-services</name>
    <value>mapreduce_shuffle</value>
  </property>
  <property>
    <name>yarn.nodemanager.env-whitelist</name>
    <value>JAVA_HOME,HADOOP_COMMON_HOME,HADOOP_HDFS_HOME,HADOOP_CONF_DIR,CLASSPATH_PREPEND_DISTCACHE,HADOOP_YARN_HOME,HADOOP_MAPRED_HOME</value>
  </property>
</configuration>`,
            explanation: [
              '`mapreduce.framework.name=yarn` routes MapReduce jobs onto YARN containers.',
              '`mapreduce_shuffle` allows NodeManagers to serve intermediate map output to Reducers.',
              '`env-whitelist` ensures Hadoop 3 containers inherit mandatory environment variables.',
            ],
          },
        },
        {
          id: 'u1c5-start',
          type: 'code',
          title: '7. Format NameNode, Start, Verify & Stop Services',
          code: {
            id: 'u1-start-verify',
            filename: 'start_stop_hadoop.sh',
            language: 'bash',
            code: `# Format NameNode ONLY ONCE on initial setup!
hdfs namenode -format

# Start HDFS & YARN daemons
start-dfs.sh
start-yarn.sh

# Verify all 5 Hadoop Java daemons are alive
jps

# Hadoop 3.x Web UIs:
# NameNode UI:        http://localhost:9870
# ResourceManager UI: http://localhost:8088

# Clean shutdown order
stop-yarn.sh
stop-dfs.sh`,
            expectedOutput: `12450 NameNode
12612 DataNode
12830 SecondaryNameNode
13045 ResourceManager
13218 NodeManager
13400 Jps`,
            outputNote: 'Hadoop 3 NameNode UI uses port 9870 (older Hadoop 2 used 50070).',
          },
        },
        {
          id: 'u1c5-errors',
          type: 'table',
          title: '8. Troubleshooting Common Installation Errors',
          table: {
            caption: 'Symptom, Root Cause & Verified Fix',
            headers: ['Error / Symptom', 'Root Cause', 'Fix'],
            rows: [
              ['`DataNode` missing in `jps`', 'Re-formatting NameNode changed `clusterID`, mismatching DataNode’s `VERSION` file.', 'Clear old lab datanode folder contents or align `clusterID` inside `current/VERSION`.'],
              ['`ERROR: JAVA_HOME is not set`', 'Non-interactive SSH shells skip `~/.bashrc`.', 'Set `export JAVA_HOME=...` directly inside `etc/hadoop/hadoop-env.sh`.'],
              ['`Connection refused` on port `9000`', 'NameNode failed to launch or stopped.', 'Inspect `$HADOOP_HOME/logs/*namenode*.log` and restart `start-dfs.sh`.'],
              ['`Permission denied (publickey)`', 'SSH key missing or wrong file permissions.', 'Verify `sshd` is running and run `chmod 0600 ~/.ssh/authorized_keys`.'],
            ],
          },
        },
      ],
    },
  ],
};
