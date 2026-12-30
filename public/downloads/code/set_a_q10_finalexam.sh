# 1. Create finalexam directory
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
# hdfs dfs -mv /finalexam/F1 /evaluation/