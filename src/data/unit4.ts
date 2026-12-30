import type { UnitData } from '../types/course';

export const UNIT_4: UnitData = {
  id: 'unit-4',
  roman: 'IV',
  number: 4,
  title: 'Introduction to Apache Hive',
  shortTitle: 'Apache Hive',
  description:
    'Complete 8-chapter Apache Hive textbook: introduction & architecture, installation (Derby vs MySQL Metastore), all 17 primitive & complex data types, Managed vs External tables, all 18 HiveQL operations including JOINs, all Hive operators, static/dynamic partitioning, and hash-based bucketing.',
  officialTopics: [
    'Hive Installation',
    'Hive Data Types',
    'Hive Bucketing',
    'Hive Partitioning',
    'HiveQL Operations',
    'Hive Operators',
  ],
  coMappings: ['CO3', 'CO5', 'CO6'],
  versionAssumption: 'Apache Hive 3.1.3 on Hadoop 3.3.x with Derby (lab) or MySQL (multi-user) Metastore',
  chapters: [
    {
      id: 'u4-ch1',
      unitId: 'unit-4',
      number: 1,
      title: 'Introduction to Apache Hive & Architecture',
      summary:
        'Understand why Apache Hive brings SQL-like analytics to HDFS, inspect Driver, Compiler, Metastore, and Execution Engine, and compare Hive vs RDBMS vs HDFS.',
      estimatedMinutes: 12,
      coMappings: ['CO3'],
      officialTopic: 'Introduction to Hive',
      steps: [
        {
          id: 'u4c1-simple',
          type: 'simple',
          title: '1. What is Apache Hive?',
          paragraphs: [
            '**Apache Hive** is an open-source distributed **data warehouse** built on top of Apache Hadoop. It allows analysts to query petabytes of files stored in **HDFS** using a familiar SQL-like language called **HiveQL (HQL)**.',
            'Instead of writing 100 lines of Java MapReduce code for every filter or `GROUP BY`, Hive automatically compiles declarative HiveQL queries into **MapReduce, Apache Tez, or Apache Spark** execution DAGs.',
          ],
        },
        {
          id: 'u4c1-arch',
          type: 'diagram',
          title: '2. Apache Hive Architecture Diagram',
          diagramId: 'hive-architecture',
        },
        {
          id: 'u4c1-components',
          type: 'list',
          title: '3. Core Hive Components',
          bullets: [
            '**User Interfaces:** Legacy `hive` CLI, **Beeline** (recommended JDBC client connecting to HiveServer2), ODBC, and Web UI.',
            '**Driver:** Accepts HiveQL queries, tracks session handles, manages query lifecycle, and invokes Compiler & Execution Engine.',
            '**Compiler:** Parses SQL syntax, checks table schemas in the **Metastore**, builds a logical DAG plan, optimizes it, and generates physical execution steps.',
            '**Metastore (RDBMS):** Stores **metadata ONLY**—table names, columns, types, partitions, and HDFS paths. Never stores table rows! Embedded **Derby** supports 1 user (lab); **MySQL/PostgreSQL** is used in production.',
            '**Execution Engine:** Runs the compiled plan on **MapReduce**, **Tez** (default modern Hive 2/3 DAG engine), or **Spark** against actual HDFS files.',
          ],
        },
        {
          id: 'u4c1-vs',
          type: 'table',
          title: '4. Hive vs. Traditional SQL Database vs. Raw HDFS',
          table: {
            headers: ['Feature', 'Traditional RDBMS', 'Apache Hive', 'Raw HDFS'],
            rows: [
              ['Primary Role', '**OLTP** (live transactions)', '**OLAP** (batch analytics warehouse)', 'Distributed raw file storage'],
              ['Schema Model', '**Schema-on-Write**', '**Schema-on-Read**', 'No built-in schema'],
              ['Language', 'SQL', '**HiveQL (HQL)**', 'HDFS CLI / Java API'],
              ['Latency', 'Milliseconds', 'Seconds to minutes (batch)', 'Sequential streaming throughput'],
              ['Row Updates/Deletes', 'Native & fast (ACID)', 'Requires **ACID ORC** transactional tables', 'Not supported (append/overwrite)'],
            ],
          },
        },
      ],
    },
    {
      id: 'u4-ch2',
      unitId: 'unit-4',
      number: 2,
      title: 'Hive Installation (Hive 3.1.3)',
      summary:
        'Prerequisites, environment variables, HDFS warehouse setup, Derby vs MySQL Metastore initialization, starting Hive/Beeline, and common error fixes.',
      estimatedMinutes: 14,
      coMappings: ['CO3', 'CO5'],
      officialTopic: 'Hive Installation',
      steps: [
        {
          id: 'u4c2-install',
          type: 'code',
          title: '1. Complete Hive 3.1.3 Installation & Metastore Setup',
          code: {
            id: 'u4-hive-install',
            filename: 'install_hive.sh',
            language: 'bash',
            versionNote: 'Hive 3.1.3 targets Hadoop 3.3.x with OpenJDK 8/11. Hive 2.x/3.x recommend Beeline + HiveServer2 for multi-user access.',
            code: `# 1. Download & extract Apache Hive 3.1.3
wget https://downloads.apache.org/hive/hive-3.1.3/apache-hive-3.1.3-bin.tar.gz
tar -xzf apache-hive-3.1.3-bin.tar.gz
sudo mv apache-hive-3.1.3-bin /usr/local/hive

# 2. Configure ~/.bashrc
export HIVE_HOME=/usr/local/hive
export PATH=$PATH:$HIVE_HOME/bin
source ~/.bashrc

# 3. Create required HDFS warehouse directories (Hadoop must be running)
hdfs dfs -mkdir -p /tmp /user/hive/warehouse
hdfs dfs -chmod g+w /tmp /user/hive/warehouse

# 4. Initialize embedded Derby Metastore (lab single-user)
schematool -dbType derby -initSchema

# 5. Start Hive CLI OR HiveServer2 + Beeline
hive
# Multi-user alternative:
# hiveserver2 &
# beeline -u jdbc:hive2://localhost:10000`,
            expectedOutput: `Initialization script completed
schemaTool completed
hive> SHOW DATABASES;
default`,
          },
        },
        {
          id: 'u4c2-errors',
          type: 'table',
          title: '2. Common Hive Installation Errors & Fixes',
          table: {
            headers: ['Error / Symptom', 'Cause', 'Fix'],
            rows: [
              ['`Another instance of Derby may have already booted`', 'Embedded Derby allows only 1 concurrent JVM session.', 'Close the first session or switch Metastore to MySQL/PostgreSQL.'],
              ['`Guava version conflict / NoSuchMethodError`', 'Incompatible `guava-*.jar` between Hadoop 3.3 and Hive 3.1.', 'Replace older `guava-19.0.jar` in `$HIVE_HOME/lib/` with Hadoop’s `guava-27.0-jre.jar`.'],
              ['`metastore_db not initialized`', 'Skipped `schematool` step.', 'Run `schematool -dbType derby -initSchema` once.'],
            ],
          },
        },
      ],
    },
    {
      id: 'u4-ch3',
      unitId: 'unit-4',
      number: 3,
      title: 'Hive Data Types (All 17 Types)',
      summary:
        'Cover every numeric, string, boolean, temporal, and complex collection data type in Apache Hive with concrete examples.',
      estimatedMinutes: 10,
      coMappings: ['CO5'],
      officialTopic: 'Hive Data Types',
      steps: [
        {
          id: 'u4c3-prim',
          type: 'table',
          title: '1. All 13 Primitive Hive Data Types',
          table: {
            headers: ['Category', 'Type', 'Size / Behavior', 'Example'],
            rows: [
              ['Numeric', '**`TINYINT`**', '1-byte signed integer (`-128` to `127`)', '`42Y`'],
              ['Numeric', '**`SMALLINT`**', '2-byte signed integer (`-32,768` to `32,767`)', '`1200S`'],
              ['Numeric', '**`INT`**', '4-byte signed integer', '`55000`'],
              ['Numeric', '**`BIGINT`**', '8-byte signed integer (populations, IDs)', '`9876543210L`'],
              ['Numeric', '**`FLOAT`**', '4-byte single-precision floating point', '`3.14f`'],
              ['Numeric', '**`DOUBLE`**', '8-byte double-precision floating point', '`99.985`'],
              ['Numeric', '**`DECIMAL(p,s)`**', 'Exact fixed-point decimal (money/salaries)', '`DECIMAL(10,2)`'],
              ['String', '**`STRING`**', 'Variable-length UTF-8 string (no fixed max)', "`'Alice'`"],
              ['String', '**`VARCHAR(n)`**', 'Variable-length string capped at `n` characters', '`VARCHAR(50)`'],
              ['String', '**`CHAR(n)`**', 'Fixed-length space-padded string', '`CHAR(2)`'],
              ['Boolean', '**`BOOLEAN`**', '`TRUE` or `FALSE`', '`TRUE`'],
              ['Temporal', '**`DATE`**', 'Calendar date `YYYY-MM-DD`', "`DATE '2022-01-15'`"],
              ['Temporal', '**`TIMESTAMP`**', 'Date + time with nanosecond precision', "`'2026-12-29 10:30:00'`"],
            ],
          },
        },
        {
          id: 'u4c3-complex',
          type: 'table',
          title: '2. All 4 Complex Collection Data Types',
          table: {
            headers: ['Type', 'Example Declaration', 'Access Syntax & Use Case'],
            rows: [
              ['**`ARRAY<T>`**', '`skills ARRAY<STRING>`', '`skills[0]` — ordered list of homogeneous items.'],
              ['**`MAP<K,V>`**', '`marks MAP<STRING, INT>`', "`marks['BigData']` — key-value lookup dictionary."],
              ['**`STRUCT<...>`**', '`addr STRUCT<city:STRING, pin:INT>`', '`addr.city` — named record of mixed types.'],
              ['**`UNIONTYPE<...>`**', '`val UNIONTYPE<INT, STRING>`', 'Value holding exactly ONE of the listed types at a time.'],
            ],
          },
        },
      ],
    },
    {
      id: 'u4-ch4',
      unitId: 'unit-4',
      number: 4,
      title: 'Hive Table Types (Managed vs. External)',
      summary:
        'Understand table ownership, default HDFS warehouse directories, `CREATE TABLE`, `DESCRIBE FORMATTED`, loading data, and what happens on `DROP TABLE`.',
      estimatedMinutes: 10,
      coMappings: ['CO5'],
      officialTopic: 'Hive Table Types',
      steps: [
        {
          id: 'u4c4-compare',
          type: 'table',
          title: '1. Managed (Internal) vs. External Tables',
          table: {
            headers: ['Aspect', 'Managed (Internal) Table', 'External Table'],
            rows: [
              ['DDL Syntax', '`CREATE TABLE ...`', '`CREATE EXTERNAL TABLE ... LOCATION ...`'],
              ['Data Ownership', 'Hive owns **both metadata AND HDFS files**', 'Hive owns **metadata ONLY**'],
              ['Default HDFS Path', '`/user/hive/warehouse/<db>.db/<table>`', 'Custom shared path from `LOCATION`'],
              ['Effect of `DROP TABLE`', '**Deletes metadata AND actual HDFS data!**', '**Deletes metadata ONLY**; HDFS files stay safe!'],
              ['`TRUNCATE TABLE`', 'Supported', 'Not supported'],
              ['Best Use Case', 'Exclusive staging/temp warehouse tables', 'Shared production datasets (Hive + Spark + Pig)'],
            ],
          },
        },
        {
          id: 'u4c4-code',
          type: 'code',
          title: '2. Creating, Inspecting & Dropping Both Table Types',
          code: {
            id: 'u4-table-types',
            filename: 'managed_vs_external.hql',
            language: 'hiveql',
            code: `-- Managed (Internal) Table
CREATE TABLE students_managed (roll_no INT, name STRING, marks INT)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- External Table pointing to existing HDFS folder
CREATE EXTERNAL TABLE students_external (roll_no INT, name STRING, marks INT)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ','
LOCATION '/shared_data/students/';

-- Inspect ownership ('MANAGED_TABLE' vs 'EXTERNAL_TABLE')
DESCRIBE FORMATTED students_external;

-- Load local file into managed table (omit LOCAL to move from HDFS)
LOAD DATA LOCAL INPATH '/home/student/students.csv' INTO TABLE students_managed;

-- DROP behavior differs drastically!
DROP TABLE students_managed;   -- deletes metadata + HDFS directory
DROP TABLE students_external;  -- deletes metadata ONLY; /shared_data/students/ untouched`,
          },
        },
      ],
    },
    {
      id: 'u4-ch5',
      unitId: 'unit-4',
      number: 5,
      title: 'HiveQL Operations (DDL, DML, Sorting & JOINs)',
      summary:
        'Master all 18 essential HiveQL commands including `CREATE/USE/SHOW/ALTER/LOAD/INSERT/SELECT/WHERE/GROUP BY/ORDER BY/SORT BY/DISTRIBUTE BY/LIMIT/DROP/TRUNCATE` and `JOIN` types.',
      estimatedMinutes: 16,
      coMappings: ['CO5'],
      officialTopic: 'HiveQL Operations',
      steps: [
        {
          id: 'u4c5-hql',
          type: 'code',
          title: '1. Complete HiveQL Command Reference',
          code: {
            id: 'u4-hiveql-ops',
            filename: 'hiveql_operations.hql',
            language: 'hiveql',
            code: `CREATE DATABASE IF NOT EXISTS university;
SHOW DATABASES;
USE university;

CREATE TABLE students (roll_no INT, name STRING, dept STRING, marks INT)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

DESCRIBE students;
ALTER TABLE students ADD COLUMNS (email STRING);
LOAD DATA LOCAL INPATH '/home/student/students.csv' INTO TABLE students;
INSERT INTO TABLE students VALUES (106, 'Riya', 'CSE', 92, 'riya@uni.edu');

-- Aggregation & Filtering
SELECT dept, COUNT(*) AS cnt, AVG(marks) AS avg_marks
FROM students
WHERE marks >= 60
GROUP BY dept
ORDER BY avg_marks DESC
LIMIT 5;

-- Global sort (1 reducer) vs Local sort (parallel) vs Routing
SELECT * FROM students ORDER BY marks DESC;
SELECT * FROM students DISTRIBUTE BY dept SORT BY marks DESC;

-- JOIN operations: INNER, LEFT OUTER, RIGHT OUTER, FULL OUTER
SELECT s.name, d.hod
FROM students s
INNER JOIN departments d ON s.dept = d.dept_name;

SELECT s.name, d.hod
FROM students s
LEFT OUTER JOIN departments d ON s.dept = d.dept_name;

TRUNCATE TABLE students;
DROP TABLE IF EXISTS students;`,
          },
        },
        {
          id: 'u4c5-sort',
          type: 'table',
          title: '2. ORDER BY vs. SORT BY vs. DISTRIBUTE BY',
          table: {
            headers: ['Clause', 'Reducers Used', 'Guarantee', 'Performance'],
            rows: [
              ['**`ORDER BY`**', '1 single Reducer', 'Globally sorted entire result set', 'Slowest on massive tables'],
              ['**`SORT BY`**', 'Multiple Reducers', 'Sorted locally within EACH Reducer file', 'Fast & parallel'],
              ['**`DISTRIBUTE BY`**', 'Multiple Reducers', 'Same column value always goes to same Reducer', 'Often combined with `SORT BY`'],
            ],
          },
        },
      ],
    },
    {
      id: 'u4-ch6',
      unitId: 'unit-4',
      number: 6,
      title: 'Hive Operators (Practical Queries)',
      summary:
        'Cover arithmetic, relational, logical, comparison, `BETWEEN`, `IN`, `LIKE`, `IS NULL`, `IS NOT NULL`, `RLIKE` (regex), and conditional `CASE WHEN` expressions.',
      estimatedMinutes: 12,
      coMappings: ['CO5'],
      officialTopic: 'Hive Operators',
      steps: [
        {
          id: 'u4c6-ops',
          type: 'code',
          title: '1. Complete Hive Operators Query Examples',
          code: {
            id: 'u4-hive-operators',
            filename: 'hive_operators.hql',
            language: 'hiveql',
            code: `-- Arithmetic (+, -, *, /, %) & Comparison (=, !=, <>, <, <=, >, >=)
SELECT emp_name, salary, salary * 0.10 AS annual_raise
FROM employee_data
WHERE salary <> 55000 AND department = 'IT';

-- Logical (AND, OR, NOT), IN & BETWEEN
SELECT emp_name, department, salary
FROM employee_data
WHERE department IN ('IT', 'HR')
  AND salary BETWEEN 55000 AND 80000;

-- LIKE (% wildcard, _ single char) & RLIKE (Java regex)
SELECT emp_name FROM employee_data WHERE emp_name LIKE 'A%';
SELECT emp_name FROM employee_data WHERE emp_name RLIKE '^(A|C).*e$';

-- NULL Checks (NEVER write bonus = NULL!)
SELECT emp_name, bonus FROM employee_data WHERE bonus IS NULL;
SELECT emp_name, bonus FROM employee_data WHERE bonus IS NOT NULL;

-- Conditional CASE WHEN
SELECT emp_name, salary,
  CASE
    WHEN salary >= 75000 THEN 'Senior Band'
    WHEN salary >= 55000 THEN 'Mid Band'
    ELSE 'Entry Band'
  END AS salary_band
FROM employee_data;`,
            explanation: [
              'SQL three-valued logic evaluates `bonus = NULL` as `UNKNOWN`—always use **`IS NULL`** or **`IS NOT NULL`**.',
              '**`LIKE`** supports SQL wildcards (`%`, `_`); **`RLIKE`** evaluates full Java regular expressions.',
            ],
          },
        },
      ],
    },
    {
      id: 'u4-ch7',
      unitId: 'unit-4',
      number: 7,
      title: 'Hive Partitioning (Static & Dynamic)',
      summary:
        'Organize tables into HDFS subdirectories by column value to unlock dramatic query speedups through partition pruning.',
      estimatedMinutes: 14,
      coMappings: ['CO5', 'CO6'],
      officialTopic: 'Hive Partitioning',
      steps: [
        {
          id: 'u4c7-diagram',
          type: 'diagram',
          title: '1. Partitioning (Directories) vs. Bucketing (Hash Files)',
          diagramId: 'hive-partition-bucket',
        },
        {
          id: 'u4c7-rules',
          type: 'list',
          title: '2. Partition Pruning, Static & Dynamic Rules',
          bullets: [
            '**Partition Pruning:** Filtering `WHERE section = \'A\'` scans ONLY `/section=A/`, skipping all other directories.',
            '**Static Partitioning:** You explicitly supply `PARTITION (section=\'A\')` during `INSERT`/`LOAD`.',
            '**Dynamic Partitioning:** Hive infers folder values from the **LAST column(s)** of the `SELECT` statement.',
            '**Cardinality Rule:** Partition only by **low-cardinality** columns (`state`, `year`, `section`, `dept`). Never partition by `emp_id` (small-files problem crashes NameNode RAM).',
          ],
        },
        {
          id: 'u4c7-code',
          type: 'code',
          title: '3. Complete Static & Dynamic Partitioning Script',
          code: {
            id: 'u4-hive-partition',
            filename: 'hive_partitioning.hql',
            language: 'hiveql',
            code: `CREATE TABLE part_student_marks (
  roll_no INT, name STRING, subject STRING, marks INT
)
PARTITIONED BY (section STRING)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- Static partition insert
INSERT INTO TABLE part_student_marks PARTITION (section='A')
SELECT roll_no, name, subject, marks FROM student_marks WHERE section='A';

-- Dynamic partition insert (required flags)
SET hive.exec.dynamic.partition=true;
SET hive.exec.dynamic.partition.mode=nonstrict;

INSERT OVERWRITE TABLE part_student_marks PARTITION (section)
SELECT roll_no, name, subject, marks, section FROM student_marks;

SHOW PARTITIONS part_student_marks;
ALTER TABLE part_student_marks ADD IF NOT EXISTS PARTITION (section='D');
ALTER TABLE part_student_marks DROP IF EXISTS PARTITION (section='D');`,
            expectedOutput: `section=A
section=B
section=C`,
          },
        },
      ],
    },
    {
      id: 'u4-ch8',
      unitId: 'unit-4',
      number: 8,
      title: 'Hive Bucketing (CLUSTERED BY emp_id INTO 4 BUCKETS)',
      summary:
        'Distribute high-cardinality data deterministically across hash-based bucket files for balanced joins and fast sampling.',
      estimatedMinutes: 12,
      coMappings: ['CO5', 'CO6'],
      officialTopic: 'Hive Bucketing',
      steps: [
        {
          id: 'u4c8-math',
          type: 'math',
          title: '1. Bucket Hash Formula',
          math: {
            latex: '\\text{bucket\\_id} = \\text{hash}(\\text{bucket\\_column}) \\bmod N_{\\text{buckets}}',
            label: 'Deterministic Distribution',
            explanation: 'Rows sharing the same `emp_id` always land inside the exact same bucket file (`0` to `3` for 4 buckets).',
          },
        },
        {
          id: 'u4c8-code',
          type: 'code',
          title: '2. Complete Bucketing Example (`emp_id` into 4 Buckets)',
          code: {
            id: 'u4-hive-bucket',
            filename: 'hive_bucketing.hql',
            language: 'hiveql',
            versionNote: 'Older Hive 1.x required `SET hive.enforce.bucketing=true;`; Hive 2.x/3.x enforce bucketing automatically. Exact physical file counts can depend on execution engine (MR vs Tez).',
            code: `SET hive.enforce.bucketing=true;

CREATE TABLE employee_raw (
  emp_id INT, emp_name STRING, department STRING, salary DOUBLE, joining_date STRING
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',';

LOAD DATA LOCAL INPATH '/home/student/empinput.txt' INTO TABLE employee_raw;

CREATE TABLE emp_bucket (
  emp_id INT, emp_name STRING, department STRING, salary DOUBLE, joining_date STRING
)
CLUSTERED BY (emp_id) INTO 4 BUCKETS
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- ALWAYS use INSERT ... SELECT (NEVER LOAD DATA directly!)
INSERT OVERWRITE TABLE emp_bucket
SELECT emp_id, emp_name, department, salary, joining_date FROM employee_raw;

SELECT * FROM emp_bucket TABLESAMPLE(BUCKET 1 OUT OF 4 ON emp_id);`,
            expectedOutput: `.../emp_bucket/000000_0
.../emp_bucket/000001_0
.../emp_bucket/000002_0
.../emp_bucket/000003_0`,
          },
        },
        {
          id: 'u4c8-diff',
          type: 'table',
          title: '3. Partitioning vs. Bucketing Comparison',
          table: {
            headers: ['Feature', 'Partitioning', 'Bucketing'],
            rows: [
              ['Physical Layout', 'Separate HDFS **subdirectories**', 'Fixed number of **hash files**'],
              ['Distribution Rule', 'Exact column value match', '`hash(col) % N`'],
              ['Column Cardinality', '**Low** (`state`, `year`, `section`)', '**High** (`emp_id`, `user_id`, `roll_no`)'],
              ['SQL Clause', '`PARTITIONED BY (col TYPE)`', '`CLUSTERED BY (col) INTO N BUCKETS`'],
              ['Combine Both?', 'Yes — partitions can hold bucketed files', 'Yes'],
            ],
          },
        },
      ],
    },
  ],
};
