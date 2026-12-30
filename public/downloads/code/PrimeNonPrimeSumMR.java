import java.io.IOException;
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
            for (String token : value.toString().trim().split("\\s+")) {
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
}