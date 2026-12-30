# Compile & run Word Count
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
hdfs dfs -cat /even_out/part-r-00000