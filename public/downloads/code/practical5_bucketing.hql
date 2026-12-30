SET hive.enforce.bucketing=true;

CREATE TABLE employee_data (
  emp_id INT, emp_name STRING, department STRING, salary DOUBLE, joining_date STRING
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

LOAD DATA LOCAL INPATH '/home/student/empinput.txt' INTO TABLE employee_data;

CREATE TABLE emp_bucket (
  emp_id INT, emp_name STRING, department STRING, salary DOUBLE, joining_date STRING
)
CLUSTERED BY (emp_id) INTO 4 BUCKETS
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

INSERT OVERWRITE TABLE emp_bucket
SELECT emp_id, emp_name, department, salary, joining_date FROM employee_data;

SELECT * FROM emp_bucket TABLESAMPLE(BUCKET 1 OUT OF 4 ON emp_id);