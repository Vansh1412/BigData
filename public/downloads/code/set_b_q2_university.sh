# a) Create University directory
hdfs dfs -mkdir /University

# b) Copy Students.txt into University
hdfs dfs -copyFromLocal Students.txt /University/

# c) Create empty Courses.txt file
hdfs dfs -touchz /University/Courses.txt

# d) Insert data from local details.txt into Courses.txt
hdfs dfs -appendToFile details.txt /University/Courses.txt

# e) Display Courses.txt data
hdfs dfs -cat /University/Courses.txt

# f) Display first 1 KB of Courses.txt
hdfs dfs -head /University/Courses.txt

# g) Merge all files from University into local mergedata.txt
hdfs dfs -getmerge /University mergedata.txt

# h) Change Students.txt permission to rwxr-xrw-
# Owner: rwx = 4+2+1 = 7 | Group: r-x = 4+0+1 = 5 | Others: rw- = 4+2+0 = 6 => 756
hdfs dfs -chmod 756 /University/Students.txt

# i) Display total files, directories and size
hdfs dfs -count /University

# j) Change group of University to admin
hdfs dfs -chgrp admin /University

# k) Check whether Students.txt is empty (0 = empty, 1 = non-empty)
hdfs dfs -test -z /University/Students.txt
echo $?