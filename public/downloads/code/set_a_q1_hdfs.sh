# a) Create directory named DIR1 in HDFS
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
# Alternative: hdfs dfs -copyToLocal /DIR1/sample.txt ~/Desktop/