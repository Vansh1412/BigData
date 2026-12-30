mkdir -p cls
javac -classpath "$(hadoop classpath)" -d cls PrimeNonPrimeSumMR.java
jar -cvf primesum.jar -C cls/ .
hdfs dfs -mkdir -p /prime_in
hdfs dfs -put numbers.txt /prime_in/
hadoop jar primesum.jar PrimeNonPrimeSumMR /prime_in /prime_out
hdfs dfs -cat /prime_out/part-r-00000