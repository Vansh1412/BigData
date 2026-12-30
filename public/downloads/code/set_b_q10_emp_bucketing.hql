SET hive.enforce.bucketing=true;

-- a) Create staging table
CREATE TABLE employee_data (
  emp_id INT,
  emp_name STRING,
  department STRING,
  salary DOUBLE,
  joining_date STRING
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- b) Load >= 10 records from empinput.txt
LOAD DATA LOCAL INPATH '/home/student/empinput.txt' INTO TABLE employee_data;

-- c) Create bucketed table (4 buckets by emp_id)
CREATE TABLE emp_bucket (
  emp_id INT,
  emp_name STRING,
  department STRING,
  salary DOUBLE,
  joining_date STRING
)
CLUSTERED BY (emp_id) INTO 4 BUCKETS
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

-- d) Insert data via INSERT ... SELECT
INSERT OVERWRITE TABLE emp_bucket
SELECT emp_id, emp_name, department, salary, joining_date FROM employee_data;

-- Verify bucket files in HDFS
-- hdfs dfs -ls /user/hive/warehouse/emp_bucket/