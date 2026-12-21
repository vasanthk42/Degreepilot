import { Course, gradePoints } from "@/types/course";

export function calculateGPA(courses: Course[]): number {
  let totalPoints = 0;
  let totalCredits = 0;

  for (const course of courses) {
    const points = gradePoints[course.grade];

    if (
      course.status === "completed" &&
      points !== undefined
    ) {
      totalPoints += points * course.credits;
      totalCredits += course.credits;
    }
  }

  return totalCredits > 0
    ? totalPoints / totalCredits
    : 0;
}

export function calculateEarnedCredits(
  courses: Course[]
): number {
  const earned = new Map<string, number>();

  for (const course of courses) {
    if (
      course.status === "completed" &&
      !["F", "W", "IP"].includes(course.grade)
    ) {
      const code = course.code.trim().toUpperCase();

      earned.set(
        code,
        Math.max(earned.get(code) ?? 0, course.credits)
      );
    }
  }

  return Array.from(earned.values()).reduce(
    (total, credits) => total + credits,
    0
  );
}

export function calculateInProgressCredits(
  courses: Course[]
): number {
  return courses
    .filter((course) => course.status === "in-progress")
    .reduce((total, course) => total + course.credits, 0);
}

export function getRepeatedCourses(
  courses: Course[]
): string[] {
  const counts = new Map<string, number>();

  for (const course of courses) {
    if (course.status !== "completed") continue;

    const code = course.code.trim().toUpperCase();

    counts.set(code, (counts.get(code) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .filter(([, count]) => count > 1)
    .map(([code]) => code);
}
