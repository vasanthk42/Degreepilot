"use client";

import {
  GraduationCap,
  TrendingUp,
  BookOpen,
  Clock,
  Repeat2,
  CalendarDays,
  ArrowRight,
} from "lucide-react";

import Link from "next/link";
import type { Student } from "@/types/student";
import type { Course } from "@/types/course";
import { gradePoints } from "@/types/course";
import { themes } from "@/lib/themes";

import {
  calculateGPA,
  calculateEarnedCredits,
  calculateInProgressCredits,
  getRepeatedCourses,
} from "@/lib/gpa";

interface AcademicOverviewProps {
  student: Student;
  courses: Course[];
}

export default function AcademicOverview({
  student,
  courses,
}: AcademicOverviewProps) {
  const colors = themes[student.theme];

  const earnedCredits = calculateEarnedCredits(courses);
  const gpa = calculateGPA(courses);
  const inProgress = calculateInProgressCredits(courses);
  const repeated = getRepeatedCourses(courses);

  const totalCredits = 120;

  const remainingCredits = Math.max(
    0,
    totalCredits - earnedCredits
  );

  const progress = Math.min(
    100,
    Math.round((earnedCredits / totalCredits) * 100)
  );

  const hasGradedCourses = courses.some(
    (course) =>
      course.status === "completed" &&
      gradePoints[course.grade] !== undefined
  );

  const stats = [
    {
      label: "Earned credits",
      value: `${earnedCredits} / ${totalCredits}`,
      icon: GraduationCap,
      background: colors.primary,
    },
    {
      label: "Estimated GPA",
      value: hasGradedCourses ? gpa.toFixed(2) : "—",
      icon: TrendingUp,
      background: colors.secondary,
    },
    {
      label: "Target graduation",
      value: student.graduation,
      icon: CalendarDays,
      background: colors.primary,
    },
    {
      label: "Credits to target",
      value: remainingCredits,
      icon: BookOpen,
      background: colors.secondary,
    },
    {
      label: "In-progress credits",
      value: inProgress,
      icon: Clock,
      background: colors.primary,
    },
    {
      label: "Repeated courses",
      value: repeated.length,
      icon: Repeat2,
      background: colors.secondary,
    },
  ];

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">
          Your academic overview
        </h2>

        <p className="mt-1 text-sm opacity-60">
          Track your progress toward graduation.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-3xl p-6 transition hover:-translate-y-1"
            style={{
              backgroundColor: stat.background,
              color: colors.text,
            }}
          >
            <stat.icon size={24} />

            <p className="mt-5 text-sm font-medium opacity-70">
              {stat.label}
            </p>

            <p className="mt-2 text-3xl font-bold">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div
        className="rounded-3xl p-6"
        style={{
          backgroundColor: colors.secondary,
        }}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold">
            Credit progress
          </h3>

          <span
            className="text-2xl font-bold"
            style={{ color: colors.accent }}
          >
            {progress}%
          </span>
        </div>

        <div
          className="mt-5 h-4 overflow-hidden rounded-full"
          role="progressbar"
          aria-label="Credit progress"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{
            backgroundColor: colors.primary,
          }}
        >
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{
              width: `${progress}%`,
              backgroundColor: colors.accent,
            }}
          />
        </div>

        <p className="mt-3 text-sm opacity-70">
          {earnedCredits} of {totalCredits} credits earned
        </p>

        <p className="mt-2 text-xs opacity-60">
          Based on a provisional 120-credit target.
          Major and core requirements are not yet evaluated.
          GPA estimates include all graded attempts.
        </p>
      </div>

      <div
        className="rounded-3xl p-6"
        style={{
          backgroundColor: colors.primary,
          color: colors.text,
        }}
      >
        <h3 className="text-xl font-bold">
          Keep moving forward.
        </h3>

        <p className="mt-2 text-sm opacity-80">
          Manage your courses and keep your academic
          progress up to date.
        </p>

        <Link
          href="/academics"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/50 px-5 py-3 font-semibold transition hover:bg-white/80"
        >
          View academic history
          <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  );
}
