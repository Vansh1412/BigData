-- Start with: pig -x local

-- 1. Load data containing State, City, and population
cities = LOAD '/home/student/cities.csv'
         USING PigStorage(',')
         AS (state:chararray, city:chararray, population:long);

-- 2. Display cities belonging to California
ca_rows = FILTER cities BY state == 'California';
ca_cities = FOREACH ca_rows GENERATE city;
DUMP ca_cities;

-- 3. Group data by state
grouped_by_state = GROUP cities BY state;
DUMP grouped_by_state;

-- 4. Divide population by 100
scaled_pop = FOREACH cities GENERATE state, city, (population / 100.0) AS pop_scaled;
DUMP scaled_pop;

-- 5. Store output on the local machine (output directory must NOT exist)
STORE scaled_pop INTO '/home/student/pig_scaled_out' USING PigStorage(',');