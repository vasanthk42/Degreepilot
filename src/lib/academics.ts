import type { Course } from "@/types/course";

const COURSE_KEY = "degreepilot_courses";

export function getCourses(): Course[] {
  if (typeof window === "undefined") return [];

  try {
    const data = localStorage.getItem(COURSE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveCourses(courses: Course[]) {
  localStorage.setItem(
    COURSE_KEY,
    JSON.stringify(courses)
  );
}

export function addCourse(course: Course) {
  const courses = getCourses();
  saveCourses([...courses, course]);
}

export function updateCourse(updatedCourse: Course) {
  const courses = getCourses();

  saveCourses(
    courses.map((course) =>
      course.id === updatedCourse.id
        ? updatedCourse
        : course
    )
  );
}

export function deleteCourse(id: string) {
  saveCourses(
    getCourses().filter((course) => course.id !== id)
  );
}
