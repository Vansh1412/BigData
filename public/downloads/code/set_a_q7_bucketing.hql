SET hive.enforce.bucketing=true;

CREATE TABLE people_raw (
  id INT,
  name STRING,
  city STRING
)
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

LOAD DATA LOCAL INPATH '/home/student/people.csv' INTO TABLE people_raw;

CREATE TABLE people_bucketed (
  id INT,
  name STRING,
  city STRING
)
CLUSTERED BY (id) INTO 4 BUCKETS
ROW FORMAT DELIMITED FIELDS TERMINATED BY ',' STORED AS TEXTFILE;

INSERT OVERWRITE TABLE people_bucketed
SELECT id, name, city FROM people_raw;

SELECT * FROM people_bucketed;
SELECT * FROM people_bucketed TABLESAMPLE(BUCKET 1 OUT OF 4 ON id);