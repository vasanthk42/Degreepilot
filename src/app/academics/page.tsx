"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  BookOpen,
  GraduationCap,
  TrendingUp,
  Clock,
  Pencil,
  Trash2,
  Upload,
  Repeat2,
} from "lucide-react";

import Logo from "@/components/Logo";
import CourseForm from "@/components/CourseForm";

import type { Course } from "@/types/course";
import type { Student } from "@/types/student";

import { themes } from "@/lib/themes";
import { getStudent } from "@/lib/storage";
import { getCourses, saveCourses } from "@/lib/academics";

import {
  calculateGPA,
  calculateEarnedCredits,
  calculateInProgressCredits,
  getRepeatedCourses,
} from "@/lib/gpa";

function semesterOrder(semester: string) {
  const [term, year] = semester.split(" ");

  const terms: Record<string, number> = {
    Winter: 0,
    Spring: 1,
    Summer: 2,
    Fall: 3,
  };

  return Number(year) * 4 + (terms[term] ?? 0);
}

export default function AcademicsPage() {
  const router = useRouter();

  const [student, setStudent] = useState<Student | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingCourse, setEditingCourse] =
    useState<Course | undefined>();

  useEffect(() => {
    const savedStudent = getStudent();

    if (!savedStudent) {
      router.replace("/onboarding");
      return;
    }

    setStudent(savedStudent);
    setCourses(getCourses());
  }, [router]);

  if (!student) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        Loading your academic history...
      </main>
    );
  }

  const colors = themes[student.theme];

  const gpa = calculateGPA(courses);
  const earnedCredits = calculateEarnedCredits(courses);
  const inProgressCredits =
    calculateInProgressCredits(courses);
  const repeatedCourses = getRepeatedCourses(courses);

  const hasGradedCourses = courses.some(
    (course) =>
      course.status === "completed" &&
      ["A", "B+", "B", "C+", "C", "D", "F"].includes(
        course.grade
      )
  );

  const semesters = Array.from(
    new Set(courses.map((course) => course.semester))
  ).sort(
    (a, b) => semesterOrder(b) - semesterOrder(a)
  );

  function handleSave(course: Course) {
    const updated = editingCourse
      ? courses.map((item) =>
          item.id === course.id ? course : item
        )
      : [...courses, course];

    saveCourses(updated);
    setCourses(updated);
    setShowForm(false);
    setEditingCourse(undefined);
  }

  function handleDelete(course: Course) {
    const confirmed = window.confirm(
      `Remove ${course.name} from your academic history?`
    );

    if (!confirmed) return;

    const updated = courses.filter(
      (item) => item.id !== course.id
    );

    saveCourses(updated);
    setCourses(updated);
  }

  function openAddForm() {
    setEditingCourse(undefined);
    setShowForm(true);
  }

  function openEditForm(course: Course) {
    setEditingCourse(course);
    setShowForm(true);
  }

  const statistics = [
    {
      label: "Earned credits",
      value: earnedCredits,
      icon: GraduationCap,
      background: colors.primary,
    },
    {
      label: "Estimated GPA",
      value: hasGradedCourses ? gpa.toFixed(2) : "—",
      icon: TrendingUp,
      background: "#C1D5AA",
    },
    {
      label: "In progress",
      value: inProgressCredits,
      icon: Clock,
      background: "#F9E58B",
    },
  ];

  return (
    <main
      className="min-h-screen"
      style={{
        backgroundColor: colors.background,
        color: colors.text,
      }}
    >
      <header className="border-b border-black/5">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Logo />

          <button
            onClick={() => router.push("/dashboard")}
            className="flex items-center gap-2 rounded-full border border-black/10 px-4 py-2 text-sm font-semibold transition hover:bg-black/5"
          >
            <ArrowLeft size={17} />
            Dashboard
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p
              className="mb-2 text-xs font-bold uppercase tracking-widest"
              style={{ color: colors.accent }}
            >
              Your workspace
            </p>

            <h1 className="text-4xl font-bold tracking-tight">
              Academic history
            </h1>

            <p className="mt-2 opacity-60">
              Every class is part of your journey.
            </p>
          </div>

          <button
            onClick={openAddForm}
            className="flex items-center gap-2 rounded-full px-6 py-3 font-semibold transition hover:scale-105"
            style={{ backgroundColor: colors.primary }}
          >
            <Plus size={20} />
            Add course
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          {statistics.map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl p-6"
              style={{
                backgroundColor: stat.background,
                color: "#302D23",
              }}
            >
              <stat.icon size={24} />

              <p className="mt-5 text-sm font-medium opacity-70">
                {stat.label}
              </p>

              <p className="mt-1 text-4xl font-bold">
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        {repeatedCourses.length > 0 && (
          <div
            className="mb-6 flex items-start gap-3 rounded-2xl p-4"
            style={{ backgroundColor: colors.secondary }}
          >
            <Repeat2 size={22} />

            <div>
              <p className="font-semibold">
                Repeated courses detected
              </p>
              <p className="mt-1 text-sm opacity-70">
                {repeatedCourses.join(", ")}
              </p>
              <p className="mt-2 text-xs opacity-60">
                GPA estimates currently include all graded
                attempts. Official repeat policies are not
                yet applied.
              </p>
            </div>
          </div>
        )}

        {courses.length === 0 ? (
          <div
            className="rounded-3xl border border-black/5 px-6 py-16 text-center"
            style={{ backgroundColor: colors.secondary }}
          >
            <div
              className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl"
              style={{ backgroundColor: colors.primary }}
            >
              <BookOpen size={34} />
            </div>

            <h2 className="text-2xl font-bold">
              Your journey starts here.
            </h2>

            <p className="mx-auto mt-3 max-w-md opacity-60">
              Add your first course to start tracking credits,
              grades and academic progress.
            </p>

            <button
              onClick={openAddForm}
              className="mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold"
              style={{ backgroundColor: colors.primary }}
            >
              <Plus size={18} />
              Add your first course
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {semesters.map((semester) => {
              const semesterCourses = courses.filter(
                (course) => course.semester === semester
              );

              const semesterCredits = semesterCourses.reduce(
                (total, course) => total + course.credits,
                0
              );

              return (
                <section
                  key={semester}
                  className="overflow-hidden rounded-3xl border border-black/5"
                  style={{ backgroundColor: colors.secondary }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/5 px-6 py-5">
                    <h2 className="text-xl font-bold">
                      {semester}
                    </h2>

                    <p className="text-sm opacity-60">
                      {semesterCourses.length} courses ·{" "}
                      {semesterCredits} listed credits
                    </p>
                  </div>

                  <div className="divide-y divide-black/5">
                    {semesterCourses.map((course) => (
                      <div
                        key={course.id}
                        className="flex flex-wrap items-center gap-4 px-6 py-5"
                      >
                        <div className="min-w-[160px] flex-1">
                          <p className="text-xs font-semibold opacity-50">
                            {course.code}
                          </p>

                          <p className="mt-1 font-semibold">
                            {course.name}
                          </p>

                          <div className="mt-1 flex flex-wrap gap-2 text-xs opacity-60">
                            <span>
                              {course.status.replace("-", " ")}
                            </span>

                            {repeatedCourses.includes(
                              course.code.trim().toUpperCase()
                            ) && <span>· Repeated</span>}
                          </div>
                        </div>

                        <p className="text-sm font-medium">
                          {course.credits} cr.
                        </p>

                        <div
                          className="flex h-11 min-w-11 items-center justify-center rounded-xl px-2 font-bold"
                          style={{
                            backgroundColor:
                              course.grade === "F"
                                ? "#F5CCCC"
                                : course.grade === "D"
                                ? "#F9E58B"
                                : course.grade === "IP"
                                ? "#D5C4F5"
                                : "#C1D5AA",
                            color: "#302D23",
                          }}
                        >
                          {course.grade}
                        </div>

                        <div className="flex gap-1">
                          <button
                            aria-label={`Edit ${course.name}`}
                            onClick={() => openEditForm(course)}
                            className="rounded-xl p-2 transition hover:bg-black/5"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            aria-label={`Delete ${course.name}`}
                            onClick={() => handleDelete(course)}
                            className="rounded-xl p-2 text-red-500 transition hover:bg-red-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        <div
          className="mt-8 rounded-3xl border-2 border-dashed p-8 text-center"
          style={{ borderColor: colors.primary }}
        >
          <Upload
            className="mx-auto mb-4"
            size={30}
            style={{ color: colors.accent }}
          />

          <h2 className="text-xl font-bold">
            Import your transcript
          </h2>

          <p className="mt-2 text-sm opacity-60">
            Automatically extract courses, credits and grades.
          </p>

          <span
            className="mt-4 inline-block rounded-full px-4 py-2 text-xs font-semibold"
            style={{ backgroundColor: colors.secondary }}
          >
            Coming soon
          </span>
        </div>

        <footer className="mt-8 text-center text-xs leading-relaxed opacity-50">
          Development preview. Use synthetic course data only.
          GPA and credit calculations are estimates and do not
          represent an official university degree audit.
        </footer>
      </div>

      {showForm && (
        <CourseForm
          theme={student.theme}
          course={editingCourse}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingCourse(undefined);
          }}
        />
      )}
    </main>
  );
}
