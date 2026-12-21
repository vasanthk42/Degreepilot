import type { Student } from "@/types/student";

const STUDENT_KEY = "degreepilot_student";

export function saveStudent(student: Student) {
  localStorage.setItem(STUDENT_KEY, JSON.stringify(student));
}

export function getStudent(): Student | null {
  if (typeof window === "undefined") return null;

  try {
    const data = localStorage.getItem(STUDENT_KEY);
    return data ? JSON.parse(data) : null;
  } catch {
    return null;
  }
}

export function clearStudent() {
  localStorage.removeItem(STUDENT_KEY);
}
