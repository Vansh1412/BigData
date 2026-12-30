import type { PyqQuestion } from '../types/course';

export const PYQ_SET_A: PyqQuestion[] = [
  {
    id: 'pyq-a-q1',
    paperSet: 'Set A',
    questionNumber: 'Q1',
    title: 'HDFS Directory, File Copy, Tail, Execute Permission & Transfer to Desktop',
    unitId: 'unit-2',
    technology: 'HDFS',
    difficulty: 'Basic',
    kind: 'Practical',
    codeLanguages: ['hdfs'],
    originalQuestion:
      'Perform the following operations in HDFS (Uploaded Question Paper Set A — examination year and marks not visible):',
    subparts: [
      'a) Create a directory named DIR1 in Hadoop.',
      'b) Copy a local file into it.',
      'c) Display the last few rows of the file.',
      'd) Change its permissions so anyone can execute it.',
      'e) Transfer the file back to the computer\'s Desktop.',
    ],
    conceptsTested: ['HDFS CLI', 'Permissions', 'Local-to-HDFS transfer', 'Inspecting file tail'],
    prerequisites: ['Hadoop HDFS running', 'A sample local file (e.g., sample.txt)'],
    hints: [
      'Use -mkdir, -put (or -copyFromLocal), -tail, -chmod a+x, and -get.',
      'Note: -tail displays the last 1 KB of an HDFS file; for exact line counts pipe through Linux tail.',
    ],
    solutionSteps: [
      'Create /DIR1 in HDFS.',
      'Upload local file sample.txt into /DIR1/.',
      'Display last 1 KB via hdfs dfs -tail (or pipe -cat to tail -n 5 for exact 5 rows).',
      'Add execute permission for owner, group, and others using chmod a+x (or numeric 755).',
      'Download the file back to ~/Desktop/ using -get.',
    ],
    codeBlocks: [
      {
        id: 'pyq-a-q1-code',
        filename: 'set_a_q1_hdfs.sh',
        language: 'hdfs',
        code: `# a) Create directory named DIR1 in HDFS
hdfs dfs -mkdir /DIR1

# b) Copy a local file (e.g., sample.txt) into DIR1
hdfs dfs -copyFromLocal sample.txt /DIR1/
# Alternative: hdfs dfs -put sample.txt /DIR1/

# c) Display the last few rows (last 1 KB natively, or exact last 5 lines)
hdfs dfs -tail /DIR1/sample.txt
# Exact last 5 lines:
hdfs dfs -cat /DIR1/sample.txt | tail -n 5

# d) Change permissions so anyone can execute it (adds +x for u, g, o)
hdfs dfs -chmod a+x /DIR1/sample.txt
# Verify:
hdfs dfs -ls /DIR1/sample.txt

# e) Transfer the file back to the computer's Desktop
hdfs dfs -get /DIR1/sample.txt ~/Desktop/
# Alternative: hdfs dfs -copyToLocal /DIR1/sample.txt ~/Desktop/`,
      },
    ],
    lineByLineExplanation: [
      '-mkdir /DIR1 creates a folder directly under HDFS root.',
      '-copyFromLocal strictly reads from the local filesystem and uploads into /DIR1/.',
      '-tail prints the final 1 KB of the file (fast for large datasets). Piping -cat to tail -n 5 returns strictly the last 5 lines.',
      '-chmod a+x adds execute bit (+1) for all (user, group, others) without removing existing read/write bits.',
      '-get copies the HDFS file back onto your local Desktop path.',
    ],
    expectedOutput: `-rwxr-xr-x   1 student supergroup  128 2026-12-29 10:00 /DIR1/sample.txt
(sample.txt copied to ~/Desktop/sample.txt)`,
    commonMistakes: [
      'Using chmod 111 instead of a+x—that strips read permission so nobody can even open the file!',
      'Forgetting the leading slash / in /DIR1 (creates under /user/<username>/DIR1 instead of root).',
    ],
    alternativeApproach: 'Use `hdfs dfs -chmod 755 /DIR1/sample.txt` if you want owner rwx and group/others r-x.',
    vivaQuestions: [
      { q: 'What is the difference between chmod +x and chmod 755?', a: 'chmod a+x preserves existing r/w bits and adds execute for everyone; chmod 755 sets exact rwxr-xr-x bits.' },
      { q: 'How many bytes does hdfs dfs -tail display?', a: 'The last 1 KB (1,024 bytes) of the file.' },
    ],
    coMappings: ['CO1', 'CO4'],
  },
  {
    id: 'pyq-a-q2',
    paperSet: 'Set A',
    questionNumber: 'Q2',
    title: 'MapReduce — Sum of Prime and Non-Prime Numbers',
    unitId: 'unit-3',
    technology: 'MapReduce',
    difficulty: 'Intermediate',
    kind: 'Practical',
    codeLanguages: ['java', 'bash'],
    originalQuestion:
      'Write a Java program using the Mapper, Reducer and Driver templates to calculate the sum of prime and non-prime numbers.',
    inputDataset: {
      label: 'numbers.txt',
      content: '2 3 4 5 6 7 8 9 10 11',
    },
    conceptsTested: ['Java MapReduce API', 'Primality test', 'Grouping keys (PRIME / NON_PRIME)', 'Reducer aggregation'],
    prerequisites: ['Unit III Mapper/Reducer/Driver templates', 'Hadoop classpath'],
    hints: [
      'Emit key "PRIME_SUM" for prime integers and "NON_PRIME_SUM" for composite numbers / numbers <= 1.',
      'Explain your assumption for 0 and 1 (mathematically neither prime nor composite; here grouped as NON_PRIME or excluded explicitly).',
    ],
    solutionSteps: [
      'Write a helper `isPrime(int n)` checking divisibility up to `sqrt(n)`.',
      'In Mapper, parse each token and emit `("PRIME_SUM", n)` or `("NON_PRIME_SUM", n)`.',
      'In Reducer, sum all values belonging to each key.',
      'Configure Driver, compile, package JAR, and execute on HDFS.',
    ],
    codeBlocks: [
      {
        id: 'pyq-a-q2-java',
        filename: 'PrimeNonPrimeSumMR.java',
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

public class PrimeNonPrimeSumMR {

    public static class PrimeMapper extends Mapper<LongWritable, Text, Text, IntWritable> {
        private static final Text PRIME = new Text("PRIME_SUM");
        private static final Text NON_PRIME = new Text("NON_PRIME_SUM");

        private boolean isPrime(int n) {
            if (n <= 1) return false;
            for (int i = 2; i * i <= n; i++) {
                if (n % i == 0) return false;
            }
            return true;
        }

        @Override
        protected void map(LongWritable key, Text value, Context context)
                throws IOException, InterruptedException {
            for (String token : value.toString().trim().split("\\\\s+")) {
                if (token.isEmpty()) continue;
                int num = Integer.parseInt(token);
                if (isPrime(num)) {
                    context.write(PRIME, new IntWritable(num));
                } else {
                    // Assumption: integers <= 1 and composite numbers are grouped into NON_PRIME_SUM
                    context.write(NON_PRIME, new IntWritable(num));
                }
            }
        }
    }

    public static class SumReducer extends Reducer<Text, IntWritable, Text, IntWritable> {
        @Override
        protected void reduce(Text key, Iterable<IntWritable> values, Context context)
                throws IOException, InterruptedException {
            int sum = 0;
            for (IntWritable val : values) {
                sum += val.get();
            }
            context.write(key, new IntWritable(sum));
        }
    }

    public static void main(String[] args) throws Exception {
        Job job = Job.getInstance(new Configuration(), "Sum of Prime and Non-Prime");
        job.setJarByClass(PrimeNonPrimeSumMR.class);
        job.setMapperClass(PrimeMapper.class);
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
        id: 'pyq-a-q2-run',
        filename: 'run_prime.sh',
        language: 'bash',
        code: `mkdir -p cls
javac -classpath "$(hadoop classpath)" -d cls PrimeNonPrimeSumMR.java
jar -cvf primesum.jar -C cls/ .
hdfs dfs -mkdir -p /prime_in
hdfs dfs -put numbers.txt /prime_in/
hadoop jar primesum.jar PrimeNonPrimeSumMR /prime_in /prime_out
hdfs dfs -cat /prime_out/part-r-00000`,
      },
    ],
    lineByLineExplanation: [
      'Loop checks `i * i <= n`, making primality testing O(sqrt(n)).',
      'Two fixed Text keys force Shuffle & Sort to produce exactly two reducer groups.',
      'Reusing SumReducer as a Combiner lowers network traffic safely because addition is associative & commutative.',
    ],
    expectedOutput: `NON_PRIME_SUM\t37
PRIME_SUM\t28`,
    commonMistakes: [
      'Treating 1 as a prime number (1 is NOT prime!).',
      'Writing `i < n/2` instead of `i * i <= n` (fails for 4 if `<` instead of `<=`).',
    ],
    alternativeApproach: 'For very large integers or sums exceeding 2.1 billion, switch `IntWritable` to `LongWritable`.',
    vivaQuestions: [
      { q: 'Why do we check divisibility only up to sqrt(n)?', a: 'Any factor larger than sqrt(n) must pair with a smaller factor less than sqrt(n).' },
      { q: 'How are 0 and 1 classified here?', a: 'Neither is prime; our code explicitly groups them under NON_PRIME_SUM (or you can add a third NEITHER key).' },
    ],
    coMappings: ['CO2', 'CO4'],
  },
  {
    id: 'pyq-a-q3',
    paperSet: 'Set A',
    questionNumber: 'Q3',
    title: 'Apache HBase Using Java API — Create Table ABC (cf1, cf2)',
    unitId: 'unit-5',
    technology: 'HBase',
    difficulty: 'Intermediate',
    kind: 'Practical',
    codeLanguages: ['java', 'bash'],
    originalQuestion:
      'Create a table named ABC in Apache HBase with two column families: cf1 and cf2 using the Java API.',
    conceptsTested: ['HBase 2.x Java Client API', 'ConnectionFactory', 'Admin', 'TableDescriptorBuilder', 'ColumnFamilyDescriptorBuilder'],
    prerequisites: ['Apache HBase 2.5.x running', 'HBase client JARs on classpath (`hbase classpath`)'],
    hints: ['In HBase 2.x, use TableDescriptorBuilder and ColumnFamilyDescriptorBuilder (HTableDescriptor is deprecated).'],
    solutionSteps: [
      'Create Configuration with `HBaseConfiguration.create()`.',
      'Open a Connection via `ConnectionFactory.createConnection(conf)`.',
      'Obtain `Admin` handle.',
      'Build `TableDescriptor` for table `ABC` containing `cf1` and `cf2`.',
      'Call `admin.createTable(tableDesc)` if table does not already exist.',
    ],
    codeBlocks: [
      {
        id: 'pyq-a-q3-java',
        filename: 'CreateHBaseTableABC.java',
        language: 'java',
        versionNote: 'Uses modern HBase 2.x API (replaces deprecated HBase 1.x HTableDescriptor/HColumnDescriptor).',
        code: `import java.io.IOException;
import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.hbase.HBaseConfiguration;
import org.apache.hadoop.hbase.TableName;
import org.apache.hadoop.hbase.client.Admin;
import org.apache.hadoop.hbase.client.ColumnFamilyDescriptorBuilder;
import org.apache.hadoop.hbase.client.Connection;
import org.apache.hadoop.hbase.client.ConnectionFactory;
import org.apache.hadoop.hbase.client.TableDescriptor;
import org.apache.hadoop.hbase.client.TableDescriptorBuilder;
import org.apache.hadoop.hbase.util.Bytes;

public class CreateHBaseTableABC {
    public static void main(String[] args) throws IOException {
        Configuration config = HBaseConfiguration.create();
        // Set ZooKeeper quorum if connecting remotely:
        // config.set("hbase.zookeeper.quorum", "localhost");

        try (Connection connection = ConnectionFactory.createConnection(config);
             Admin admin = connection.getAdmin()) {

            TableName tableName = TableName.valueOf("ABC");
            if (admin.tableExists(tableName)) {
                System.out.println("Table ABC already exists.");
                return;
            }

            TableDescriptor tableDesc = TableDescriptorBuilder.newBuilder(tableName)
                .setColumnFamily(ColumnFamilyDescriptorBuilder.of(Bytes.toBytes("cf1")))
                .setColumnFamily(ColumnFamilyDescriptorBuilder.of(Bytes.toBytes("cf2")))
                .build();

            admin.createTable(tableDesc);
            System.out.println("Table ABC created successfully with column families cf1 and cf2.");
        }
    }
}`,
      },
      {
        id: 'pyq-a-q3-run',
        filename: 'compile_run_hbase_java.sh',
        language: 'bash',
        code: `javac -cp "$(hbase classpath)" CreateHBaseTableABC.java
java -cp ".:$(hbase classpath)" CreateHBaseTableABC
# Verify inside hbase shell: describe 'ABC'`,
      },
    ],
    lineByLineExplanation: [
      'HBaseConfiguration.create() automatically loads hbase-site.xml from classpath.',
      'try-with-resources guarantees Connection and Admin sockets are closed cleanly.',
      'Bytes.toBytes() converts Java strings to HBase byte arrays.',
    ],
    expectedOutput: `Table ABC created successfully with column families cf1 and cf2.`,
    commonMistakes: [
      'Using `new HBaseAdmin(conf)` or `HTableDescriptor` on HBase 2.5 (removed/deprecated).',
      'Forgetting `hbase classpath` when compiling/running.',
    ],
    alternativeApproach: 'In HBase Shell, the equivalent one-liner is: `create \'ABC\', \'cf1\', \'cf2\'`.',
    vivaQuestions: [
      { q: 'Why does HBase store all keys and values as byte[]?', a: 'Byte arrays make HBase schema-agnostic and allow fast lexicographical comparison of any type.' },
      { q: 'Which class replaces HBaseAdmin in HBase 2.x?', a: 'The Admin interface obtained via `connection.getAdmin()`.' },
    ],
    coMappings: ['CO3', 'CO6'],
  },
  {
    id: 'pyq-a-q4',
    paperSet: 'Set A',
    questionNumber: 'Q4',
    title: 'Apache Hive — State-Wise Partitioning',
    unitId: 'unit-4',
    technology: 'Hive',
    difficulty: 'Intermediate',
    kind: 'Practical',
    codeLanguages: ['hiveql'],
    originalQuestion:
      'Perform state-wise partitioning in Apache Hive using data containing State, City, and Population.',
    inputDataset: {
      label: 'city_pop.csv',
      content: `California,LosAngeles,3900000
California,SanDiego,1400000
Texas,Houston,2300000
Texas,Austin,960000
Florida,Miami,440000`,
    },
    conceptsTested: ['Hive DDL', 'Dynamic Partitioning', 'SHOW PARTITIONS', 'Partition Pruning'],
    prerequisites: ['Apache Hive 3.1.x active', 'city_pop.csv saved locally'],
    hints: ['Place `state` as the LAST column in SELECT when inserting into `PARTITION (state)`.'],
    solutionSteps: [
      'Create staging table `city_population_raw` and load `city_pop.csv`.',
      'Create partitioned table `city_pop_partitioned` with `PARTITIONED BY (state STRING)`.',
      'Enable dynamic partition nonstrict mode and insert.',
      'Verify with `SHOW PARTITIONS` and query California.',
    ],
    codeBlocks: [
      {
        id: 'pyq-a-q4-hql',
        filename: 'set_a_q4_state_partition.hql',
        language: 'hiveql',
        code: `CREATE TABLE city_population_raw (
  state STRING,
  city STRING,
  population BIGINT
)
ROW FORMAT DELIMITED
FIELDS TERMINATED BY ','
STORED AS TEXTFILE;

LOAD DATA LOCAL INPATH '/home/student/city_pop.csv' INTO TABLE city_population_raw;

CREATE TABLE city_pop_partitioned (
  city STRING,
  population BIGINT
)
PARTITIONED BY (state STRING)
ROW FORMAT DELIMITED
FIELDS TERMINATED BY ','
STORED AS TEXTFILE;

SET hive.exec.dynamic.partition=true;
SET hive.exec.dynamic.partition.mode=nonstrict;

-- Note: state MUST be selected LAST
INSERT OVERWRITE TABLE city_pop_partitioned PARTITION (state)
SELECT city, population, state FROM city_population_raw;

SHOW PARTITIONS city_pop_partitioned;
SELECT * FROM city_pop_partitioned WHERE state = 'California';`,
      },
    ],
    lineByLineExplanation: [
      'BIGINT prevents overflow for large metro populations.',
      'SELECT city, population, state puts partition column `state` last for positional mapping.',
      'WHERE state = \'California\' reads only directory `/state=California/`.',
    ],
    expectedOutput: `state=California
state=Florida
state=Texas

LosAngeles  3900000  California
SanDiego    1400000  California`,
    commonMistakes: ['Selecting `state, city, population` in the original order—puts population into the state partition!'],
    alternativeApproach: 'Use Static Partitioning if loading one state file at a time: `PARTITION (state=\'California\')`.',
    vivaQuestions: [
      { q: 'Why do we use BIGINT for population?', a: 'Population values can exceed 32-bit INT limits for large countries or aggregate sums.' },
      { q: 'What is partition pruning?', a: 'Skipping non-matching partition directories automatically during query planning.' },
    ],
    coMappings: ['CO3', 'CO5'],
  },
  {
    id: 'pyq-a-q5',
    paperSet: 'Set A',
    questionNumber: 'Q5',
    title: 'HBase Shell — Student Table Operations',
    unitId: 'unit-5',
    technology: 'HBase',
    difficulty: 'Basic',
    kind: 'Practical',
    codeLanguages: ['hbase'],
    originalQuestion: 'Perform the following operations on a Student table in Apache HBase shell:',
    subparts: [
      '1. Create table Student with column families subjects and address.',
      '2. Create subject1, subject2 and subject3 qualifiers under subjects and insert values.',
      '3. Create city and state under address and insert values.',
      '4. Retrieve the city column.',
      '5. Add a column family named personal.',
      '6. Drop table Student.',
    ],
    conceptsTested: ['HBase DDL & DML', 'alter column family', 'disable before drop'],
    prerequisites: ['HBase shell launched'],
    hints: ['Qualifiers are created automatically via put; adding a column family requires alter; dropping requires disable first.'],
    solutionSteps: [
      'Create Student table with two column families.',
      'Insert subjects and address qualifiers for row key 1.',
      'Fetch only `address:city` using `get`.',
      'Add `personal` column family with `alter`.',
      'Disable and drop `Student`.',
    ],
    codeBlocks: [
      {
        id: 'pyq-a-q5-hbase',
        filename: 'set_a_q5_student.hbase',
        language: 'hbase',
        code: `# 1. Create table Student with column families subjects and address
create 'Student', 'subjects', 'address'

# 2. Insert subject1, subject2, subject3 under subjects
put 'Student', '1', 'subjects:subject1', 'Big Data'
put 'Student', '1', 'subjects:subject2', 'DBMS'
put 'Student', '1', 'subjects:subject3', 'Java'

# 3. Insert city and state under address
put 'Student', '1', 'address:city', 'Delhi'
put 'Student', '1', 'address:state', 'Delhi'

# 4. Retrieve the city column
get 'Student', '1', {COLUMN => 'address:city'}
# Alternatively across all rows: scan 'Student', {COLUMNS => ['address:city']}

# 5. Add a column family named personal
alter 'Student', NAME => 'personal'
describe 'Student'

# 6. Drop table Student (MUST disable first)
disable 'Student'
drop 'Student'`,
      },
    ],
    lineByLineExplanation: [
      'Qualifiers do not exist in create statement—they are written dynamically during put.',
      'get returns a single row cell; scan retrieves the column across all rows.',
      'disable flushes and takes regions offline so drop succeeds cleanly.',
    ],
    expectedOutput: `COLUMN                 CELL
 address:city          value=Delhi
1 row(s)
(After disable & drop: Table 'Student' removed)`,
    commonMistakes: ['Attempting `drop \'Student\'` without running `disable \'Student\'` first.'],
    vivaQuestions: [
      { q: 'Can you add a column qualifier without alter?', a: 'Yes—qualifiers are schema-less and created dynamically with put.' },
      { q: 'Can you add a column family without alter?', a: 'No—column families define physical HFile stores and must be registered via create or alter.' },
    ],
    coMappings: ['CO3', 'CO6'],
  },
  {
    id: 'pyq-a-q6',
    paperSet: 'Set A',
    questionNumber: 'Q6',
    title: 'Apache Pig — Local Mode Data Processing (PYQ-Only Extra)',
    unitId: 'supplementary',
    isSupplementary: true,
    supplementaryNote:
      'PYQ-ONLY ADDITIONAL PREPARATION: Apache Pig is NOT an official INT312 six-unit syllabus topic. It appeared in Uploaded Question Paper Set A Q6 and is included here strictly for exam completeness.',
    technology: 'Pig',
    difficulty: 'Intermediate',
    kind: 'Practical',
    codeLanguages: ['pig', 'bash'],
    originalQuestion: 'Using Apache Pig in local mode, perform the following operations:',
    subparts: [
      '1. Create a relation by loading data containing State, City and population.',
      '2. Display cities belonging to California.',
      '3. Group data by state.',
      '4. Divide population by 100.',
      '5. Store output on the local machine.',
    ],
    inputDataset: {
      label: 'cities.csv',
      content: `California,LosAngeles,3900000
California,SanDiego,1400000
Texas,Houston,2300000
Texas,Austin,960000`,
    },
    conceptsTested: ['Pig Latin', 'LOAD', 'FILTER', 'GROUP', 'FOREACH ... GENERATE', 'STORE'],
    prerequisites: ['Apache Pig installed (`pig -x local`)'],
    hints: ['Start Pig in local mode with `pig -x local` so paths refer to your local disk instead of HDFS.'],
    solutionSteps: [
      'Launch Pig in local mode: `pig -x local`.',
      'Load `cities.csv` with schema `(state:chararray, city:chararray, population:long)`.',
      'Filter rows where `state == \'California\'` and `DUMP`.',
      'Group relation by `state`.',
      'Divide `population / 100.0` using `FOREACH ... GENERATE`.',
      'Persist output locally using `STORE ... INTO`.',
    ],
    codeBlocks: [
      {
        id: 'pyq-a-q6-pig',
        filename: 'set_a_q6_pig_local.pig',
        language: 'pig',
        code: `-- Start with: pig -x local

-- 1. Load data containing State, City, and population
cities = LOAD '/home/student/cities.csv'
         USING PigStorage(',')
         AS (state:chararray, city:chararray, population:long);

-- 2. Display cities belonging to California
ca_rows = FILTER cities BY state == 'California';
ca_cities = FOREACH ca_rows GENERATE city;
DUMP ca_cities;

-- 3. Group data by state
grouped_by_state = GROUP cities BY state;
DUMP grouped_by_state;

-- 4. Divide population by 100
scaled_pop = FOREACH cities GENERATE state, city, (population / 100.0) AS pop_scaled;
DUMP scaled_pop;

-- 5. Store output on the local machine (output directory must NOT exist)
STORE scaled_pop INTO '/home/student/pig_scaled_out' USING PigStorage(',');`,
      },
    ],
    lineByLineExplanation: [
      'Pig Latin uses lazy evaluation: transformations (LOAD, FILTER, GROUP, FOREACH) execute ONLY when an action (DUMP or STORE) runs.',
      'Dividing by 100.0 preserves decimal precision (integer / 100 truncates).',
      'STORE writes part-m-00000 inside the new local directory `/home/student/pig_scaled_out`.',
    ],
    expectedOutput: `(LosAngeles)
(SanDiego)

(California,LosAngeles,39000.0)
(California,SanDiego,14000.0)
(Texas,Houston,23000.0)
(Texas,Austin,9600.0)`,
    commonMistakes: [
      'Running plain `pig` (HDFS mode) instead of `pig -x local` when using local file paths.',
      'Using `=` instead of `==` inside FILTER.',
    ],
    vivaQuestions: [
      { q: 'What is lazy evaluation in Apache Pig?', a: 'Pig builds a logical execution plan during LOAD/FILTER/FOREACH and runs it only upon DUMP or STORE.' },
      { q: 'Is Pig part of the official INT312 syllabus?', a: 'No—it is supplementary PYQ-only material from Set A Q6.' },
    ],
    coMappings: ['CO5'],
  },
  {
    id: 'pyq-a-q7',
    paperSet: 'Set A',
    questionNumber: 'Q7',
    title: 'Apache Hive — Bucketing by ID (ID, Name, City)',
    unitId: 'unit-4',
    technology: 'Hive',
    difficulty: 'Basic',
    kind: 'Practical',
    codeLanguages: ['hiveql'],
    originalQuestion:
      'Perform bucketing in Apache Hive using data with ID, Name, and City. Bucket the data by ID and display the results.',
    inputDataset: {
      label: 'people.csv',
      content: `1,Aarav,Delhi
2,Bhavna,Mumbai
3,Chirag,Pune
4,Divya,Chennai
5,Esha,Delhi
6,Farhan,Kolkata
7,Gauri,Jaipur
8,Harsh,Pune`,
    },
    conceptsTested: ['Hive Bucketing', 'CLUSTERED BY', 'INSERT OVERWRITE', 'TABLESAMPLE'],
    prerequisites: ['Apache Hive active'],
    hints: ['Choose a practical bucket count such as 4 buckets (`INTO 4 BUCKETS`).'],
    solutionSteps: [
      'Create staging table `people_raw` and load `people.csv`.',
      'Create `people_bucketed` clustered by `id` into 4 buckets.',
      'Enable `hive.enforce.bucketing=true` (for older Hive compatibility).',
      'Populate via `INSERT OVERWRITE TABLE ... SELECT`.',
      'Display results and verify bucket files in HDFS.',
    ],
    codeBlocks: [
      {
        id: 'pyq-a-q7-hql',
        filename: 'set_a_q7_bucketing.hql',
        language: 'hiveql',
        code: `SET hive.enforce.bucketing=true;

CREATE TABLE people_raw (
  id INT,
  name STRING,
  city STRING
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

LOAD DATA LOCAL INPATH '/home/student/people.csv' INTO TABLE people_raw;

CREATE TABLE people_bucketed (
  id INT,
  name STRING,
  city STRING
)
CLUSTERED BY (id) INTO 4 BUCKETS
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

INSERT OVERWRITE TABLE people_bucketed
SELECT id, name, city FROM people_raw;

SELECT * FROM people_bucketed;
SELECT * FROM people_bucketed TABLESAMPLE(BUCKET 1 OUT OF 4 ON id);`,
      },
    ],
    lineByLineExplanation: [
      'hash(id) % 4 assigns every integer ID deterministically to buckets 0, 1, 2, or 3.',
      'SELECT * displays all 8 rows; TABLESAMPLE inspects one specific bucket file.',
    ],
    expectedOutput: `4  Divya   Chennai
8  Harsh   Pune
(Sampled bucket containing IDs with hash(id) % 4 == 0)`,
    commonMistakes: ['Using LOAD DATA directly into `people_bucketed`, which skips hash distribution.'],
    vivaQuestions: [
      { q: 'What formula assigns a row to a bucket?', a: 'hash(bucket_column) mod number_of_buckets.' },
    ],
    coMappings: ['CO5'],
  },
  {
    id: 'pyq-a-q8',
    paperSet: 'Set A',
    questionNumber: 'Q8',
    title: "MapReduce — Words Starting With 'a' (names.txt)",
    unitId: 'unit-3',
    technology: 'MapReduce',
    difficulty: 'Intermediate',
    kind: 'Practical',
    codeLanguages: ['java'],
    originalQuestion:
      "Write a Java MapReduce program using Mapper, Reducer and Driver to find words beginning with the letter 'a'. Use names.txt as the sample input.",
    inputDataset: {
      label: 'names.txt',
      content: 'Alice ankit Bob arjun Amanda Charlie aditi',
    },
    conceptsTested: ['String filtering in Mapper', 'Case-insensitive prefix check', 'Word frequency count'],
    prerequisites: ['Unit III MapReduce Java template'],
    hints: ['Normalize case using `toLowerCase().startsWith("a")` and explicitly state your case-handling assumption.'],
    solutionSteps: [
      'In Mapper, split lines into whitespace-delimited words.',
      'Normalize to lowercase to check `startsWith("a")` (catches both Alice and ankit).',
      'Emit `(normalizedWord, 1)`.',
      'In Reducer, sum counts (or output unique matching words).',
    ],
    codeBlocks: [
      {
        id: 'pyq-a-q8-java',
        filename: 'WordsStartingWithAMR.java',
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

public class WordsStartingWithAMR {
    public static class AWordMapper extends Mapper<LongWritable, Text, Text, IntWritable> {
        private static final IntWritable ONE = new IntWritable(1);

        @Override
        protected void map(LongWritable key, Text value, Context context)
                throws IOException, InterruptedException {
            for (String token : value.toString().trim().split("\\\\s+")) {
                if (token.isEmpty()) continue;
                // Case-insensitive assumption: treat 'A' and 'a' identically
                String lower = token.toLowerCase();
                if (lower.startsWith("a")) {
                    context.write(new Text(token), ONE);
                }
            }
        }
    }

    public static class AWordReducer extends Reducer<Text, IntWritable, Text, IntWritable> {
        @Override
        protected void reduce(Text key, Iterable<IntWritable> values, Context context)
                throws IOException, InterruptedException {
            int count = 0;
            for (IntWritable val : values) {
                count += val.get();
            }
            context.write(key, new IntWritable(count));
        }
    }

    public static void main(String[] args) throws Exception {
        Job job = Job.getInstance(new Configuration(), "Words Starting With a");
        job.setJarByClass(WordsStartingWithAMR.class);
        job.setMapperClass(AWordMapper.class);
        job.setCombinerClass(AWordReducer.class);
        job.setReducerClass(AWordReducer.class);
        job.setOutputKeyClass(Text.class);
        job.setOutputValueClass(IntWritable.class);
        FileInputFormat.addInputPath(job, new Path(args[0]));
        FileOutputFormat.setOutputPath(job, new Path(args[1]));
        System.exit(job.waitForCompletion(true) ? 0 : 1);
    }
}`,
      },
    ],
    lineByLineExplanation: [
      'Lowercasing before `startsWith("a")` matches both "Alice" and "ankit" while preserving original casing in output.',
      'To merge "Alice" and "alice" into one count, emit `new Text(lower)` instead of `new Text(token)`.',
    ],
    expectedOutput: `Alice\t1
Amanda\t1
aditi\t1
ankit\t1
arjun\t1`,
    commonMistakes: ['Forgetting case sensitivity—ASCII sorting places uppercase "Alice"/"Amanda" BEFORE lowercase "aditi".'],
    alternativeApproach: 'If the question requires strictly lowercase `a`, remove `.toLowerCase()` and state the assumption clearly.',
    vivaQuestions: [
      { q: 'Why did Alice appear before aditi in Hadoop output?', a: 'Default Text comparison uses UTF-8/ASCII order where uppercase A (65) precedes lowercase a (97).' },
    ],
    coMappings: ['CO2', 'CO4'],
  },
  {
    id: 'pyq-a-q9',
    paperSet: 'Set A',
    questionNumber: 'Q9',
    title: 'Hive — Internal Table (Tab-Separated) & Row-Level Delete Caveat',
    unitId: 'unit-4',
    technology: 'Hive',
    difficulty: 'Advanced',
    kind: 'Query & Design',
    codeLanguages: ['hiveql'],
    originalQuestion:
      'Use a tab-separated dataset with columns Name, City, Street, and Temp to perform the following Hive operations:',
    subparts: [
      '1. Create an internal table and load data.',
      '2. Print distinct cities and their count.',
      '3. Print names starting with K.',
      '4. Print temperature values for all cities.',
      '5. Delete the row corresponding to Regent Street.',
    ],
    inputDataset: {
      label: 'weather.tsv',
      content: `Karan\\tLondon\\tRegent Street\\t14.5
Kabir\\tDelhi\\tConnaught Place\\t31.2
Meera\\tLondon\\tOxford Street\\t15.0
Anita\\tMumbai\\tMarine Drive\\t29.8`,
    },
    conceptsTested: ['Internal tables', 'Tab delimiter (\\t)', 'DISTINCT & COUNT', 'LIKE', 'ACID DELETE vs INSERT OVERWRITE'],
    prerequisites: ['Apache Hive 3.x (note ACID settings for DELETE)'],
    hints: [
      'Standard Hive TEXTFILE tables do NOT allow `DELETE FROM ... WHERE`! Provide both the ACID ORC requirement AND the universal `INSERT OVERWRITE` alternative.',
    ],
    solutionSteps: [
      'Create internal table with `FIELDS TERMINATED BY \'\\t\'`.',
      'Load `weather.tsv`.',
      'Run `SELECT DISTINCT city`, `COUNT(DISTINCT city)`, `LIKE \'K%\'`, and `SELECT city, temp`.',
      'Delete Regent Street safely via either ACID ORC table OR `INSERT OVERWRITE` reconstruction.',
    ],
    codeBlocks: [
      {
        id: 'pyq-a-q9-hql',
        filename: 'set_a_q9_internal_table.hql',
        language: 'hiveql',
        versionNote: 'Row-level DELETE in Hive requires ORC format + transactional=true + ACID concurrency settings.',
        code: `-- 1. Create internal table (tab-separated) and load data
CREATE TABLE weather_info (
  name STRING,
  city STRING,
  street STRING,
  temp DOUBLE
)
ROW FORMAT DELIMITED
FIELDS TERMINATED BY '\\t'
STORED AS TEXTFILE;

LOAD DATA LOCAL INPATH '/home/student/weather.tsv' INTO TABLE weather_info;

-- 2. Distinct cities and their count
SELECT DISTINCT city FROM weather_info;
SELECT COUNT(DISTINCT city) AS distinct_city_count FROM weather_info;

-- 3. Names starting with K
SELECT name FROM weather_info WHERE name LIKE 'K%';

-- 4. Temperature values for all cities
SELECT city, temp FROM weather_info;

-- 5A. UNIVERSAL NON-ACID ALTERNATIVE (works on plain TEXTFILE tables!)
INSERT OVERWRITE TABLE weather_info
SELECT name, city, street, temp
FROM weather_info
WHERE street <> 'Regent Street';

-- 5B. ACID TRANSACTIONAL DELETE (requires ORC + transactional=true)
-- SET hive.support.concurrency=true;
-- SET hive.txn.manager=org.apache.hadoop.hive.ql.lockmgr.DbTxnManager;
-- CREATE TABLE weather_acid (name STRING, city STRING, street STRING, temp DOUBLE)
--   STORED AS ORC TBLPROPERTIES ('transactional'='true');
-- INSERT INTO TABLE weather_acid SELECT * FROM weather_info;
-- DELETE FROM weather_acid WHERE street = 'Regent Street';`,
      },
    ],
    lineByLineExplanation: [
      'FIELDS TERMINATED BY \'\\t\' parses tab-separated files correctly.',
      'INSERT OVERWRITE filters out Regent Street and atomically replaces table contents on non-ACID tables.',
      'ACID DELETE is valid only on transactional ORC tables with DbTxnManager enabled.',
    ],
    expectedOutput: `Distinct cities: Delhi, London, Mumbai (count = 3)
Names starting with K: Karan, Kabir
After removing Regent Street: 3 rows remain (Kabir, Meera, Anita).`,
    commonMistakes: ['Writing `DELETE FROM weather_info WHERE street = \'Regent Street\';` on a plain TEXTFILE table—throws SemanticException!'],
    vivaQuestions: [
      { q: 'Why does plain Hive disallow DELETE FROM?', a: 'HDFS files are immutable/append-only; row-level deletes require ACID ORC delta files and a transaction manager.' },
    ],
    coMappings: ['CO5'],
  },
  {
    id: 'pyq-a-q10',
    paperSet: 'Set A',
    questionNumber: 'Q10',
    title: 'HDFS — finalexam Directory, Read-Only, Replication & Move to evaluation',
    unitId: 'unit-2',
    technology: 'HDFS',
    difficulty: 'Basic',
    kind: 'Practical',
    codeLanguages: ['hdfs'],
    originalQuestion: 'Execute the following HDFS operations:',
    subparts: [
      '1. Create finalexam in HDFS with read-only permission for everyone.',
      '2. Create empty file F1.',
      '3. Change F1 replication factor to 2.',
      '4. Create evaluation and transfer F1 from finalexam into evaluation.',
      '5. Remove F1 from its original directory.',
    ],
    conceptsTested: ['HDFS permissions', 'touchz', 'setrep', 'mv vs cp + rm'],
    prerequisites: ['HDFS running'],
    hints: [
      'Watch out for a classic permission trap: if you lock /finalexam to 444 BEFORE creating F1, even the owner cannot create F1 inside it unless they temporarily have write/execute permission (or use chmod 555/444 after creating F1)!',
      'Also explain clearly: `-mv` ALREADY removes F1 from the source directory, whereas `-cp` followed by `-rm` performs transfer + explicit delete separately.',
    ],
    solutionSteps: [
      'Create `/finalexam` and create empty file `/finalexam/F1`.',
      'Set replication factor of `/finalexam/F1` to 2.',
      'Create `/evaluation`.',
      'Transfer F1 using `-cp` followed by `-rm` (to satisfy step 4 & 5 explicitly) OR note `-mv` performs both atomically.',
      'Apply read-only permissions `444` (or `555` for traversing a directory) on `/finalexam`.',
    ],
    codeBlocks: [
      {
        id: 'pyq-a-q10-hdfs',
        filename: 'set_a_q10_finalexam.sh',
        language: 'hdfs',
        code: `# 1. Create finalexam directory
hdfs dfs -mkdir /finalexam

# 2. Create empty file F1 inside finalexam (must be done while writable)
hdfs dfs -touchz /finalexam/F1

# 3. Change F1 replication factor to 2
hdfs dfs -setrep 2 /finalexam/F1

# 4. Create evaluation and transfer F1 from finalexam to evaluation
hdfs dfs -mkdir /evaluation
hdfs dfs -cp /finalexam/F1 /evaluation/

# 5. Remove F1 from its original directory
hdfs dfs -rm /finalexam/F1

# Set read-only permission for everyone on finalexam (r--r--r-- = 444; note directories normally need +x = 555 to enter/list)
hdfs dfs -chmod 444 /finalexam

# Note: Steps 4 (transfer) + 5 (remove original) together are equivalent to a single atomic move:
# hdfs dfs -mv /finalexam/F1 /evaluation/`,
      },
    ],
    lineByLineExplanation: [
      'Creating F1 BEFORE locking /finalexam to 444 avoids AccessControlException (non-superusers cannot write into a 444 directory).',
      'In Unix/HDFS, a directory usually needs execute (x) bit (555 = r-xr-xr-x) to inspect files inside it; 444 strictly matches "read-only" (r--r--r--).',
      '-mv relocates atomically and deletes the source entry immediately; -cp + -rm copies first and removes original as a separate step.',
    ],
    expectedOutput: `Replication 2 set: /finalexam/F1
Deleted /finalexam/F1
(/evaluation/F1 now exists with replication target 2)`,
    commonMistakes: [
      'Running `hdfs dfs -chmod 444 /finalexam` first and then hitting Permission denied on `-touchz`.',
      'Running `-mv` and then `-rm /finalexam/F1` expecting it to still exist (throws No such file or directory!).',
    ],
    vivaQuestions: [
      { q: 'Does hdfs dfs -mv preserve replication factor?', a: 'Yes, moving only updates NameNode namespace metadata—no data blocks are copied.' },
    ],
    coMappings: ['CO1', 'CO4'],
  },
];
