import type { PyqQuestion } from '../types/course';

export const REVIEWS_TEXT =
  'The library provides a very peaceful environment for students to study and read books. Many students visit the library daily to prepare for their examinations and research work. The collection of books is excellent and the digital resources are very helpful. Students appreciate the quiet atmosphere and supportive library staff.';

export const PYQ_SET_B: PyqQuestion[] = [
  {
    id: 'pyq-b-q1',
    paperSet: 'Set B',
    questionNumber: 'Q1',
    title: 'HDFS & MapReduce Word Count — Reviews.txt',
    unitId: 'unit-2',
    technology: 'HDFS',
    difficulty: 'Basic',
    kind: 'Practical',
    codeLanguages: ['hdfs'],
    originalQuestion:
      'Using the supplied paragraph in Reviews.txt (Uploaded Question Paper Set B — examination year and marks not visible), perform:',
    subparts: [
      'a) Create a directory named Library in HDFS.',
      'b) Copy Reviews.txt into Library.',
      'c) Verify that the uploaded file exists and is a file, not a directory.',
      'd) Execute Hadoop MapReduce Word Count and store results in Count_output.',
      'e) Display the generated output.',
    ],
    inputDataset: {
      label: 'Reviews.txt',
      content: REVIEWS_TEXT,
    },
    conceptsTested: ['HDFS mkdir/put', '-test -e and -test -f', 'Hadoop WordCount JAR', 'Output directory rule'],
    prerequisites: ['Hadoop HDFS & YARN running', 'Reviews.txt saved locally'],
    hints: [
      'Use `hdfs dfs -test -e` (exists) AND `-test -f` (regular file) checking exit code `$? == 0`.',
      'Standard Hadoop WordCount splits on whitespace only—punctuation stays attached and matching is case-sensitive!',
    ],
    solutionSteps: [
      'Create `/Library` in HDFS.',
      'Upload `Reviews.txt` into `/Library/`.',
      'Verify existence (`-test -e`) and regular file type (`-test -f`).',
      'Run `hadoop jar ... wordcount /Library/Reviews.txt /Count_output`.',
      'Print `/Count_output/part-r-00000`.',
    ],
    codeBlocks: [
      {
        id: 'pyq-b-q1-code',
        filename: 'set_b_q1_reviews_wc.sh',
        language: 'hdfs',
        code: `# a) Create directory named Library in HDFS
hdfs dfs -mkdir /Library

# b) Copy Reviews.txt into Library
hdfs dfs -put Reviews.txt /Library/

# c) Verify that it exists (-e) and is a regular file (-f), not a directory
hdfs dfs -test -e /Library/Reviews.txt && echo "Exists: YES"
hdfs dfs -test -f /Library/Reviews.txt && echo "Is regular file: YES"
hdfs dfs -test -d /Library/Reviews.txt || echo "Is directory: NO"

# d) Execute Hadoop MapReduce Word Count (Count_output MUST NOT exist beforehand!)
hadoop jar $HADOOP_HOME/share/hadoop/mapreduce/hadoop-mapreduce-examples-3.3.6.jar \\
  wordcount /Library/Reviews.txt /Count_output

# e) Display the generated output
hdfs dfs -cat /Count_output/part-r-00000`,
      },
    ],
    lineByLineExplanation: [
      '-test -e returns exit status 0 if path exists; -test -f returns 0 only if it is a regular file.',
      'Count_output is automatically created by FileOutputFormat; pre-creating it causes FileAlreadyExistsException.',
      'Default Hadoop WordCount uses StringTokenizer (whitespace split), yielding 50 total tokens and 38 unique case-sensitive tokens (or 35 unique if lowercased and stripped of punctuation).',
    ],
    expectedOutput: `Exists: YES
Is regular file: YES
Is directory: NO

# Default Hadoop WordCount (case-sensitive, whitespace split — 50 tokens, 38 unique):
Many\t1   Students\t1   The\t2   a\t1   and\t4   appreciate\t1
are\t1   atmosphere\t1   books\t1   books.\t1   collection\t1
daily\t1   digital\t1   environment\t1   examinations\t1   excellent\t1
for\t2   helpful.\t1   is\t1   library\t3   of\t1   peaceful\t1
prepare\t1   provides\t1   quiet\t1   read\t1   research\t1
resources\t1   staff.\t1   students\t2   study\t1   supportive\t1
the\t3   their\t1   to\t2   very\t2   visit\t1   work.\t1

# Note: Normalized lowercase & punctuation-stripped counts:
# the=5, and=4, library=3, students=3, books=2, for=2, to=2, very=2 (35 unique words).`,
    commonMistakes: [
      'Pre-creating `/Count_output` manually with `-mkdir` before running WordCount.',
      'Forgetting that default WordCount keeps `The` vs `the` and `books` vs `books.` separate.',
    ],
    vivaQuestions: [
      { q: 'Why does default WordCount count "books" and "books." separately?', a: 'StringTokenizer splits strictly on whitespace without removing punctuation or changing case.' },
    ],
    coMappings: ['CO1', 'CO2', 'CO4'],
  },
  {
    id: 'pyq-b-q2',
    paperSet: 'Set B',
    questionNumber: 'Q2',
    title: 'HDFS — University Directory Operations (11 Subtasks)',
    unitId: 'unit-2',
    technology: 'HDFS',
    difficulty: 'Intermediate',
    kind: 'Practical',
    codeLanguages: ['hdfs'],
    originalQuestion: 'Perform all eleven HDFS operations on the /University directory:',
    subparts: [
      'a) Create University directory.',
      'b) Copy Students.txt into University.',
      'c) Create an empty Courses.txt file.',
      'd) Insert data from local details.txt into Courses.txt.',
      'e) Display its data.',
      'f) Display the first 1 KB of Courses.txt.',
      'g) Merge all files from University into local mergedata.txt.',
      'h) Change Students.txt permission to rwxr-xrw-.',
      'i) Display total files, directories and size.',
      'j) Change group of University to admin.',
      'k) Check whether Students.txt is empty.',
    ],
    conceptsTested: ['HDFS CLI mastery', 'appendToFile', 'head', 'getmerge', 'chmod 756', 'count', 'chgrp', 'test -z'],
    prerequisites: ['HDFS active', 'Local Students.txt and details.txt ready'],
    hints: ['Calculate rwxr-xrw- triplet by triplet: rwx = 7, r-x = 5, rw- = 6 -> 756!'],
    solutionSteps: [
      'Create `/University`, upload `Students.txt`, create empty `Courses.txt`.',
      'Append `details.txt` into `/University/Courses.txt`.',
      'Inspect using `-cat` and `-head` (first 1 KB).',
      'Merge with `-getmerge`, set `-chmod 756`, run `-count`, `-chgrp admin`, and `-test -z`.',
    ],
    codeBlocks: [
      {
        id: 'pyq-b-q2-code',
        filename: 'set_b_q2_university.sh',
        language: 'hdfs',
        code: `# a) Create University directory
hdfs dfs -mkdir /University

# b) Copy Students.txt into University
hdfs dfs -copyFromLocal Students.txt /University/

# c) Create empty Courses.txt file
hdfs dfs -touchz /University/Courses.txt

# d) Insert data from local details.txt into Courses.txt
hdfs dfs -appendToFile details.txt /University/Courses.txt

# e) Display Courses.txt data
hdfs dfs -cat /University/Courses.txt

# f) Display first 1 KB of Courses.txt
hdfs dfs -head /University/Courses.txt

# g) Merge all files from University into local mergedata.txt
hdfs dfs -getmerge /University mergedata.txt

# h) Change Students.txt permission to rwxr-xrw-
# Owner: rwx = 4+2+1 = 7 | Group: r-x = 4+0+1 = 5 | Others: rw- = 4+2+0 = 6 => 756
hdfs dfs -chmod 756 /University/Students.txt

# i) Display total files, directories and size
hdfs dfs -count /University

# j) Change group of University to admin
hdfs dfs -chgrp admin /University

# k) Check whether Students.txt is empty (0 = empty, 1 = non-empty)
hdfs dfs -test -z /University/Students.txt
echo $?`,
      },
    ],
    lineByLineExplanation: [
      'Numeric permission breakdown: r=4, w=2, x=1. rwx (7), r-x (5), rw- (6) = 756.',
      '-head prints strictly the first 1 KB (Hadoop 3+ feature).',
      '-count prints DIR_COUNT  FILE_COUNT  CONTENT_SIZE  PATH.',
    ],
    expectedOutput: `1   2   240  /University
(echo $? prints 0 if Students.txt is empty, 1 if it contains data)`,
    commonMistakes: ['Writing chmod 754 instead of 756 (forgetting write bit w=2 for others in rw-).'],
    vivaQuestions: [
      { q: 'What is the numeric equivalent of rwxr-xrw-?', a: '756 (rwx=7, r-x=5, rw-=6).' },
      { q: 'What does hdfs dfs -test -z check?', a: 'Returns exit code 0 if the file is 0 bytes (empty), 1 otherwise.' },
    ],
    coMappings: ['CO1', 'CO4'],
  },
  {
    id: 'pyq-b-q3',
    paperSet: 'Set B',
    questionNumber: 'Q3',
    title: 'HBase Shell — Library Table (Version, Health, Alter, Versions=4, CRUD)',
    unitId: 'unit-5',
    technology: 'HBase',
    difficulty: 'Basic',
    kind: 'Practical',
    codeLanguages: ['hbase'],
    originalQuestion: 'Execute the following ten commands in Apache HBase shell:',
    subparts: [
      'a) Check the installed HBase version.',
      'b) Display region servers, active regions and cluster health.',
      'c) Create a table named Library with column family Books.',
      'd) Add a new column family student.',
      "e) Change the Books column family's maximum versions to 4.",
      'f) Insert book_title under Books for row 1.',
      'g) Insert student_id under student for row 1.',
      'h) Insert student_name under student for row 1.',
      'i) Retrieve row 1.',
      'j) Display all table contents.',
    ],
    conceptsTested: ['HBase admin commands', 'status detailed', 'alter VERSIONS', 'put/get/scan'],
    prerequisites: ['HBase shell open'],
    hints: ['`status \'detailed\'` prints region servers, active regions, and cluster health details.'],
    solutionSteps: ['Follow commands (a) through (j) sequentially inside `hbase shell`.'],
    codeBlocks: [
      {
        id: 'pyq-b-q3-hbase',
        filename: 'set_b_q3_library.hbase',
        language: 'hbase',
        code: `# a) Check HBase version
version

# b) Region servers, active regions & cluster health
status 'detailed'

# c) Create table Library with column family Books
create 'Library', 'Books'

# d) Add new column family student
alter 'Library', NAME => 'student'

# e) Change Books maximum versions to 4
alter 'Library', {NAME => 'Books', VERSIONS => 4}

# f-h) Insert values for row 1
put 'Library', '1', 'Books:book_title', 'Hadoop: The Definitive Guide'
put 'Library', '1', 'student:student_id', 'S101'
put 'Library', '1', 'student:student_name', 'Alice'

# i) Retrieve row 1
get 'Library', '1'

# j) Display all table contents
scan 'Library'`,
      },
    ],
    lineByLineExplanation: [
      'HBase shell names are case-sensitive: `Books` and `student` must match exactly across alter/put commands.',
      'Setting VERSIONS => 4 retains up to the 4 newest timestamped values per cell inside Books.',
    ],
    expectedOutput: `ROW   COLUMN+CELL
 1    column=Books:book_title, value=Hadoop: The Definitive Guide
 1    column=student:student_id, value=S101
 1    column=student:student_name, value=Alice
1 row(s)`,
    commonMistakes: ['Writing lowercase `books:` when the column family was created as `Books`.'],
    vivaQuestions: [
      { q: 'What is the difference between status and status \'detailed\'?', a: 'status prints summary counts; status \'detailed\' lists individual RegionServers, regions, and memory/load metrics.' },
    ],
    coMappings: ['CO3', 'CO6'],
  },
  {
    id: 'pyq-b-q4',
    paperSet: 'Set B',
    questionNumber: 'Q4',
    title: 'Hive — employee_data Table & Five Operator Queries',
    unitId: 'unit-4',
    technology: 'Hive',
    difficulty: 'Basic',
    kind: 'Query & Design',
    codeLanguages: ['hiveql'],
    originalQuestion:
      'Create a Hive table named employee_data, insert the 5 supplied records, and answer all 5 retrieval queries:',
    subparts: [
      'a) Retrieve employees whose salary is not equal to 55000.',
      'b) Find employees who work in the IT department and have salary greater than 75000.',
      'c) List employees who are either in the HR department or have a salary greater than 60000.',
      'd) Retrieve employees who are not from the Sales department.',
      'e) Retrieve all employees in Sales whose manager_id is 203.',
    ],
    inputDataset: {
      label: 'Supplied employee_data (5 rows)',
      content: `101 | Alice   | HR    | 55000 | 2022-01-15 | 201  | 5000
102 | Bob     | IT    | 70000 | 2021-11-20 | 202  | NULL
103 | Charlie | IT    | 80000 | 2020-07-30 | 202  | 10000
104 | David   | Sales | 45000 | 2023-02-12 | 203  | 2000
105 | Eve     | HR    | 60000 | 2021-09-05 | NULL | NULL`,
    },
    conceptsTested: ['HiveQL CREATE TABLE & INSERT', 'Comparison operators (<>, !=, >)', 'Logical operators (AND, OR, NOT)'],
    prerequisites: ['Apache Hive active'],
    hints: ['Check every single row mentally against each boolean expression to verify exact expected outputs!'],
    solutionSteps: ['Create `employee_data`.', 'Insert all 5 supplied rows (NULLs handled natively).', 'Execute queries (a) through (e).'],
    codeBlocks: [
      {
        id: 'pyq-b-q4-hql',
        filename: 'set_b_q4_employee_queries.hql',
        language: 'hiveql',
        code: `CREATE TABLE employee_data (
  emp_id INT,
  emp_name STRING,
  department STRING,
  salary INT,
  joining_date DATE,
  manager_id INT,
  bonus INT
)
STORED AS TEXTFILE;

INSERT INTO TABLE employee_data VALUES
  (101, 'Alice',   'HR',    55000, DATE '2022-01-15', 201,  5000),
  (102, 'Bob',     'IT',    70000, DATE '2021-11-20', 202,  NULL),
  (103, 'Charlie', 'IT',    80000, DATE '2020-07-30', 202,  10000),
  (104, 'David',   'Sales', 45000, DATE '2023-02-12', 203,  2000),
  (105, 'Eve',     'HR',    60000, DATE '2021-09-05', NULL, NULL);

-- a) Salary not equal to 55000
SELECT * FROM employee_data WHERE salary <> 55000;

-- b) IT department AND salary > 75000
SELECT * FROM employee_data WHERE department = 'IT' AND salary > 75000;

-- c) HR department OR salary > 60000
SELECT * FROM employee_data WHERE department = 'HR' OR salary > 60000;

-- d) NOT from Sales department
SELECT * FROM employee_data WHERE NOT (department = 'Sales');
-- Alternative: WHERE department != 'Sales'

-- e) Sales department AND manager_id = 203
SELECT * FROM employee_data WHERE department = 'Sales' AND manager_id = 203;`,
      },
    ],
    lineByLineExplanation: [
      'Query (a): Excludes Alice (55000) -> returns Bob, Charlie, David, Eve (4 rows).',
      'Query (b): Bob (70000) fails > 75000; Charlie (80000) passes -> 1 row (Charlie).',
      'Query (c): HR matches Alice & Eve; salary > 60000 matches Bob & Charlie -> 4 rows (everyone except David).',
      'Query (d): Excludes David -> 4 rows (Alice, Bob, Charlie, Eve).',
      'Query (e): Matches only David (104).',
    ],
    expectedOutput: `a) Bob, Charlie, David, Eve (4 rows)
b) Charlie (1 row)
c) Alice, Bob, Charlie, Eve (4 rows)
d) Alice, Bob, Charlie, Eve (4 rows)
e) David (1 row)`,
    expectedOutputTable: {
      caption: 'Summary Verification of All Five Queries',
      headers: ['Query', 'Condition', 'Matching Employees', 'Row Count'],
      rows: [
        ['(a)', 'salary <> 55000', '102 Bob, 103 Charlie, 104 David, 105 Eve', '4'],
        ['(b)', "department='IT' AND salary>75000", '103 Charlie', '1'],
        ['(c)', "department='HR' OR salary>60000", '101 Alice, 102 Bob, 103 Charlie, 105 Eve', '4'],
        ['(d)', "department != 'Sales'", '101 Alice, 102 Bob, 103 Charlie, 105 Eve', '4'],
        ['(e)', "department='Sales' AND manager_id=203", '104 David', '1'],
      ],
    },
    commonMistakes: ['Writing `salary != 55000` is fine, but note Hive treats string comparisons case-sensitively (`\'it\'` != `\'IT\'`).'],
    vivaQuestions: [
      { q: 'Are <> and != both valid in HiveQL?', a: 'Yes, both denote "not equal to".' },
    ],
    coMappings: ['CO5'],
  },
  {
    id: 'pyq-b-q5',
    paperSet: 'Set B',
    questionNumber: 'Q5',
    title: 'HDFS — Assignments Directory Operations (10 Subtasks)',
    unitId: 'unit-2',
    technology: 'HDFS',
    difficulty: 'Basic',
    kind: 'Practical',
    codeLanguages: ['hdfs'],
    originalQuestion: 'Perform the following ten HDFS commands on /Assignments and /Exam:',
    subparts: [
      'a) Create directory Assignments.',
      'b) Copy Task.txt into it.',
      'c) Create an empty CA.txt in the directory.',
      'd) Insert content into CA.txt.',
      'e) Display Task.txt and CA.txt.',
      'f) Merge the files into local merged_Assignments.txt.',
      'g) Change Task.txt owner to Faculty.',
      'h) Copy CA.txt into a new directory Exam.',
      'i) Verify that Exam is a directory.',
      'j) Display the total size of Exam.',
    ],
    conceptsTested: ['HDFS mkdir, put, touchz, appendToFile, cat, getmerge, chown, cp, test -d, du -s -h'],
    prerequisites: ['HDFS active', 'Local Task.txt and ca_content.txt prepared'],
    hints: ['`-chown Faculty` may require HDFS superuser privilege on secure clusters.'],
    solutionSteps: ['Execute subtasks (a)–(j) in order inside the terminal.'],
    codeBlocks: [
      {
        id: 'pyq-b-q5-code',
        filename: 'set_b_q5_assignments.sh',
        language: 'hdfs',
        code: `# a) Create Assignments directory
hdfs dfs -mkdir /Assignments

# b) Copy Task.txt into Assignments
hdfs dfs -put Task.txt /Assignments/

# c) Create empty CA.txt
hdfs dfs -touchz /Assignments/CA.txt

# d) Insert content into CA.txt from local file ca_content.txt
hdfs dfs -appendToFile ca_content.txt /Assignments/CA.txt

# e) Display Task.txt and CA.txt
hdfs dfs -cat /Assignments/Task.txt /Assignments/CA.txt

# f) Merge files into local merged_Assignments.txt
hdfs dfs -getmerge /Assignments merged_Assignments.txt

# g) Change Task.txt owner to Faculty
hdfs dfs -chown Faculty /Assignments/Task.txt

# h) Create Exam directory and copy CA.txt into it
hdfs dfs -mkdir /Exam
hdfs dfs -cp /Assignments/CA.txt /Exam/

# i) Verify Exam is a directory (0 = yes)
hdfs dfs -test -d /Exam && echo "Exam is a directory"

# j) Display total size of Exam (summary, human-readable)
hdfs dfs -du -s -h /Exam`,
      },
    ],
    lineByLineExplanation: [
      '-cat accepts multiple HDFS paths to display sequentially.',
      '-du -s -h shows the total summary size (first column logical size, second column replicated size on disk).',
    ],
    expectedOutput: `Exam is a directory
120  360  /Exam`,
    commonMistakes: ['Attempting `cp /Assignments/CA.txt /Exam/` without creating `/Exam` first.'],
    vivaQuestions: [
      { q: 'Why does hdfs dfs -du show two numbers?', a: 'Logical file size and total disk space occupied including replication factor (e.g., 3x).' },
    ],
    coMappings: ['CO1', 'CO4'],
  },
  {
    id: 'pyq-b-q6',
    paperSet: 'Set B',
    questionNumber: 'Q6',
    title: 'Cassandra — Student Exam Performance Tracker (RF=2, Avg Score)',
    unitId: 'unit-6',
    technology: 'Cassandra',
    difficulty: 'Intermediate',
    kind: 'Query & Design',
    codeLanguages: ['cql'],
    originalQuestion:
      'A university wants to track student performance over semesters with columns student_id, course_id, semester, exam_date, and score:',
    subparts: [
      'a) Create keyspace student_performance with replication factor 2.',
      'b) Design the Cassandra table schema.',
      'c) Insert five sample records through CQL.',
      'd) Retrieve the average score of a particular course across all semesters.',
    ],
    conceptsTested: ['Query-driven partition key design', 'CQL AVG()', 'Single-partition aggregation'],
    prerequisites: ['Apache Cassandra 4.1.x running', 'cqlsh open'],
    hints: [
      'Since the query asks for average score **of a particular course**, make `course_id` the **partition key**!',
      'Using `PRIMARY KEY ((course_id), semester, student_id, exam_date)` lets `AVG(score)` stay inside a single partition instead of scanning the whole cluster!',
    ],
    solutionSteps: [
      'Create keyspace `student_performance` with `SimpleStrategy` and `replication_factor: 2`.',
      'Create table `scores_by_course` partitioned by `course_id`.',
      'Insert 5 sample student exam records.',
      'Execute `SELECT AVG(score) FROM scores_by_course WHERE course_id = \'INT312\';`.',
    ],
    codeBlocks: [
      {
        id: 'pyq-b-q6-cql',
        filename: 'set_b_q6_student_perf.cql',
        language: 'cql',
        code: `-- a) Create keyspace with RF = 2
CREATE KEYSPACE IF NOT EXISTS student_performance
WITH replication = {
  'class': 'SimpleStrategy',
  'replication_factor': 2
};

USE student_performance;

-- b) Query-driven schema: partition by course_id for fast course-wise queries
CREATE TABLE IF NOT EXISTS scores_by_course (
  course_id text,
  semester int,
  student_id text,
  exam_date date,
  score double,
  PRIMARY KEY ((course_id), semester, student_id, exam_date)
);

-- c) Insert five sample records
INSERT INTO scores_by_course (course_id, semester, student_id, exam_date, score)
VALUES ('INT312', 5, 'S101', '2026-05-10', 84.0);
INSERT INTO scores_by_course (course_id, semester, student_id, exam_date, score)
VALUES ('INT312', 5, 'S102', '2026-05-10', 92.0);
INSERT INTO scores_by_course (course_id, semester, student_id, exam_date, score)
VALUES ('INT312', 6, 'S103', '2026-12-12', 78.0);
INSERT INTO scores_by_course (course_id, semester, student_id, exam_date, score)
VALUES ('INT312', 6, 'S104', '2026-12-12', 86.0);
INSERT INTO scores_by_course (course_id, semester, student_id, exam_date, score)
VALUES ('INT234', 5, 'S101', '2026-05-14', 88.0);

-- d) Average score of INT312 across all semesters (single-partition read!)
SELECT AVG(score) AS avg_score
FROM scores_by_course
WHERE course_id = 'INT312';`,
      },
    ],
    lineByLineExplanation: [
      'Partitioning by `course_id` groups every exam score for INT312 onto the same replica nodes.',
      'For INT312: (84 + 92 + 78 + 86) / 4 = 340 / 4 = 85.0.',
      'Important production caveat: While `AVG(score)` works in Cassandra 3.x/4.x within a single partition, large multi-partition aggregates are expensive—in production, fetch partition rows and compute averages in the application layer (or Spark/pre-aggregated counter tables).',
    ],
    expectedOutput: ` avg_score
-----------
        85
(1 rows)`,
    commonMistakes: ['Putting `student_id` as the partition key—then querying by `course_id` fails unless you add slow `ALLOW FILTERING`.'],
    alternativeApproach: 'In an application layer (e.g., Python/Java), run `SELECT score FROM scores_by_course WHERE course_id = \'INT312\'` and average the returned scores locally.',
    vivaQuestions: [
      { q: 'Why did we make course_id the partition key here?', a: 'Because our core query filters by course_id; single-partition queries avoid full-cluster scans.' },
    ],
    coMappings: ['CO3', 'CO6'],
  },
  {
    id: 'pyq-b-q7',
    paperSet: 'Set B',
    questionNumber: 'Q7',
    title: 'HBase Shell — student Table (Version, Health, Alter, Row 4)',
    unitId: 'unit-5',
    technology: 'HBase',
    difficulty: 'Basic',
    kind: 'Practical',
    codeLanguages: ['hbase'],
    originalQuestion: 'Perform the following ten operations on table student in Apache HBase:',
    subparts: [
      'a) Check HBase version.',
      'b) Display cluster health information.',
      'c) Create table student with column family address.',
      'd) Change address column-family versions to 4.',
      'e) Add column family name.',
      'f) Add first_name under name for row 4.',
      'g) Add middle_name under name for row 4.',
      'h) Add last_name under name for row 4.',
      'i) Retrieve row 4.',
      'j) Display the complete table.',
    ],
    conceptsTested: ['HBase shell DDL/DML', 'alter VERSIONS => 4', 'adding CF', 'get & scan'],
    prerequisites: ['HBase shell active'],
    hints: ['Watch casing: table name here is lowercase `student`.'],
    solutionSteps: ['Run commands (a)–(j) sequentially in `hbase shell`.'],
    codeBlocks: [
      {
        id: 'pyq-b-q7-hbase',
        filename: 'set_b_q7_student.hbase',
        language: 'hbase',
        code: `# a) Check HBase version
version

# b) Cluster health information
status

# c) Create table student with column family address
create 'student', 'address'

# d) Change address column family versions to 4
alter 'student', {NAME => 'address', VERSIONS => 4}

# e) Add column family name
alter 'student', NAME => 'name'

# f-h) Add name qualifiers for row 4
put 'student', '4', 'name:first_name', 'Rahul'
put 'student', '4', 'name:middle_name', 'Kumar'
put 'student', '4', 'name:last_name', 'Sharma'

# i) Retrieve row 4
get 'student', '4'

# j) Display the complete table
scan 'student'`,
      },
    ],
    lineByLineExplanation: [
      'HBase stores cells with automatic timestamps; VERSIONS => 4 keeps up to 4 historical updates inside `address`.',
      'Row key `\'4\'` is stored as a UTF-8 byte string.',
    ],
    expectedOutput: `ROW   COLUMN+CELL
 4    column=name:first_name, value=Rahul
 4    column=name:last_name, value=Sharma
 4    column=name:middle_name, value=Kumar
1 row(s)`,
    commonMistakes: ['Putting `first_name` without specifying its column family (`name:first_name`).'],
    vivaQuestions: [
      { q: 'Notice the output order: first_name, last_name, middle_name. Why?', a: 'HBase stores and prints column qualifiers sorted lexicographically.' },
    ],
    coMappings: ['CO6'],
  },
  {
    id: 'pyq-b-q8',
    paperSet: 'Set B',
    questionNumber: 'Q8',
    title: 'Cassandra — Scalable Library Borrowing System (Descending Date)',
    unitId: 'unit-6',
    technology: 'Cassandra',
    difficulty: 'Intermediate',
    kind: 'Query & Design',
    codeLanguages: ['cql'],
    originalQuestion:
      'A university tracks borrowing transactions (student_id, book_id, borrow_date, return_date, department) and frequently retrieves borrowing history sorted from newest to oldest:',
    subparts: [
      'a) Create university_library keyspace with replication factor 2.',
      'b) Design a table for efficient descending-date retrieval.',
      'c) Insert five sample records.',
      'd) Retrieve the last three books borrowed by a particular student.',
    ],
    conceptsTested: ['Partition Key', 'Clustering Column', 'CLUSTERING ORDER BY (DESC)', 'LIMIT 3'],
    prerequisites: ['Apache Cassandra 4.1.x running'],
    hints: ['Make `student_id` the partition key, `borrow_date DESC` the first clustering column, and `book_id` a tie-breaker so two books borrowed on the same day do not overwrite each other!'],
    solutionSteps: [
      'Create keyspace `university_library` (RF = 2).',
      'Create table `borrowing_by_student` with `PRIMARY KEY ((student_id), borrow_date, book_id)` and `WITH CLUSTERING ORDER BY (borrow_date DESC, book_id ASC)`.',
      'Insert 5 records (at least 4 for S101).',
      'Query `WHERE student_id = \'S101\' LIMIT 3`.',
    ],
    codeBlocks: [
      {
        id: 'pyq-b-q8-cql',
        filename: 'set_b_q8_library_borrowing.cql',
        language: 'cql',
        code: `-- a) Create keyspace with replication factor 2
CREATE KEYSPACE IF NOT EXISTS university_library
WITH replication = {
  'class': 'SimpleStrategy',
  'replication_factor': 2
};

USE university_library;

-- b) Table optimized for descending-date retrieval per student
CREATE TABLE IF NOT EXISTS borrowing_by_student (
  student_id text,
  borrow_date date,
  book_id text,
  return_date date,
  department text,
  PRIMARY KEY ((student_id), borrow_date, book_id)
) WITH CLUSTERING ORDER BY (borrow_date DESC, book_id ASC);

-- c) Insert five sample records
INSERT INTO borrowing_by_student (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-09-01', 'B101', '2026-09-14', 'CSE');
INSERT INTO borrowing_by_student (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-10-10', 'B104', '2026-10-22', 'CSE');
INSERT INTO borrowing_by_student (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-11-05', 'B210', '2026-11-20', 'CSE');
INSERT INTO borrowing_by_student (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-12-18', 'B305', NULL, 'CSE');
INSERT INTO borrowing_by_student (student_id, borrow_date, book_id, return_date, department)
VALUES ('S102', '2026-12-10', 'B109', '2026-12-24', 'ECE');

-- d) Last three books borrowed by student S101 (pre-sorted DESC on disk!)
SELECT student_id, book_id, borrow_date, return_date, department
FROM borrowing_by_student
WHERE student_id = 'S101'
LIMIT 3;`,
      },
    ],
    lineByLineExplanation: [
      '`student_id` (Partition Key) keeps all of a student’s borrowing rows together on the same replicas.',
      '`borrow_date DESC` sorts rows newest-first on disk—`LIMIT 3` reads only the top 3 cells.',
      '`book_id` guarantees uniqueness if a student borrows two books on the exact same date.',
    ],
    expectedOutput: ` student_id | book_id | borrow_date | return_date | department
------------+---------+-------------+-------------+------------
       S101 |    B305 |  2026-12-18 |        null |        CSE
       S101 |    B210 |  2026-11-05 |  2026-11-20 |        CSE
       S101 |    B104 |  2026-10-10 |  2026-10-22 |        CSE
(3 rows)`,
    commonMistakes: ['Omitting `book_id` from the primary key—causes silent overwrite when two books are borrowed on the same day.'],
    vivaQuestions: [
      { q: 'Why include book_id in the clustering key?', a: 'To keep multiple books borrowed on the same date as distinct rows inside the same partition.' },
    ],
    coMappings: ['CO6'],
  },
  {
    id: 'pyq-b-q9',
    paperSet: 'Set B',
    questionNumber: 'Q9',
    title: 'Hive — student_marks Dynamic Partitioning (partition.txt)',
    unitId: 'unit-4',
    technology: 'Hive',
    difficulty: 'Intermediate',
    kind: 'Practical',
    codeLanguages: ['hiveql'],
    originalQuestion:
      'Create student_marks (roll_no, name, subject, marks, section), load at least ten rows from partition.txt, create part_student_marks partitioned by section, and insert using dynamic partitioning:',
    subparts: [
      'a) Create the student_marks table.',
      'b) Load at least ten rows from local partition.txt.',
      'c) Create part_student_marks partitioned by section.',
      'd) Use dynamic partitioning to insert data into part_student_marks.',
    ],
    inputDataset: {
      label: 'partition.txt (10 rows)',
      content: `1,Aarav,BigData,88,A
2,Bhavna,BigData,92,B
3,Chirag,DBMS,76,A
4,Divya,DBMS,85,C
5,Esha,BigData,90,B
6,Farhan,Java,79,A
7,Gauri,Java,94,C
8,Harsh,DBMS,68,B
9,Isha,BigData,81,A
10,Jay,Java,87,C`,
    },
    conceptsTested: ['Dynamic Partitioning', 'non-strict mode', 'SHOW PARTITIONS'],
    prerequisites: ['Apache Hive active'],
    hints: ['Include `SET hive.exec.dynamic.partition=true;` and `SET hive.exec.dynamic.partition.mode=nonstrict;`.'],
    solutionSteps: ['Create staging table, load `partition.txt`, create partitioned table, set dynamic partition flags, execute INSERT, verify partitions.'],
    codeBlocks: [
      {
        id: 'pyq-b-q9-hql',
        filename: 'set_b_q9_dynamic_partition.hql',
        language: 'hiveql',
        code: `-- a) Create staging table
CREATE TABLE student_marks (
  roll_no INT,
  name STRING,
  subject STRING,
  marks INT,
  section STRING
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- b) Load >= 10 rows from local partition.txt
LOAD DATA LOCAL INPATH '/home/student/partition.txt' INTO TABLE student_marks;

-- c) Create partitioned table (section NOT duplicated in main column list)
CREATE TABLE part_student_marks (
  roll_no INT,
  name STRING,
  subject STRING,
  marks INT
)
PARTITIONED BY (section STRING)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- d) Enable dynamic partitioning and insert
SET hive.exec.dynamic.partition=true;
SET hive.exec.dynamic.partition.mode=nonstrict;

INSERT OVERWRITE TABLE part_student_marks PARTITION (section)
SELECT roll_no, name, subject, marks, section FROM student_marks;

-- Verification
SHOW PARTITIONS part_student_marks;
SELECT section, COUNT(*) AS students FROM part_student_marks GROUP BY section;`,
      },
    ],
    lineByLineExplanation: [
      'Hive creates section=A, section=B, and section=C folders automatically.',
      'Dynamic partition column `section` MUST be the last column in SELECT.',
    ],
    expectedOutput: `section=A
section=B
section=C

A   4
B   3
C   3`,
    commonMistakes: ['Forgetting `hive.exec.dynamic.partition.mode=nonstrict`.'],
    vivaQuestions: [
      { q: 'Why does strict mode block pure dynamic partitioning?', a: 'To guard against accidentally generating thousands of unintended empty/tiny partitions from a typo.' },
    ],
    coMappings: ['CO5'],
  },
  {
    id: 'pyq-b-q10',
    paperSet: 'Set B',
    questionNumber: 'Q10',
    title: 'Hive — employee_data Bucketing into 4 Buckets (empinput.txt)',
    unitId: 'unit-4',
    technology: 'Hive',
    difficulty: 'Intermediate',
    kind: 'Practical',
    codeLanguages: ['hiveql'],
    originalQuestion:
      'Create employee_data (emp_id, emp_name, department, salary, joining_date), load at least ten records from empinput.txt, create emp_bucket bucketed by emp_id into 4 buckets, and insert data:',
    subparts: [
      'a) Create employee_data table.',
      'b) Load at least ten records from empinput.txt.',
      'c) Create emp_bucket, bucketed by emp_id into four buckets.',
      'd) Insert data from employee_data into emp_bucket.',
    ],
    inputDataset: {
      label: 'empinput.txt (10 rows)',
      content: `101,Alice,HR,55000,2022-01-15
102,Bob,IT,70000,2021-11-20
103,Charlie,IT,80000,2020-07-30
104,David,Sales,45000,2023-02-12
105,Eve,HR,60000,2021-09-05
106,Frank,Finance,65000,2022-05-10
107,Grace,IT,72000,2023-01-19
108,Heidi,Sales,48000,2020-11-02
109,Ivan,Finance,69000,2021-04-28
110,Judy,HR,58000,2022-08-14`,
    },
    conceptsTested: ['Hive Bucketing', 'CLUSTERED BY (emp_id) INTO 4 BUCKETS', 'HDFS verification'],
    prerequisites: ['Apache Hive active'],
    hints: ['Load staging table first, then run `INSERT OVERWRITE TABLE emp_bucket SELECT ...`.'],
    solutionSteps: ['Create `employee_data`.', 'Load `empinput.txt`.', 'Create `emp_bucket` with 4 buckets.', 'Insert rows and verify files with `hdfs dfs -ls`.'],
    codeBlocks: [
      {
        id: 'pyq-b-q10-hql',
        filename: 'set_b_q10_emp_bucketing.hql',
        language: 'hiveql',
        code: `SET hive.enforce.bucketing=true;

-- a) Create staging table
CREATE TABLE employee_data (
  emp_id INT,
  emp_name STRING,
  department STRING,
  salary DOUBLE,
  joining_date STRING
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- b) Load >= 10 records from empinput.txt
LOAD DATA LOCAL INPATH '/home/student/empinput.txt' INTO TABLE employee_data;

-- c) Create bucketed table (4 buckets by emp_id)
CREATE TABLE emp_bucket (
  emp_id INT,
  emp_name STRING,
  department STRING,
  salary DOUBLE,
  joining_date STRING
)
CLUSTERED BY (emp_id) INTO 4 BUCKETS
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- d) Insert data via INSERT ... SELECT
INSERT OVERWRITE TABLE emp_bucket
SELECT emp_id, emp_name, department, salary, joining_date FROM employee_data;

-- Verify bucket files in HDFS
-- hdfs dfs -ls /user/hive/warehouse/emp_bucket/`,
      },
    ],
    lineByLineExplanation: [
      'Every record is hashed by `emp_id` modulo 4 into one of 4 bucket files (000000_0 through 000003_0).',
      'Physical file layout can vary slightly with execution engine and Hive version (Tez vs MR).',
    ],
    expectedOutput: `Found 4 items
.../emp_bucket/000000_0
.../emp_bucket/000001_0
.../emp_bucket/000002_0
.../emp_bucket/000003_0`,
    commonMistakes: ['Using LOAD DATA directly into `emp_bucket`, which bypasses bucket hashing.'],
    vivaQuestions: [
      { q: 'Why does Hive use hash(emp_id) mod 4?', a: 'To distribute high-cardinality IDs uniformly and deterministically across 4 files.' },
    ],
    coMappings: ['CO5'],
  },
];
