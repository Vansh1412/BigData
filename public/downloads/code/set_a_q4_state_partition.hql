CREATE TABLE city_population_raw (
  state STRING,
  city STRING,
  population BIGINT
)
ROW FORMAT DELIMITED
FIELDS TERMINATED BY ','
STORED AS TEXTFILE;

LOAD DATA LOCAL INPATH '/home/student/city_pop.csv' INTO TABLE city_population_raw;

CREATE TABLE city_pop_partitioned (
  city STRING,
  population BIGINT
)
PARTITIONED BY (state STRING)
ROW FORMAT DELIMITED
FIELDS TERMINATED BY ','
STORED AS TEXTFILE;

SET hive.exec.dynamic.partition=true;
SET hive.exec.dynamic.partition.mode=nonstrict;

-- Note: state MUST be selected LAST
INSERT OVERWRITE TABLE city_pop_partitioned PARTITION (state)
SELECT city, population, state FROM city_population_raw;

SHOW PARTITIONS city_pop_partitioned;
SELECT * FROM city_pop_partitioned WHERE state = 'California';