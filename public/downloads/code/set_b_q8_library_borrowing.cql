-- a) Create keyspace with replication factor 2
CREATE KEYSPACE IF NOT EXISTS university_library
WITH replication = {
  'class': 'SimpleStrategy',
  'replication_factor': 2
};

USE university_library;

-- b) Table optimized for descending-date retrieval per student
CREATE TABLE IF NOT EXISTS borrowing_by_student (
  student_id text,
  borrow_date date,
  book_id text,
  return_date date,
  department text,
  PRIMARY KEY ((student_id), borrow_date, book_id)
) WITH CLUSTERING ORDER BY (borrow_date DESC, book_id ASC);

-- c) Insert five sample records
INSERT INTO borrowing_by_student (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-09-01', 'B101', '2026-09-14', 'CSE');
INSERT INTO borrowing_by_student (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-10-10', 'B104', '2026-10-22', 'CSE');
INSERT INTO borrowing_by_student (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-11-05', 'B210', '2026-11-20', 'CSE');
INSERT INTO borrowing_by_student (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-12-18', 'B305', NULL, 'CSE');
INSERT INTO borrowing_by_student (student_id, borrow_date, book_id, return_date, department)
VALUES ('S102', '2026-12-10', 'B109', '2026-12-24', 'ECE');

-- d) Last three books borrowed by student S101 (pre-sorted DESC on disk!)
SELECT student_id, book_id, borrow_date, return_date, department
FROM borrowing_by_student
WHERE student_id = 'S101'
LIMIT 3;