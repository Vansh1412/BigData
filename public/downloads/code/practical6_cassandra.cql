CONSISTENCY ONE;

CREATE KEYSPACE IF NOT EXISTS university_library
WITH replication = {'class': 'SimpleStrategy', 'replication_factor': 2};

USE university_library;

CREATE TABLE IF NOT EXISTS borrowing_history (
  student_id text,
  borrow_date date,
  book_id text,
  return_date date,
  department text,
  PRIMARY KEY ((student_id), borrow_date, book_id)
) WITH CLUSTERING ORDER BY (borrow_date DESC, book_id ASC);

INSERT INTO borrowing_history (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-12-01', 'B101', '2026-12-10', 'CSE');
INSERT INTO borrowing_history (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-12-08', 'B102', '2026-12-18', 'CSE');
INSERT INTO borrowing_history (student_id, borrow_date, book_id, return_date, department)
VALUES ('S101', '2026-12-15', 'B103', NULL, 'CSE');

SELECT * FROM borrowing_history WHERE student_id = 'S101' LIMIT 2;

UPDATE borrowing_history SET return_date = '2026-12-25'
WHERE student_id = 'S101' AND borrow_date = '2026-12-15' AND book_id = 'B103';

DELETE FROM borrowing_history
WHERE student_id = 'S101' AND borrow_date = '2026-12-01' AND book_id = 'B101';