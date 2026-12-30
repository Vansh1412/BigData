CREATE DATABASE IF NOT EXISTS int312_lab;
USE int312_lab;

CREATE TABLE student_marks (
  roll_no INT, name STRING, subject STRING, marks INT, section STRING
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

LOAD DATA LOCAL INPATH '/home/student/partition.txt' INTO TABLE student_marks;

CREATE TABLE part_student_marks (
  roll_no INT, name STRING, subject STRING, marks INT
)
PARTITIONED BY (section STRING)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- Static partition
INSERT INTO TABLE part_student_marks PARTITION (section='A')
SELECT roll_no, name, subject, marks FROM student_marks WHERE section='A';

-- Dynamic partition
SET hive.exec.dynamic.partition=true;
SET hive.exec.dynamic.partition.mode=nonstrict;

INSERT OVERWRITE TABLE part_student_marks PARTITION (section)
SELECT roll_no, name, subject, marks, section FROM student_marks;

SHOW PARTITIONS part_student_marks;
SELECT * FROM part_student_marks WHERE section='B';