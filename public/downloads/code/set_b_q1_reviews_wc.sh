# a) Create directory named Library in HDFS
hdfs dfs -mkdir /Library

# b) Copy Reviews.txt into Library
hdfs dfs -put Reviews.txt /Library/

# c) Verify that it exists (-e) and is a regular file (-f), not a directory
hdfs dfs -test -e /Library/Reviews.txt && echo "Exists: YES"
hdfs dfs -test -f /Library/Reviews.txt && echo "Is regular file: YES"
hdfs dfs -test -d /Library/Reviews.txt || echo "Is directory: NO"

# d) Execute Hadoop MapReduce Word Count (Count_output MUST NOT exist beforehand!)
hadoop jar $HADOOP_HOME/share/hadoop/mapreduce/hadoop-mapreduce-examples-3.3.6.jar \
  wordcount /Library/Reviews.txt /Count_output

# e) Display the generated output
hdfs dfs -cat /Count_output/part-r-00000