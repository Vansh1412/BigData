CREATE TABLE employee_data (
  emp_id INT,
  emp_name STRING,
  department STRING,
  salary INT,
  joining_date DATE,
  manager_id INT,
  bonus INT
)
STORED AS TEXTFILE;

INSERT INTO TABLE employee_data VALUES
  (101, 'Alice',   'HR',    55000, DATE '2022-01-15', 201,  5000),
  (102, 'Bob',     'IT',    70000, DATE '2021-11-20', 202,  NULL),
  (103, 'Charlie', 'IT',    80000, DATE '2020-07-30', 202,  10000),
  (104, 'David',   'Sales', 45000, DATE '2023-02-12', 203,  2000),
  (105, 'Eve',     'HR',    60000, DATE '2021-09-05', NULL, NULL);

-- a) Salary not equal to 55000
SELECT * FROM employee_data WHERE salary <> 55000;

-- b) IT department AND salary > 75000
SELECT * FROM employee_data WHERE department = 'IT' AND salary > 75000;

-- c) HR department OR salary > 60000
SELECT * FROM employee_data WHERE department = 'HR' OR salary > 60000;

-- d) NOT from Sales department
SELECT * FROM employee_data WHERE NOT (department = 'Sales');
-- Alternative: WHERE department != 'Sales'

-- e) Sales department AND manager_id = 203
SELECT * FROM employee_data WHERE department = 'Sales' AND manager_id = 203;