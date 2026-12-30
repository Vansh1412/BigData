# 1. Start Hadoop & verify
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
hdfs dfs -rmdir /TempDir