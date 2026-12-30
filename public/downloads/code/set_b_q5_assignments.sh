# a) Create Assignments directory
hdfs dfs -mkdir /Assignments

# b) Copy Task.txt into Assignments
hdfs dfs -put Task.txt /Assignments/

# c) Create empty CA.txt
hdfs dfs -touchz /Assignments/CA.txt

# d) Insert content into CA.txt from local file ca_content.txt
hdfs dfs -appendToFile ca_content.txt /Assignments/CA.txt

# e) Display Task.txt and CA.txt
hdfs dfs -cat /Assignments/Task.txt /Assignments/CA.txt

# f) Merge files into local merged_Assignments.txt
hdfs dfs -getmerge /Assignments merged_Assignments.txt

# g) Change Task.txt owner to Faculty
hdfs dfs -chown Faculty /Assignments/Task.txt

# h) Create Exam directory and copy CA.txt into it
hdfs dfs -mkdir /Exam
hdfs dfs -cp /Assignments/CA.txt /Exam/

# i) Verify Exam is a directory (0 = yes)
hdfs dfs -test -d /Exam && echo "Exam is a directory"

# j) Display total size of Exam (summary, human-readable)
hdfs dfs -du -s -h /Exam