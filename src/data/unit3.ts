import type { UnitData } from '../types/course';

export const UNIT_3: UnitData = {
  id: 'unit-3',
  roman: 'III',
  number: 3,
  title: 'MapReduce and YARN',
  shortTitle: 'MapReduce & YARN',
  description:
    'Complete 10-chapter Java MapReduce & YARN textbook: Java foundations & Writable classes, dedicated Mapper, Reducer, and Driver chapters, all five programs (Word Count, Sum of Even Numbers, Palindrome, Factorial, Armstrong Number) clearly separating standalone Java vs MapReduce, and the full YARN model.',
  officialTopics: [
    'Java code for Mapper class',
    'Java code for Reducer class',
    'Program Driver',
    'YARN Model',
    'Java Word Count',
    'Sum of Even Numbers',
    'Palindrome',
    'Factorial',
    'Armstrong Number',
  ],
  coMappings: ['CO2', 'CO4', 'CO5'],
  versionAssumption: 'Hadoop 3.3.6 MapReduce API (`org.apache.hadoop.mapreduce.*`) with OpenJDK 8/11',
  chapters: [
    {
      id: 'u3-ch1',
      unitId: 'unit-3',
      number: 1,
      title: 'Java Foundations for MapReduce',
      summary:
        'Essential Java building blocks—packages, imports, classes, generics, key-value pairs—and Hadoop’s compact Writable serialization classes.',
      estimatedMinutes: 12,
      coMappings: ['CO2', 'CO5'],
      officialTopic: 'Java foundations & Writable classes',
      steps: [
        {
          id: 'u3c1-simple',
          type: 'simple',
          title: '1. Why Hadoop Replaces Standard Java Types with Writables',
          paragraphs: [
            'During **Shuffle & Sort**, Hadoop serializes millions of `(key, value)` pairs to local disk and streams them across the cluster network. Standard Java `Serializable` attaches heavy class metadata and object graphs.',
            'Hadoop’s **`Writable`** (values) and **`WritableComparable`** (sortable keys) use compact binary streams optimized specifically for fast distributed sorting and low Garbage Collection overhead.',
          ],
        },
        {
          id: 'u3c1-writables',
          type: 'table',
          title: '2. Core Hadoop Writable Classes',
          table: {
            caption: 'Java Primitive / Wrapper vs. Hadoop MapReduce Writable',
            headers: ['Java Type', 'Hadoop Writable Class', 'Primary MapReduce Use', 'Example'],
            rows: [
              ['`int`', '**`IntWritable`**', 'Word counts, sums, integer records', '`new IntWritable(1)`'],
              ['`long`', '**`LongWritable`**', 'Byte offsets (`KEYIN`), large sums', '`new LongWritable(120L)`'],
              ['`String`', '**`Text`**', 'Lines, words, labels (UTF-8)', '`new Text("hadoop")`'],
              ['`boolean`', '**`BooleanWritable`**', 'True/false flags', '`new BooleanWritable(true)`'],
              ['`double`', '**`DoubleWritable`**', 'Averages, temperatures, scores', '`new DoubleWritable(88.5)`'],
              ['`void`', '**`NullWritable`**', 'Suppress empty key or value output', '`NullWritable.get()`'],
            ],
          },
        },
        {
          id: 'u3c1-java',
          type: 'list',
          title: '3. Java Features Used in Every MapReduce Program',
          bullets: [
            '**Packages & Imports:** `org.apache.hadoop.io.*` (Writables), `org.apache.hadoop.mapreduce.*` (`Mapper`, `Reducer`, `Job`), `org.apache.hadoop.conf.Configuration`, and `org.apache.hadoop.fs.Path`.',
            '**Generics:** `Mapper<K1, V1, K2, V2>` catches type mismatches at compile time instead of crashing mid-cluster.',
            '**Methods & Objects:** Override `map(key, value, context)` and `reduce(key, values, context)`.',
            '**Object Reuse:** Declare `static final IntWritable ONE = new IntWritable(1);` outside the loop so millions of temporary heap objects are not created.',
          ],
        },
      ],
    },
    {
      id: 'u3-ch2',
      unitId: 'unit-3',
      number: 2,
      title: 'The Mapper Class',
      summary:
        'Understand Mapper input/output generic types, the `map()` method, the `Context` object, and optional `setup()`/`cleanup()` lifecycle hooks.',
      estimatedMinutes: 10,
      coMappings: ['CO2', 'CO5'],
      officialTopic: 'Java code for Mapper class',
      steps: [
        {
          id: 'u3c2-anatomy',
          type: 'list',
          title: '1. Four Generic Type Parameters of Mapper',
          bullets: [
            '**`KEYIN` (`LongWritable`):** Byte offset of the current line from start of the HDFS file.',
            '**`VALUEIN` (`Text`):** Complete text contents of one input line.',
            '**`KEYOUT` (`Text` / custom):** Intermediate key written to Shuffle & Sort.',
            '**`VALUEOUT` (`IntWritable` / custom):** Intermediate value emitted via **`context.write(key, value)`**.',
          ],
        },
        {
          id: 'u3c2-code',
          type: 'code',
          title: '2. General Mapper Class Structure',
          code: {
            id: 'u3-mapper-template',
            filename: 'MyMapper.java',
            language: 'java',
            code: `import java.io.IOException;
import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.LongWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Mapper;

public class MyMapper extends Mapper<LongWritable, Text, Text, IntWritable> {
    @Override
    protected void map(LongWritable key, Text value, Context context)
            throws IOException, InterruptedException {
        String line = value.toString();
        // Transform line into intermediate (K2, V2) pairs:
        // context.write(new Text(token), new IntWritable(1));
    }
}`,
            explanation: [
              'Throws `IOException` and `InterruptedException` because `context.write()` performs buffered disk/network I/O.',
              'Optional `setup(Context)` runs ONCE before all records; `cleanup(Context)` runs ONCE after the last record.',
            ],
          },
        },
      ],
    },
    {
      id: 'u3-ch3',
      unitId: 'unit-3',
      number: 3,
      title: 'The Reducer Class',
      summary:
        'Understand how grouped keys arrive as `(K2, Iterable<V2>)`, how aggregation works, and why the Iterable stream is single-pass.',
      estimatedMinutes: 10,
      coMappings: ['CO2', 'CO5'],
      officialTopic: 'Java code for Reducer class',
      steps: [
        {
          id: 'u3c3-explain',
          type: 'list',
          title: '1. How the Reducer Receives Data',
          bullets: [
            '**Called Once per Unique Key:** After Shuffle & Sort, Hadoop invokes `reduce()` exactly once for every distinct intermediate key `K2`.',
            '**`Iterable<V2>` Is Single-Pass:** Values stream lazily from sorted buffers—iterating a second time yields zero elements!',
            '**Unboxing Values:** Use `val.get()` to convert `IntWritable` into primitive Java `int` before summing.',
          ],
        },
        {
          id: 'u3c3-code',
          type: 'code',
          title: '2. General Reducer Class Structure',
          code: {
            id: 'u3-reducer-template',
            filename: 'MyReducer.java',
            language: 'java',
            code: `import java.io.IOException;
import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Reducer;

public class MyReducer extends Reducer<Text, IntWritable, Text, IntWritable> {
    @Override
    protected void reduce(Text key, Iterable<IntWritable> values, Context context)
            throws IOException, InterruptedException {
        int sum = 0;
        for (IntWritable val : values) {
            sum += val.get();
        }
        context.write(key, new IntWritable(sum));
    }
}`,
          },
        },
      ],
    },
    {
      id: 'u3-ch4',
      unitId: 'unit-3',
      number: 4,
      title: 'The Program Driver Class',
      summary:
        'Wire together Configuration, Job, Mapper, Combiner, Reducer, Map output types vs Final output types, input/output HDFS paths, and job submission.',
      estimatedMinutes: 10,
      coMappings: ['CO2', 'CO5'],
      officialTopic: 'Program Driver',
      steps: [
        {
          id: 'u3c4-code',
          type: 'code',
          title: '1. Complete Driver Template',
          code: {
            id: 'u3-driver-template',
            filename: 'MyDriver.java',
            language: 'java',
            code: `import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.fs.Path;
import org.apache.hadoop.io.IntWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Job;
import org.apache.hadoop.mapreduce.lib.input.FileInputFormat;
import org.apache.hadoop.mapreduce.lib.output.FileOutputFormat;

public class MyDriver {
    public static void main(String[] args) throws Exception {
        Configuration conf = new Configuration();
        Job job = Job.getInstance(conf, "INT312 MapReduce Job");

        job.setJarByClass(MyDriver.class);
        job.setMapperClass(MyMapper.class);
        job.setReducerClass(MyReducer.class);

        // Required whenever Map output types DIFFER from Final output types:
        job.setMapOutputKeyClass(Text.class);
        job.setMapOutputValueClass(IntWritable.class);

        // Final output key/value types:
        job.setOutputKeyClass(Text.class);
        job.setOutputValueClass(IntWritable.class);

        FileInputFormat.addInputPath(job, new Path(args[0]));
        FileOutputFormat.setOutputPath(job, new Path(args[1]));

        System.exit(job.waitForCompletion(true) ? 0 : 1);
    }
}`,
            explanation: [
              '`setJarByClass()` tells YARN which JAR file to distribute across worker NodeManagers.',
              '`waitForCompletion(true)` submits the job, logs verbose Map/Reduce progress, and returns `true` on success.',
              'For pure filtering jobs without aggregation, you can skip Reducers via `job.setNumReduceTasks(0);` (writes `part-m-00000`).',
            ],
          },
        },
      ],
    },
    {
      id: 'u3-ch5',
      unitId: 'unit-3',
      number: 5,
      title: 'Word Count Using Java MapReduce',
      summary:
        'Full production-style multi-file Java implementation (`WordMapper.java`, `WordReducer.java`, `WordCountDriver.java`), compile/JAR/execute commands, and expected output.',
      estimatedMinutes: 14,
      coMappings: ['CO5'],
      officialTopic: 'Java Word Count',
      steps: [
        {
          id: 'u3c5-mapper',
          type: 'code',
          title: '1. WordMapper.java',
          code: {
            id: 'u3-wc-mapper',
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
        },
        {
          id: 'u3c5-reducer',
          type: 'code',
          title: '2. WordReducer.java',
          code: {
            id: 'u3-wc-reducer',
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
        },
        {
          id: 'u3c5-driver',
          type: 'code',
          title: '3. WordCountDriver.java',
          code: {
            id: 'u3-wc-driver',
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
        if (args.length != 2) {
            System.err.println("Usage: WordCountDriver <input> <output>");
            System.exit(2);
        }
        Job job = Job.getInstance(new Configuration(), "INT312 Java Word Count");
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
        },
        {
          id: 'u3c5-build',
          type: 'code',
          title: '4. Compile, Build JAR, Run & Inspect Output',
          code: {
            id: 'u3-wc-build',
            filename: 'build_run_wordcount.sh',
            language: 'bash',
            code: `mkdir -p wc_classes
javac -classpath "$(hadoop classpath)" -d wc_classes \\
  WordMapper.java WordReducer.java WordCountDriver.java
jar -cvf wordcount.jar -C wc_classes/ .
hdfs dfs -mkdir -p /wc_java_in
hdfs dfs -put input.txt /wc_java_in/
hadoop jar wordcount.jar WordCountDriver /wc_java_in /wc_java_out
hdfs dfs -cat /wc_java_out/part-r-00000`,
            expectedOutput: `# Input: "hello hadoop hello big data"
big\t1
data\t1
hadoop\t1
hello\t2`,
          },
        },
      ],
    },
    {
      id: 'u3-ch6',
      unitId: 'unit-3',
      number: 6,
      title: 'Sum of Even Numbers (MapReduce)',
      summary:
        'Filter even integers inside the Mapper, group them under a shared key, pre-sum locally with a Combiner, and emit the exact total.',
      estimatedMinutes: 10,
      coMappings: ['CO5'],
      officialTopic: 'Sum of Even Numbers',
      steps: [
        {
          id: 'u3c6-trace',
          type: 'table',
          title: '1. Data-Flow Trace Table',
          table: {
            caption: 'Input: 3 4 7 10 12 15 8',
            headers: ['Phase', 'Key-Value Output'],
            rows: [
              ['Mapper Output', '`("EVEN_SUM", 4), ("EVEN_SUM", 10), ("EVEN_SUM", 12), ("EVEN_SUM", 8)` (odd numbers ignored)'],
              ['Shuffle & Sort', '`("EVEN_SUM", [4, 10, 12, 8])`'],
              ['Reducer Output', '`EVEN_SUM\t34`'],
            ],
          },
        },
        {
          id: 'u3c6-code',
          type: 'code',
          title: '2. Complete SumEvenMR.java',
          code: {
            id: 'u3-sum-even',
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
                if (num % 2 == 0) {
                    context.write(EVEN_KEY, new IntWritable(num));
                }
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
            expectedOutput: `EVEN_SUM\t34`,
          },
        },
      ],
    },
    {
      id: 'u3-ch7',
      unitId: 'unit-3',
      number: 7,
      title: 'Palindrome Check (Standalone Java vs. MapReduce)',
      summary:
        'A palindrome reads identically forwards and backwards. Study both the beginner standalone Java function and the distributed MapReduce record processor.',
      estimatedMinutes: 10,
      coMappings: ['CO5'],
      officialTopic: 'Palindrome',
      steps: [
        {
          id: 'u3c7-java',
          type: 'code',
          title: '1. Standalone Beginner Java Program (NOT MapReduce)',
          code: {
            id: 'u3-pal-java',
            filename: 'PalindromeCheck.java',
            language: 'java',
            code: `public class PalindromeCheck {
    public static boolean isPalindrome(String input) {
        String clean = input.trim().toLowerCase();
        String reversed = new StringBuilder(clean).reverse().toString();
        return clean.equals(reversed);
    }

    public static void main(String[] args) {
        String[] samples = {"madam", "121", "hadoop", "level"};
        for (String s : samples) {
            System.out.println(s + " -> " + (isPalindrome(s) ? "Palindrome" : "Not Palindrome"));
        }
    }
}`,
            expectedOutput: `madam -> Palindrome
121 -> Palindrome
hadoop -> Not Palindrome
level -> Palindrome`,
          },
        },
        {
          id: 'u3c7-mr',
          type: 'code',
          title: '2. Distributed MapReduce Program (PalindromeMR.java)',
          code: {
            id: 'u3-pal-mr',
            filename: 'PalindromeMR.java',
            language: 'java',
            code: `import java.io.IOException;
import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.fs.Path;
import org.apache.hadoop.io.LongWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Job;
import org.apache.hadoop.mapreduce.Mapper;
import org.apache.hadoop.mapreduce.Reducer;
import org.apache.hadoop.mapreduce.lib.input.FileInputFormat;
import org.apache.hadoop.mapreduce.lib.output.FileOutputFormat;

public class PalindromeMR {
    public static class PalMapper extends Mapper<LongWritable, Text, Text, Text> {
        @Override
        protected void map(LongWritable key, Text value, Context context)
                throws IOException, InterruptedException {
            for (String token : value.toString().trim().split("\\\\s+")) {
                if (token.isEmpty()) continue;
                String clean = token.toLowerCase();
                String rev = new StringBuilder(clean).reverse().toString();
                context.write(new Text(token), new Text(clean.equals(rev) ? "PALINDROME" : "NOT_PALINDROME"));
            }
        }
    }

    public static class PalReducer extends Reducer<Text, Text, Text, Text> {
        @Override
        protected void reduce(Text key, Iterable<Text> values, Context context)
                throws IOException, InterruptedException {
            context.write(key, values.iterator().next());
        }
    }

    public static void main(String[] args) throws Exception {
        Job job = Job.getInstance(new Configuration(), "Palindrome Check MR");
        job.setJarByClass(PalindromeMR.class);
        job.setMapperClass(PalMapper.class);
        job.setReducerClass(PalReducer.class);
        job.setOutputKeyClass(Text.class);
        job.setOutputValueClass(Text.class);
        FileInputFormat.addInputPath(job, new Path(args[0]));
        FileOutputFormat.setOutputPath(job, new Path(args[1]));
        System.exit(job.waitForCompletion(true) ? 0 : 1);
    }
}`,
            expectedOutput: `121\tPALINDROME
hadoop\tNOT_PALINDROME
level\tPALINDROME
madam\tPALINDROME`,
          },
        },
      ],
    },
    {
      id: 'u3-ch8',
      unitId: 'unit-3',
      number: 8,
      title: 'Factorial (Overflow Handling & MapReduce)',
      summary:
        'Master factorial math, integer overflow limits (13! and 21!), standalone Java logic, and BigInteger MapReduce batch processing.',
      estimatedMinutes: 10,
      coMappings: ['CO5'],
      officialTopic: 'Factorial',
      steps: [
        {
          id: 'u3c8-math',
          type: 'math',
          title: '1. Mathematical Definition & Overflow Limits',
          math: {
            latex: 'n! = n \\times (n-1) \\times \\dots \\times 2 \\times 1, \\qquad 0! = 1',
            label: 'Java Overflow Warning',
            explanation: 'Java 32-bit `int` overflows at **13!**. Java 64-bit `long` overflows at **21!**. Use `java.math.BigInteger` for arbitrary precision.',
          },
        },
        {
          id: 'u3c8-table',
          type: 'table',
          title: '2. Safe Data Type Selection',
          table: {
            headers: ['Range of n', 'Safe Java Type', 'Why'],
            rows: [
              ['`0 <= n <= 12`', '`int`', '`12! = 479,001,600` (fits inside 2.14B)'],
              ['`13 <= n <= 20`', '`long`', '`20! = 2,432,902,008,176,640,000` (fits inside 9.22 × 10¹⁸)'],
              ['`n >= 21`', '**`BigInteger`**', 'No fixed bit ceiling; prevents silent negative overflow!'],
            ],
          },
        },
        {
          id: 'u3c8-mr',
          type: 'code',
          title: '3. Complete FactorialMR.java (BigInteger MapReduce)',
          code: {
            id: 'u3-fact-mr',
            filename: 'FactorialMR.java',
            language: 'java',
            code: `import java.io.IOException;
import java.math.BigInteger;
import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.fs.Path;
import org.apache.hadoop.io.LongWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Job;
import org.apache.hadoop.mapreduce.Mapper;
import org.apache.hadoop.mapreduce.Reducer;
import org.apache.hadoop.mapreduce.lib.input.FileInputFormat;
import org.apache.hadoop.mapreduce.lib.output.FileOutputFormat;

public class FactorialMR {
    public static class FactMapper extends Mapper<LongWritable, Text, Text, Text> {
        @Override
        protected void map(LongWritable key, Text value, Context context)
                throws IOException, InterruptedException {
            for (String token : value.toString().trim().split("\\\\s+")) {
                if (token.isEmpty()) continue;
                int n = Integer.parseInt(token);
                if (n < 0) {
                    context.write(new Text(token), new Text("INVALID_NEGATIVE"));
                    continue;
                }
                BigInteger fact = BigInteger.ONE;
                for (int i = 2; i <= n; i++) fact = fact.multiply(BigInteger.valueOf(i));
                context.write(new Text(token), new Text(fact.toString()));
            }
        }
    }

    public static class FactReducer extends Reducer<Text, Text, Text, Text> {
        @Override
        protected void reduce(Text key, Iterable<Text> values, Context context)
                throws IOException, InterruptedException {
            context.write(key, values.iterator().next());
        }
    }

    public static void main(String[] args) throws Exception {
        Job job = Job.getInstance(new Configuration(), "Factorial MR");
        job.setJarByClass(FactorialMR.class);
        job.setMapperClass(FactMapper.class);
        job.setReducerClass(FactReducer.class);
        job.setOutputKeyClass(Text.class);
        job.setOutputValueClass(Text.class);
        FileInputFormat.addInputPath(job, new Path(args[0]));
        FileOutputFormat.setOutputPath(job, new Path(args[1]));
        System.exit(job.waitForCompletion(true) ? 0 : 1);
    }
}`,
            expectedOutput: `0\t1
25\t15511210043330985984000000
5\t120
7\t5040`,
          },
        },
      ],
    },
    {
      id: 'u3-ch9',
      unitId: 'unit-3',
      number: 9,
      title: 'Armstrong Number (Any Digit Length)',
      summary:
        'Check Armstrong (narcissistic) numbers properly using dynamic digit length `d`—supporting 1-digit, 3-digit, and 4-digit numbers in both standalone Java and MapReduce.',
      estimatedMinutes: 10,
      coMappings: ['CO5'],
      officialTopic: 'Armstrong Number',
      steps: [
        {
          id: 'u3c9-math',
          type: 'math',
          title: '1. Generalized Armstrong Formula',
          math: {
            latex: '\\sum_{i=1}^{d} a_i^{\\,d} = n',
            label: 'Works for Any Digit Length d',
            explanation: 'Never hard-code cubes (`d = 3`)! Use `digits = String.valueOf(n).length()` so 4-digit numbers like **1634** and **9474** work properly.',
          },
        },
        {
          id: 'u3c9-trace',
          type: 'table',
          title: '2. Worked Verification Table',
          table: {
            headers: ['Number (n)', 'Digits (d)', 'Power Sum Calculation', 'Armstrong?'],
            rows: [
              ['`153`', '3', '1³ + 5³ + 3³ = 1 + 125 + 27 = **153**', 'Yes'],
              ['`370`', '3', '3³ + 7³ + 0³ = 27 + 343 + 0 = **370**', 'Yes'],
              ['`123`', '3', '1³ + 2³ + 3³ = 1 + 8 + 27 = 36', 'No'],
              ['`1634`', '4', '1⁴ + 6⁴ + 3⁴ + 4⁴ = 1 + 1296 + 81 + 256 = **1634**', 'Yes'],
            ],
          },
        },
        {
          id: 'u3c9-mr',
          type: 'code',
          title: '3. Complete ArmstrongMR.java',
          code: {
            id: 'u3-arm-mr',
            filename: 'ArmstrongMR.java',
            language: 'java',
            code: `import java.io.IOException;
import org.apache.hadoop.conf.Configuration;
import org.apache.hadoop.fs.Path;
import org.apache.hadoop.io.LongWritable;
import org.apache.hadoop.io.Text;
import org.apache.hadoop.mapreduce.Job;
import org.apache.hadoop.mapreduce.Mapper;
import org.apache.hadoop.mapreduce.Reducer;
import org.apache.hadoop.mapreduce.lib.input.FileInputFormat;
import org.apache.hadoop.mapreduce.lib.output.FileOutputFormat;

public class ArmstrongMR {
    public static boolean isArmstrong(long n) {
        if (n < 0) return false;
        int digits = String.valueOf(n).length();
        long temp = n, sum = 0;
        while (temp > 0) {
            long d = temp % 10;
            sum += Math.round(Math.pow(d, digits));
            temp /= 10;
        }
        return sum == n;
    }

    public static class ArmMapper extends Mapper<LongWritable, Text, Text, Text> {
        @Override
        protected void map(LongWritable key, Text value, Context context)
                throws IOException, InterruptedException {
            for (String token : value.toString().trim().split("\\\\s+")) {
                if (token.isEmpty()) continue;
                long num = Long.parseLong(token);
                context.write(new Text(token), new Text(isArmstrong(num) ? "ARMSTRONG" : "NOT_ARMSTRONG"));
            }
        }
    }

    public static class ArmReducer extends Reducer<Text, Text, Text, Text> {
        @Override
        protected void reduce(Text key, Iterable<Text> values, Context context)
                throws IOException, InterruptedException {
            context.write(key, values.iterator().next());
        }
    }

    public static void main(String[] args) throws Exception {
        Job job = Job.getInstance(new Configuration(), "Armstrong Number MR");
        job.setJarByClass(ArmstrongMR.class);
        job.setMapperClass(ArmMapper.class);
        job.setReducerClass(ArmReducer.class);
        job.setOutputKeyClass(Text.class);
        job.setOutputValueClass(Text.class);
        FileInputFormat.addInputPath(job, new Path(args[0]));
        FileOutputFormat.setOutputPath(job, new Path(args[1]));
        System.exit(job.waitForCompletion(true) ? 0 : 1);
    }
}`,
            expectedOutput: `123\tNOT_ARMSTRONG
153\tARMSTRONG
1634\tARMSTRONG
370\tARMSTRONG`,
          },
        },
      ],
    },
    {
      id: 'u3-ch10',
      unitId: 'unit-3',
      number: 10,
      title: 'YARN Model (Yet Another Resource Negotiator)',
      summary:
        'Master ResourceManager, NodeManager, ApplicationMaster, Containers, schedulers (FIFO, Capacity, Fair), step-by-step submission flow, and MRv1 vs YARN.',
      estimatedMinutes: 14,
      coMappings: ['CO2', 'CO4'],
      officialTopic: 'YARN Model',
      steps: [
        {
          id: 'u3c10-diagram',
          type: 'diagram',
          title: '1. YARN Application Execution Workflow',
          diagramId: 'yarn-workflow',
        },
        {
          id: 'u3c10-components',
          type: 'list',
          title: '2. Core YARN Components',
          bullets: [
            '**ResourceManager (RM):** Master daemon split into **(a) Scheduler** (allocates containers; does NOT monitor tasks) and **(b) ApplicationsManager** (accepts jobs, launches & restarts failed ApplicationMasters).',
            '**NodeManager (NM):** Per-node worker agent launching Containers, tracking CPU/RAM usage, and sending heartbeats to RM.',
            '**ApplicationMaster (AM):** One per submitted job; negotiates task containers from RM and handles task retries.',
            '**Container:** Isolated slice of node resources (e.g., `2 GB RAM, 1 vCore`).',
          ],
        },
        {
          id: 'u3c10-sched',
          type: 'table',
          title: '3. YARN Schedulers Comparison',
          table: {
            headers: ['Scheduler', 'Allocation Policy', 'Best Use Case'],
            rows: [
              ['**FIFO**', 'Single queue; strictly arrival order.', 'Small single-user dev clusters'],
              ['**Capacity**', 'Hierarchical queues with guaranteed % share + elasticity.', 'Multi-tenant enterprises (**default in Hadoop 3**)'],
              ['**Fair**', 'Dynamically gives active jobs equal share over time.', 'Mixed short interactive + long batch jobs'],
            ],
          },
        },
        {
          id: 'u3c10-v1v2',
          type: 'table',
          title: '4. MapReduce v1 vs. YARN (MapReduce v2)',
          table: {
            headers: ['Dimension', 'MRv1 (Hadoop 1.x)', 'YARN / MRv2 (Hadoop 2.x / 3.x)'],
            rows: [
              ['Master', 'Single **JobTracker**', '**ResourceManager** + per-job **ApplicationMaster**'],
              ['Worker Model', 'Fixed Map/Reduce slots (**TaskTracker**)', 'Dynamic **Containers** (**NodeManager**)'],
              ['Max Scale', '~4,000 nodes', '10,000+ nodes'],
              ['Engines Supported', 'MapReduce only', 'MapReduce, Spark, Tez, Flink, etc.'],
              ['Failure Blast Radius', 'JobTracker crash killed ALL jobs', 'AM crash affects ONLY one job'],
            ],
          },
        },
      ],
    },
  ],
};
