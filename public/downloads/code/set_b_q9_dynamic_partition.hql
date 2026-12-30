-- a) Create staging table
CREATE TABLE student_marks (
  roll_no INT,
  name STRING,
  subject STRING,
  marks INT,
  section STRING
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- b) Load >= 10 rows from local partition.txt
LOAD DATA LOCAL INPATH '/home/student/partition.txt' INTO TABLE student_marks;

-- c) Create partitioned table (section NOT duplicated in main column list)
CREATE TABLE part_student_marks (
  roll_no INT,
  name STRING,
  subject STRING,
  marks INT
)
PARTITIONED BY (section STRING)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- d) Enable dynamic partitioning and insert
SET hive.exec.dynamic.partition=true;
SET hive.exec.dynamic.partition.mode=nonstrict;

INSERT OVERWRITE TABLE part_student_marks PARTITION (section)
SELECT roll_no, name, subject, marks, section FROM student_marks;

-- Verification
SHOW PARTITIONS part_student_marks;
SELECT section, COUNT(*) AS students FROM part_student_marks GROUP BY section;