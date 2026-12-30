-- 1. Create internal table (tab-separated) and load data
CREATE TABLE weather_info (
  name STRING,
  city STRING,
  street STRING,
  temp DOUBLE
)
ROW FORMAT DELIMITED
FIELDS TERMINATED BY '\t'
STORED AS TEXTFILE;

LOAD DATA LOCAL INPATH '/home/student/weather.tsv' INTO TABLE weather_info;

-- 2. Distinct cities and their count
SELECT DISTINCT city FROM weather_info;
SELECT COUNT(DISTINCT city) AS distinct_city_count FROM weather_info;

-- 3. Names starting with K
SELECT name FROM weather_info WHERE name LIKE 'K%';

-- 4. Temperature values for all cities
SELECT city, temp FROM weather_info;

-- 5A. UNIVERSAL NON-ACID ALTERNATIVE (works on plain TEXTFILE tables!)
INSERT OVERWRITE TABLE weather_info
SELECT name, city, street, temp
FROM weather_info
WHERE street <> 'Regent Street';

-- 5B. ACID TRANSACTIONAL DELETE (requires ORC + transactional=true)
-- SET hive.support.concurrency=true;
-- SET hive.txn.manager=org.apache.hadoop.hive.ql.lockmgr.DbTxnManager;
-- CREATE TABLE weather_acid (name STRING, city STRING, street STRING, temp DOUBLE)
--   STORED AS ORC TBLPROPERTIES ('transactional'='true');
-- INSERT INTO TABLE weather_acid SELECT * FROM weather_info;
-- DELETE FROM weather_acid WHERE street = 'Regent Street';