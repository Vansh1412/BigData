import type { PracticalData } from '../types/course';

export const PRACTICALS: PracticalData[] = [
  {
    id: 'prac-1',
    number: 1,
    title: 'Execution of HDFS Commands',
    unitId: 'unit-2',
    coMappings: ['CO1', 'CO3', 'CO4'],
    aim: 'To start Apache Hadoop services and execute fundamental HDFS file management, permission, inspection, merging, and replication commands.',
    theory: [
      'HDFS (Hadoop Distributed File System) stores massive files across distributed DataNodes as replicated blocks (default 128 MB in Hadoop 2/3).',
      'Users interact with HDFS through the unified CLI prefix `hdfs dfs <option>`, which behaves similarly to Linux shell utilities while communicating with the NameNode via RPC.',
    ],
    requiredSoftware: ['Ubuntu / Linux or WSL2', 'OpenJDK 8 or 11', 'Apache Hadoop 3.3.6 (Pseudo-distributed mode)'],
    prerequisites: ['Passwordless SSH configured', 'NameNode formatted once', 'HDFS services started (start-dfs.sh)'],
    inputDataset: {
      filename: 'Students.txt & details.txt',
      description: 'Two small local text files created inside the working directory for upload and append tests.',
      content: `# Students.txt
101,Alice,CSE
102,Bob,ECE

# details.txt
INT312 Big Data Fundamentals
INT234 Predictive Analytics`,
    },
    procedure: [
      'Start HDFS and YARN services and verify all daemons using jps.',
      'Create directories /University and /Library inside HDFS.',
      'Upload local files using -put and -copyFromLocal.',
      'Create an empty file with -touchz and append content with -appendToFile.',
      'Inspect file content with -cat, -head, and -tail.',
      'Modify permissions (-chmod), ownership (-chown), and group (-chgrp).',
      'Run -du -h, -count, -getmerge, -setrep, -cp, -mv, -rm, and -rmdir.',
    ],
    commands: [
      {
        id: 'p1-cmds',
        filename: 'practical1_hdfs.sh',
        language: 'hdfs',
        code: `# 1. Start Hadoop & verify
start-dfs.sh && start-yarn.sh
jps

# 2. Create directories & upload
hdfs dfs -mkdir -p /University /Library
hdfs dfs -put Students.txt /University/
hdfs dfs -touchz /University/Courses.txt
hdfs dfs -appendToFile details.txt /University/Courses.txt

# 3. Inspect contents
hdfs dfs -ls /University
hdfs dfs -cat /University/Courses.txt
hdfs dfs -head /University/Courses.txt
hdfs dfs -tail /University/Courses.txt

# 4. Permissions, counts & properties
hdfs dfs -chmod 755 /University/Students.txt
hdfs dfs -chgrp admin /University
hdfs dfs -du -h /University
hdfs dfs -count /University
hdfs dfs -test -e /University/Students.txt && echo "File exists"

# 5. Merge, replicate, copy, move & clean up
hdfs dfs -getmerge /University mergedata.txt
hdfs dfs -setrep 2 /University/Students.txt
hdfs dfs -mkdir /TempDir
hdfs dfs -cp /University/Students.txt /TempDir/
hdfs dfs -mv /TempDir/Students.txt /TempDir/Students_copy.txt
hdfs dfs -rm /TempDir/Students_copy.txt
hdfs dfs -rmdir /TempDir`,
      },
    ],
    expectedOutput: `Found 2 items
-rw-r--r--   1 student supergroup         54 2026-12-29 10:00 /University/Courses.txt
-rwxr-xr-x   1 student supergroup         28 2026-12-29 10:00 /University/Students.txt
INT312 Big Data Fundamentals
INT234 Predictive Analytics
1   2   82  /University
File exists
Replication 2 set: /University/Students.txt`,
    outputInterpretation: [
      '-count prints DIR_COUNT (1), FILE_COUNT (2), CONTENT_SIZE (82 bytes), and PATH.',
      '-chmod 755 sets owner=rwx, group=r-x, others=r-x.',
      '-getmerge combines all files in /University into one local file named mergedata.txt.',
    ],
    commonErrors: [
      { error: 'Connection refused on localhost:9000', fix: 'Run start-dfs.sh and check jps to confirm NameNode is running.' },
      { error: 'rmdir: Directory is not empty', fix: 'Delete files inside first with -rm, or use -rm -r for non-empty directories.' },
      { error: 'put: File exists', fix: 'Pass -f flag to overwrite (-put -f) or pick a new destination name.' },
    ],
    vivaQuestions: [
      { q: 'Why does hdfs dfs -test print nothing?', a: 'It communicates its boolean result via shell exit code ($?): 0 means true, 1 means false.' },
      { q: 'What is the difference between -cp and -mv?', a: '-cp creates a duplicate leaving source intact; -mv relocates/renames removing the source.' },
      { q: 'Can -setrep 3 succeed with 1 DataNode?', a: 'The metadata target updates to 3, but blocks remain under-replicated (1 copy) until more DataNodes join.' },
    ],
    result: 'All core HDFS file management, permission, inspection, merge, and replication commands executed and verified successfully on the reference Hadoop 3.3.6 workflow.',
  },
  {
    id: 'prac-2',
    number: 2,
    title: 'Word Count Using Apache Hadoop (CLI)',
    unitId: 'unit-2',
    coMappings: ['CO2', 'CO3', 'CO4'],
    aim: 'To execute the built-in Hadoop MapReduce WordCount job from the command line on a text dataset stored in HDFS.',
    theory: [
      'Word Count is the "Hello World" of distributed computing. Mappers tokenize each line into `(word, 1)` pairs, Shuffle & Sort groups identical words, and Reducers sum the list of ones.',
    ],
    requiredSoftware: ['Apache Hadoop 3.3.6', 'Bundled hadoop-mapreduce-examples-3.3.6.jar'],
    prerequisites: ['HDFS and YARN daemons active (start-dfs.sh && start-yarn.sh)'],
    inputDataset: {
      filename: 'wc_input.txt',
      description: 'Simple multi-line paragraph saved locally.',
      content: `big data is transforming education
hadoop processes big data reliably`,
    },
    procedure: [
      'Create local file wc_input.txt with the sample lines.',
      'Create HDFS directory /wc_in and upload wc_input.txt.',
      'Run the bundled wordcount program pointing to a non-existent output path /wc_out.',
      'Inspect /wc_out/_SUCCESS and display /wc_out/part-r-00000.',
    ],
    commands: [
      {
        id: 'p2-cmds',
        filename: 'practical2_wordcount.sh',
        language: 'hdfs',
        code: `hdfs dfs -mkdir -p /wc_in
hdfs dfs -put wc_input.txt /wc_in/
hadoop jar $HADOOP_HOME/share/hadoop/mapreduce/hadoop-mapreduce-examples-3.3.6.jar \\
  wordcount /wc_in /wc_out
hdfs dfs -ls /wc_out
hdfs dfs -cat /wc_out/part-r-00000`,
      },
    ],
    expectedOutput: `big\t2
data\t2
education\t1
hadoop\t1
is\t1
processes\t1
reliably\t1
transforming\t1`,
    outputInterpretation: [
      'Keys are sorted lexicographically by default by MapReduce Shuffle & Sort.',
      'Both "big" and "data" appear twice, confirming proper aggregation across lines.',
    ],
    commonErrors: [
      { error: 'Output directory hdfs://localhost:9000/wc_out already exists', fix: 'Delete /wc_out with hdfs dfs -rm -r /wc_out or choose a new output directory name.' },
      { error: 'Not a valid JAR', fix: 'Check the exact Hadoop version filename in $HADOOP_HOME/share/hadoop/mapreduce/.' },
    ],
    vivaQuestions: [
      { q: 'What is the purpose of the _SUCCESS file?', a: 'An empty 0-byte marker confirming that all Map and Reduce tasks completed without failure.' },
      { q: 'Why does MapReduce refuse to overwrite an existing output directory?', a: 'To protect expensive prior cluster computation results from accidental data loss.' },
    ],
    result: 'The Hadoop WordCount MapReduce job processed the HDFS input file and generated accurate sorted word frequency counts in /wc_out/part-r-00000.',
  },
  {
    id: 'prac-3',
    number: 3,
    title: 'Java Mapper, Reducer and Driver Programs',
    unitId: 'unit-3',
    coMappings: ['CO2', 'CO4', 'CO5'],
    aim: 'To write, compile, package into a JAR, and execute custom Java MapReduce programs (Word Count and Sum of Even Numbers) using Mapper, Reducer, and Driver classes.',
    theory: [
      'Custom MapReduce jobs extend `Mapper<K1, V1, K2, V2>` and `Reducer<K2, V2, K3, V3>` using Hadoop Writable types (`LongWritable`, `Text`, `IntWritable`).',
      'The Driver configures `Job`, registers Mapper/Reducer classes, sets output types, binds HDFS paths, and submits execution to YARN.',
    ],
    requiredSoftware: ['OpenJDK 8 or 11', 'Apache Hadoop 3.3.6 libraries (`hadoop classpath`)'],
    prerequisites: ['HDFS and YARN running', 'Basic Java OOP and generics understanding'],
    inputDataset: {
      filename: 'numbers.txt',
      description: 'Space-separated integers for Sum of Even Numbers MapReduce job.',
      content: `5 12 7 8 3 10 15 2`,
    },
    procedure: [
      'Save WordMapper.java, WordReducer.java, WordCountDriver.java (Unit III Ch 3) or SumEvenMR.java.',
      'Compile against `$(hadoop classpath)` into a build folder.',
      'Package compiled .class files into a JAR archive using `jar -cvf`.',
      'Upload numbers.txt into HDFS and run `hadoop jar`.',
      'Inspect output via `hdfs dfs -cat`.',
    ],
    commands: [
      {
        id: 'p3-wc-mapper',
        filename: 'WordMapper.java',
        language: 'java',
        code: `import java.io.IOException;
import java.util.StringTokenizer;
import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.LongWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Mapper;

public class WordMapper extends Mapper<LongWritable, Text, Text, IntWritable> {
    private static final IntWritable ONE = new IntWritable(1);
    private final Text word = new Text();

    @Override
    protected void map(LongWritable key, Text value, Context context)
            throws IOException, InterruptedException {
        StringTokenizer itr = new StringTokenizer(value.toString());
        while (itr.hasMoreTokens()) {
            word.set(itr.nextToken());
            context.write(word, ONE);
        }
    }
}`,
      },
      {
        id: 'p3-wc-reducer',
        filename: 'WordReducer.java',
        language: 'java',
        code: `import java.io.IOException;
import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Reducer;

public class WordReducer extends Reducer<Text, IntWritable, Text, IntWritable> {
    private final IntWritable result = new IntWritable();

    @Override
    protected void reduce(Text key, Iterable<IntWritable> values, Context context)
            throws IOException, InterruptedException {
        int sum = 0;
        for (IntWritable val : values) {
            sum += val.get();
        }
        result.set(sum);
        context.write(key, result);
    }
}`,
      },
      {
        id: 'p3-wc-driver',
        filename: 'WordCountDriver.java',
        language: 'java',
        code: `import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.fs.Path;
import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Job;
import org.apache.hadoop.mapreduce.lib.input.FileInputFormat;
import org.apache.hadoop.mapreduce.lib.output.FileOutputFormat;

public class WordCountDriver {
    public static void main(String[] args) throws Exception {
        Job job = Job.getInstance(new Configuration(), "Practical 3 Word Count");
        job.setJarByClass(WordCountDriver.class);
        job.setMapperClass(WordMapper.class);
        job.setCombinerClass(WordReducer.class);
        job.setReducerClass(WordReducer.class);
        job.setOutputKeyClass(Text.class);
        job.setOutputValueClass(IntWritable.class);
        FileInputFormat.addInputPath(job, new Path(args[0]));
        FileOutputFormat.setOutputPath(job, new Path(args[1]));
        System.exit(job.waitForCompletion(true) ? 0 : 1);
    }
}`,
      },
      {
        id: 'p3-sumeven',
        filename: 'SumEvenMR.java',
        language: 'java',
        code: `import java.io.IOException;
import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.fs.Path;
import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.LongWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Job;
import org.apache.hadoop.mapreduce.Mapper;
import org.apache.hadoop.mapreduce.Reducer;
import org.apache.hadoop.mapreduce.lib.input.FileInputFormat;
import org.apache.hadoop.mapreduce.lib.output.FileOutputFormat;

public class SumEvenMR {
    public static class EvenMapper extends Mapper<LongWritable, Text, Text, IntWritable> {
        private static final Text EVEN_KEY = new Text("EVEN_SUM");

        @Override
        protected void map(LongWritable key, Text value, Context context)
                throws IOException, InterruptedException {
            for (String token : value.toString().trim().split("\\\\s+")) {
                if (token.isEmpty()) continue;
                int num = Integer.parseInt(token);
                if (num % 2 == 0) context.write(EVEN_KEY, new IntWritable(num));
            }
        }
    }

    public static class SumReducer extends Reducer<Text, IntWritable, Text, IntWritable> {
        @Override
        protected void reduce(Text key, Iterable<IntWritable> values, Context context)
                throws IOException, InterruptedException {
            int sum = 0;
            for (IntWritable val : values) sum += val.get();
            context.write(key, new IntWritable(sum));
        }
    }

    public static void main(String[] args) throws Exception {
        Job job = Job.getInstance(new Configuration(), "Sum of Even Numbers");
        job.setJarByClass(SumEvenMR.class);
        job.setMapperClass(EvenMapper.class);
        job.setCombinerClass(SumReducer.class);
        job.setReducerClass(SumReducer.class);
        job.setOutputKeyClass(Text.class);
        job.setOutputValueClass(IntWritable.class);
        FileInputFormat.addInputPath(job, new Path(args[0]));
        FileOutputFormat.setOutputPath(job, new Path(args[1]));
        System.exit(job.waitForCompletion(true) ? 0 : 1);
    }
}`,
      },
      {
        id: 'p3-build',
        filename: 'practical3_compile_run.sh',
        language: 'bash',
        code: `# Compile & run Word Count
mkdir -p wc_cls
javac -classpath "$(hadoop classpath)" -d wc_cls WordMapper.java WordReducer.java WordCountDriver.java
jar -cvf wordcount.jar -C wc_cls/ .
hdfs dfs -mkdir -p /wc_p3_in && hdfs dfs -put wc_input.txt /wc_p3_in/
hadoop jar wordcount.jar WordCountDriver /wc_p3_in /wc_p3_out
hdfs dfs -cat /wc_p3_out/part-r-00000

# Compile & run Sum of Even Numbers
mkdir -p even_cls
javac -classpath "$(hadoop classpath)" -d even_cls SumEvenMR.java
jar -cvf sumeven.jar -C even_cls/ .
hdfs dfs -mkdir -p /even_in && hdfs dfs -put numbers.txt /even_in/
hadoop jar sumeven.jar SumEvenMR /even_in /even_out
hdfs dfs -cat /even_out/part-r-00000`,
      },
    ],
    expectedOutput: `EVEN_SUM\t32`,
    outputInterpretation: ['Even numbers identified: 12 + 8 + 10 + 2 = 32. Odd numbers (5, 7, 3, 15) were filtered out in the Mapper.'],
    commonErrors: [
      { error: 'ClassNotFoundException when running hadoop jar', fix: 'Pass the exact class name containing main() as the second argument after the JAR filename.' },
      { error: 'Type mismatch in key from map', fix: 'When Map output types differ from Final output types, call setMapOutputKeyClass() and setMapOutputValueClass().' },
    ],
    vivaQuestions: [
      { q: 'Why does Hadoop use IntWritable instead of Integer?', a: 'Writable uses compact binary serialization optimized for fast network shuffle and sorting.' },
      { q: 'When is a Combiner safe to reuse as the Reducer?', a: 'Only when the aggregation is associative and commutative (like sum, min, max, count)—NOT for mean/average.' },
    ],
    result: 'Custom Java Mapper, Reducer, and Driver classes were compiled, packaged into a JAR, and verified to compute correct distributed outputs.',
  },
  {
    id: 'prac-4',
    number: 4,
    title: 'Apache Hive Partitioning (Static & Dynamic)',
    unitId: 'unit-4',
    coMappings: ['CO3', 'CO5', 'CO6'],
    aim: 'To implement both static and dynamic partitioning in Apache Hive using a student marks dataset and verify partition directories in HDFS.',
    theory: [
      'Partitioning splits a Hive table into separate HDFS subdirectories based on low-cardinality column values (such as `section` or `state`). Queries filtering on the partition column read only matching directories (Partition Pruning).',
    ],
    requiredSoftware: ['Apache Hive 3.1.3', 'Apache Hadoop 3.3.6', 'Derby or MySQL Metastore'],
    prerequisites: ['HDFS running', 'Hive Metastore initialized via schematool'],
    inputDataset: {
      filename: 'partition.txt',
      description: '10 student records with roll_no, name, subject, marks, section.',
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
    procedure: [
      'Create staging table `student_marks` and load `partition.txt`.',
      'Create partitioned table `part_student_marks` partitioned by `section`.',
      'Insert Section A via Static Partitioning.',
      'Enable dynamic partition settings (`hive.exec.dynamic.partition=true`, `mode=nonstrict`).',
      'Populate all sections dynamically with `section` as the last SELECT column.',
      'Verify with `SHOW PARTITIONS` and `hdfs dfs -ls`.',
    ],
    commands: [
      {
        id: 'p4-hql',
        filename: 'practical4_partitioning.hql',
        language: 'hiveql',
        code: `CREATE DATABASE IF NOT EXISTS int312_lab;
USE int312_lab;

CREATE TABLE student_marks (
  roll_no INT, name STRING, subject STRING, marks INT, section STRING
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

LOAD DATA LOCAL INPATH '/home/student/partition.txt' INTO TABLE student_marks;

CREATE TABLE part_student_marks (
  roll_no INT, name STRING, subject STRING, marks INT
)
PARTITIONED BY (section STRING)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- Static partition
INSERT INTO TABLE part_student_marks PARTITION (section='A')
SELECT roll_no, name, subject, marks FROM student_marks WHERE section='A';

-- Dynamic partition
SET hive.exec.dynamic.partition=true;
SET hive.exec.dynamic.partition.mode=nonstrict;

INSERT OVERWRITE TABLE part_student_marks PARTITION (section)
SELECT roll_no, name, subject, marks, section FROM student_marks;

SHOW PARTITIONS part_student_marks;
SELECT * FROM part_student_marks WHERE section='B';`,
      },
    ],
    expectedOutput: `section=A
section=B
section=C

2  Bhavna  BigData  92  B
5  Esha    BigData  90  B
8  Harsh   DBMS     68  B`,
    outputInterpretation: ['Hive physically created three HDFS subdirectories: section=A, section=B, and section=C. Querying WHERE section=\'B\' scans only section=B.'],
    commonErrors: [
      { error: 'Dynamic partition strict mode requires at least one static partition', fix: 'Run SET hive.exec.dynamic.partition.mode=nonstrict; before the INSERT query.' },
      { error: 'Column repeated in schema error', fix: 'Never declare the partition column inside both the main column list AND PARTITIONED BY(...).' },
    ],
    vivaQuestions: [
      { q: 'Why must the dynamic partition column appear last in SELECT?', a: 'Hive maps columns positionally when inserting dynamically; trailing columns map directly to PARTITION(...).' },
      { q: 'What happens if you partition by emp_id?', a: 'Millions of tiny HDFS folders overwhelm NameNode RAM (small-files problem). Use bucketing instead.' },
    ],
    result: 'Static and dynamic partitioning were successfully implemented and verified using SHOW PARTITIONS and partition-pruned SELECT queries.',
  },
  {
    id: 'prac-5',
    number: 5,
    title: 'Apache Hive Bucketing',
    unitId: 'unit-4',
    coMappings: ['CO5', 'CO6'],
    aim: 'To distribute employee records evenly into 4 hash-based bucket files on `emp_id` using Apache Hive bucketing.',
    theory: [
      'Bucketing splits records into a fixed number of files using `hash(column) % num_buckets`. It handles high-cardinality keys cleanly and accelerates bucket-map joins and TABLESAMPLE queries.',
    ],
    requiredSoftware: ['Apache Hive 3.1.3', 'Apache Hadoop 3.3.6'],
    prerequisites: ['Hive Metastore active', 'Local empinput.txt prepared'],
    inputDataset: {
      filename: 'empinput.txt',
      description: '10 employee rows (emp_id, emp_name, department, salary, joining_date).',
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
    procedure: [
      'Create non-bucketed staging table `employee_data` and load `empinput.txt`.',
      'Create `emp_bucket` with `CLUSTERED BY (emp_id) INTO 4 BUCKETS`.',
      'Set `hive.enforce.bucketing=true` (required in Hive 1.x; automatic in Hive 2/3).',
      'Insert rows using `INSERT OVERWRITE TABLE emp_bucket SELECT ...`.',
      'Verify bucket files inside HDFS warehouse directory.',
    ],
    commands: [
      {
        id: 'p5-hql',
        filename: 'practical5_bucketing.hql',
        language: 'hiveql',
        code: `SET hive.enforce.bucketing=true;

CREATE TABLE employee_data (
  emp_id INT, emp_name STRING, department STRING, salary DOUBLE, joining_date STRING
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

LOAD DATA LOCAL INPATH '/home/student/empinput.txt' INTO TABLE employee_data;

CREATE TABLE emp_bucket (
  emp_id INT, emp_name STRING, department STRING, salary DOUBLE, joining_date STRING
)
CLUSTERED BY (emp_id) INTO 4 BUCKETS
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

INSERT OVERWRITE TABLE emp_bucket
SELECT emp_id, emp_name, department, salary, joining_date FROM employee_data;

SELECT * FROM emp_bucket TABLESAMPLE(BUCKET 1 OUT OF 4 ON emp_id);`,
      },
    ],
    expectedOutput: `hdfs dfs -ls /user/hive/warehouse/int312_lab.db/emp_bucket/
000000_0
000001_0
000002_0
000003_0`,
    outputInterpretation: ['Four deterministic bucket files are created according to hash(emp_id) mod 4. Physical file layout can vary slightly depending on execution engine (MapReduce vs Tez).'],
    commonErrors: [
      { error: 'Only 1 file created instead of 4', fix: 'Do NOT use LOAD DATA directly into a bucketed table; always use INSERT ... SELECT with bucketing enabled.' },
    ],
    vivaQuestions: [
      { q: 'Why can’t LOAD DATA populate a bucketed table properly?', a: 'LOAD DATA blindly copies raw files into HDFS without hashing rows into bucket reducers.' },
      { q: 'Which is better for emp_id: partitioning or bucketing?', a: 'Bucketing—because emp_id has high cardinality.' },
    ],
    result: 'Employee data was successfully bucketed into 4 deterministic hash buckets on emp_id.',
  },
  {
    id: 'prac-6',
    number: 6,
    title: 'Apache Cassandra CQL Commands',
    unitId: 'unit-6',
    coMappings: ['CO3', 'CO5', 'CO6'],
    aim: 'To create a Cassandra keyspace with replication factor 2, design query-driven tables, perform CRUD operations, test filtering, and inspect consistency settings in cqlsh.',
    theory: [
      'Cassandra uses CQL (Cassandra Query Language), which looks superficially like SQL but enforces query-driven partition keys, no joins, and tunable per-session consistency levels.',
    ],
    requiredSoftware: ['Apache Cassandra 4.1.x', 'cqlsh (Python 3)', 'OpenJDK 11'],
    prerequisites: ['Cassandra running (`nodetool status` shows UN)'],
    inputDataset: {
      filename: 'library_records.cql',
      description: 'Sample borrowing rows inserted directly via CQL INSERT statements.',
      content: `S101 borrowing 5 books across Dec 2026 in CSE department.`,
    },
    procedure: [
      'Launch `cqlsh` and set `CONSISTENCY ONE;` (for single-node lab) or `QUORUM` (multi-node).',
      'Create keyspace `university_library` with `SimpleStrategy` and `replication_factor: 2`.',
      'Create table `borrowing_history` with composite primary key `((student_id), borrow_date, book_id)` and `DESC` clustering order.',
      'Execute INSERT, SELECT, UPDATE, DELETE, and test secondary index filtering.',
    ],
    commands: [
      {
        id: 'p6-cql',
        filename: 'practical6_cassandra.cql',
        language: 'cql',
        code: `CONSISTENCY ONE;

CREATE KEYSPACE IF NOT EXISTS university_library
WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 2};

USE university_library;

CREATE TABLE IF NOT EXISTS borrowing_history (
  student_id text,
  borrow_date date,
  book_id text,
  return_date date,
  department text,
  PRIMARY KEY ((student_id), borrow_date, book_id)
) WITH CLUSTERING ORDER BY (borrow_date DESC, book_id ASC);

INSERT INTO borrowing_history (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-12-01', 'B101', '2026-12-10', 'CSE');
INSERT INTO borrowing_history (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-12-08', 'B102', '2026-12-18', 'CSE');
INSERT INTO borrowing_history (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-12-15', 'B103', NULL, 'CSE');

SELECT * FROM borrowing_history WHERE student_id = 'S101' LIMIT 2;

UPDATE borrowing_history SET return_date = '2026-12-25'
WHERE student_id = 'S101' AND borrow_date = '2026-12-15' AND book_id = 'B103';

DELETE FROM borrowing_history
WHERE student_id = 'S101' AND borrow_date = '2026-12-01' AND book_id = 'B101';`,
      },
    ],
    expectedOutput: ` student_id | borrow_date | book_id | department | return_date
------------+-------------+---------+------------+-------------
       S101 |  2026-12-15 |    B103 |        CSE |        null
       S101 |  2026-12-08 |    B102 |        CSE |  2026-12-18
(2 rows)`,
    outputInterpretation: ['Rows return already sorted newest-to-oldest directly from disk thanks to CLUSTERING ORDER BY (borrow_date DESC)—zero runtime sorting required!'],
    commonErrors: [
      { error: 'Cannot execute this query as it might involve data filtering', fix: 'Query by the partition key (student_id) instead of non-key columns; avoid ALLOW FILTERING in production.' },
      { error: 'NoHostAvailable on single node with QUORUM and RF=2', fix: 'QUORUM for RF=2 equals 2 nodes! On a 1-node lab cluster, switch to CONSISTENCY ONE.' },
    ],
    vivaQuestions: [
      { q: 'Why does Cassandra forbid arbitrary WHERE clauses without ALLOW FILTERING?', a: 'Scanning every partition across the cluster degrades performance unpredictably.' },
      { q: 'What is a tombstone in Cassandra?', a: 'A deletion marker written on DELETE; purged physically during compaction after gc_grace_seconds.' },
    ],
    result: 'Cassandra keyspace, query-driven table, CRUD operations, clustering sort order, and consistency controls executed successfully.',
  },
  {
    id: 'prac-7',
    number: 7,
    title: 'Apache HBase Shell Commands, Filtering & TTL',
    unitId: 'unit-5',
    coMappings: ['CO3', 'CO5', 'CO6'],
    aim: 'To operate Apache HBase shell commands (create, describe, alter, put, get, scan, delete, disable, drop), apply PrefixFilter and SingleColumnValueFilter, and configure column-family TTL.',
    theory: [
      'HBase stores data as a sparse, sorted 4D map keyed by `(row key, column family, column qualifier, timestamp)`. Column families must exist at table creation; qualifiers are added dynamically.',
    ],
    requiredSoftware: ['Apache HBase 2.5.x', 'OpenJDK 8 or 11'],
    prerequisites: ['HBase started via `start-hbase.sh`', 'Interactive shell opened via `hbase shell`'],
    inputDataset: {
      filename: 'Student / Library rows',
      description: 'Sample rows inserted directly inside HBase shell.',
      content: `Row CSE_101: name:first='Aarav', address:city='Delhi'
Row ECE_201: name:first='Diya', address:city='Mumbai'`,
    },
    procedure: [
      'Check `version` and `status`.',
      'Create table `Student` with column families `name` and `address`.',
      'Alter `address` to retain 4 versions and add TTL=300 seconds.',
      'Insert rows with `put`, inspect with `get` and `scan`.',
      'Test `PrefixFilter` and `SingleColumnValueFilter`.',
      'Delete a cell, then `disable` and `drop` the table cleanly.',
    ],
    commands: [
      {
        id: 'p7-hbase',
        filename: 'practical7_hbase.hbase',
        language: 'hbase',
        code: `version
status 'detailed'
whoami
help 'create'
create 'Student', 'name', 'address'
list
describe 'Student'
alter 'Student', {NAME => 'address', VERSIONS => 4, TTL => 300}

put 'Student', 'CSE_101', 'name:first', 'Aarav'
put 'Student', 'CSE_101', 'address:city', 'Delhi'
put 'Student', 'ECE_201', 'name:first', 'Diya'
put 'Student', 'ECE_201', 'address:city', 'Mumbai'

get 'Student', 'CSE_101'
scan 'Student'
count 'Student'
scan 'Student', {FILTER => "PrefixFilter('CSE_')"}
scan 'Student', {FILTER => "SingleColumnValueFilter('address', 'city', =, 'binary:Delhi')"}

delete 'Student', 'ECE_201', 'address:city'
deleteall 'Student', 'ECE_201'
truncate 'Student'
disable 'Student'
enable 'Student'
disable 'Student'
drop 'Student'`,
      },
    ],
    expectedOutput: `ROW       COLUMN+CELL
 CSE_101  column=address:city, value=Delhi
 CSE_101  column=name:first, value=Aarav
1 row(s)`,
    outputInterpretation: ['Both PrefixFilter (row-key prefix) and SingleColumnValueFilter (cell value match) accurately return CSE_101. TTL=300 expires cells after 5 minutes.'],
    commonErrors: [
      { error: 'TableNotDisabledException on drop', fix: 'Always run disable \'Student\' before drop \'Student\'.' },
      { error: 'SyntaxError in filter string', fix: 'Enclose the Java filter constructor inside double quotes and use single quotes for inner strings.' },
    ],
    vivaQuestions: [
      { q: 'Why does HBase require disabling a table before dropping it?', a: 'To flush MemStores, close open Regions cleanly, and prevent live client writes during deletion.' },
      { q: 'When are TTL-expired cells physically deleted from disk?', a: 'During the next Major Compaction (though reads hide them immediately once expired).' },
    ],
    result: 'All HBase shell operations, filters, versioning, and TTL configurations were demonstrated cleanly.',
  },
];
