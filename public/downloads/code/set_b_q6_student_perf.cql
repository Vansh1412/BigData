-- a) Create keyspace with RF = 2
CREATE KEYSPACE IF NOT EXISTS student_performance
WITH replication = {
  'class': 'SimpleStrategy',
  'replication_factor': 2
};

USE student_performance;

-- b) Query-driven schema: partition by course_id for fast course-wise queries
CREATE TABLE IF NOT EXISTS scores_by_course (
  course_id text,
  semester int,
  student_id text,
  exam_date date,
  score double,
  PRIMARY KEY ((course_id), semester, student_id, exam_date)
);

-- c) Insert five sample records
INSERT INTO scores_by_course (course_id, semester, student_id, exam_date, score)
VALUES ('INT312', 5, 'S101', '2026-05-10', 84.0);
INSERT INTO scores_by_course (course_id, semester, student_id, exam_date, score)
VALUES ('INT312', 5, 'S102', '2026-05-10', 92.0);
INSERT INTO scores_by_course (course_id, semester, student_id, exam_date, score)
VALUES ('INT312', 6, 'S103', '2026-12-12', 78.0);
INSERT INTO scores_by_course (course_id, semester, student_id, exam_date, score)
VALUES ('INT312', 6, 'S104', '2026-12-12', 86.0);
INSERT INTO scores_by_course (course_id, semester, student_id, exam_date, score)
VALUES ('INT234', 5, 'S101', '2026-05-14', 88.0);

-- d) Average score of INT312 across all semesters (single-partition read!)
SELECT AVG(score) AS avg_score
FROM scores_by_course
WHERE course_id = 'INT312';