hdfs dfs -mkdir -p /wc_in
hdfs dfs -put wc_input.txt /wc_in/
hadoop jar $HADOOP_HOME/share/hadoop/mapreduce/hadoop-mapreduce-examples-3.3.6.jar \
  wordcount /wc_in /wc_out
hdfs dfs -ls /wc_out
hdfs dfs -cat /wc_out/part-r-00000