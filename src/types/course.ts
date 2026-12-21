export type Grade =
  | "A"
  | "B+"
  | "B"
  | "C+"
  | "C"
  | "D"
  | "F"
  | "P"
  | "W"
  | "IP";

export type CourseStatus =
  | "completed"
  | "in-progress"
  | "planned"
  | "withdrawn";

export interface Course {
  id: string;
  code: string;
  name: string;
  credits: number;
  semester: string;
  grade: Grade;
  status: CourseStatus;
}

export const gradePoints: Partial<Record<Grade, number>> = {
  A: 4.0,
  "B+": 3.5,
  B: 3.0,
  "C+": 2.5,
  C: 2.0,
  D: 1.0,
  F: 0.0,
};
