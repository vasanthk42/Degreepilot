"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  LayoutDashboard,
  CalendarDays,
  GitBranch,
  Sparkles,
  Settings,
  BookOpen,
  CheckCircle,
  Circle,
  ArrowUpRight,
  Palette,
} from "lucide-react";

import AcademicOverview from "@/components/AcademicOverview";
import Logo from "@/components/Logo";

import { getCourses } from "@/lib/academics";
import { themes } from "@/lib/themes";
import { getStudent, saveStudent } from "@/lib/storage";
import { majorNames } from "@/types/student";

import type { Course } from "@/types/course";
import type { Student, Theme } from "@/types/student";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Academic History", icon: BookOpen },
  { name: "Planner", icon: CalendarDays },
  { name: "Simulator", icon: GitBranch },
  { name: "Pilot AI", icon: Sparkles },
  { name: "Settings", icon: Settings },
];

export default function Dashboard() {
  const router = useRouter();

  const [student, setStudent] = useState<Student | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [active, setActive] = useState("Overview");

  useEffect(() => {
    const saved = getStudent();

    if (!saved) {
      router.replace("/onboarding");
      return;
    }

    setStudent(saved);
    setCourses(getCourses());
  }, [router]);

  if (!student) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#FAF7FF] text-[#35254D]">
        Preparing your workspace...
      </main>
    );
  }

  const colors = themes[student.theme];

  function changeTheme(theme: Theme) {
    if (!student) return;

    const updated = { ...student, theme };

    setStudent(updated);
    saveStudent(updated);
  }

  const nextSteps = [
    {
      label: "Complete your profile",
      completed: true,
    },
    {
      label: "Add academic history",
      completed: courses.length > 0,
    },
    {
      label: "Review degree requirements",
      completed: false,
    },
    {
      label: "Build your graduation plan",
      completed: false,
    },
  ];

  return (
    <main
      className="min-h-screen transition-colors duration-500"
      style={{
        backgroundColor: colors.background,
        color: colors.text,
      }}
    >
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col md:flex-row">

        {/* SIDEBAR */}

        <aside
          className="border-b p-5 md:min-h-screen md:w-64 md:shrink-0 md:border-b-0 md:border-r"
          style={{ borderColor: colors.primary }}
        >
          <Logo />

          <p className="mb-3 mt-10 hidden px-3 text-xs font-semibold uppercase tracking-widest opacity-50 md:block">
            Workspace
          </p>

          <nav className="mt-5 flex gap-2 overflow-x-auto md:mt-0 md:flex-col">
            {navigation.map((item) => (
              <button
                key={item.name}
                aria-current={
                  active === item.name ? "page" : undefined
                }
                onClick={() => {
                  if (item.name === "Academic History") {
                    router.push("/academics");
                  } else {
                    setActive(item.name);
                  }
                }}
                className="flex shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-left text-sm font-semibold transition hover:opacity-80"
                style={{
                  backgroundColor:
                    active === item.name
                      ? colors.primary
                      : "transparent",
                  color: colors.text,
                }}
              >
                <item.icon size={19} />
                {item.name}
              </button>
            ))}
          </nav>

          <div
            className="mt-12 hidden rounded-2xl p-5 md:block"
            style={{ backgroundColor: colors.secondary }}
          >
            <Sparkles size={22} />

            <p className="mt-3 font-bold">
              Your future awaits.
            </p>

            <p className="mt-2 text-sm opacity-70">
              Every credit brings you closer.
            </p>
          </div>
        </aside>

        {/* MAIN WORKSPACE */}

        <section className="min-w-0 flex-1 p-6 md:p-10">

          {/* HEADER */}

          <header className="mb-10 flex items-center justify-between gap-4">
            <div>
              <p className="text-sm opacity-60">
                {student.university}
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
                {active === "Overview"
                  ? `Welcome, ${student.name}!`
                  : active}
              </h1>
            </div>

            <div
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-xl font-bold"
              style={{ backgroundColor: colors.primary }}
            >
              {student.name.charAt(0).toUpperCase()}
            </div>
          </header>

          {/* OVERVIEW TAB */}

          {active === "Overview" && (
            <div className="space-y-8">

              {/* WELCOME CARD */}

              <div
                className="rounded-[32px] p-8 md:p-10"
                style={{
                  backgroundColor: colors.primary,
                }}
              >
                <p className="text-sm font-semibold">
                  Your academic journey
                </p>

                <h2 className="mt-4 text-3xl font-bold tracking-tight md:text-4xl">
                  Your future is taking shape.
                </h2>

                <div className="mt-4 flex items-center gap-2">
                  <BookOpen size={18} />

                  <p className="font-semibold">
                    {majorNames[student.major]}
                  </p>
                </div>

                <p className="mt-3 max-w-xl opacity-80">
                  Track your academic progress, explore your
                  options and build a path toward graduation.
                </p>

                <button
                  onClick={() => setActive("Planner")}
                  className="mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-white transition hover:opacity-80"
                  style={{
                    backgroundColor: colors.text,
                  }}
                >
                  Explore planner
                  <ArrowUpRight size={18} />
                </button>
              </div>

              {/* LIVE ACADEMIC STATISTICS */}

              <AcademicOverview
                student={student}
                courses={courses}
              />

              {/* NEXT STEPS */}

              <div
                className="rounded-3xl p-7"
                style={{
                  backgroundColor: colors.secondary,
                }}
              >
                <h2 className="text-xl font-bold">
                  Your next steps
                </h2>

                <p className="mt-2 text-sm opacity-60">
                  Small steps toward your bigger goals.
                </p>

                <div className="mt-3">
                  {nextSteps.map((task) => (
                    <div
                      key={task.label}
                      className="flex items-center gap-3 border-b border-black/10 py-4 last:border-0"
                    >
                      {task.completed ? (
                        <CheckCircle
                          size={20}
                          style={{
                            color: colors.accent,
                          }}
                        />
                      ) : (
                        <Circle
                          size={20}
                          opacity={0.4}
                        />
                      )}

                      <span
                        className={
                          task.completed
                            ? "line-through opacity-60"
                            : ""
                        }
                      >
                        {task.label}
                      </span>
                    </div>
                  ))}
                </div>

                {courses.length === 0 && (
                  <button
                    onClick={() => router.push("/academics")}
                    className="mt-5 inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold"
                    style={{
                      backgroundColor: colors.primary,
                    }}
                  >
                    Add your first course
                    <ArrowUpRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* SETTINGS TAB */}

          {active === "Settings" && (
            <div
              className="rounded-3xl p-7"
              style={{
                backgroundColor: colors.secondary,
              }}
            >
              <Palette size={28} />

              <h2 className="mt-4 text-2xl font-bold">
                Personalize your workspace
              </h2>

              <p className="mt-2 opacity-70">
                Change your theme whenever you want.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {(
                  ["butter", "lavender", "matcha"] as Theme[]
                ).map((theme) => (
                  <button
                    key={theme}
                    onClick={() => changeTheme(theme)}
                    aria-pressed={student.theme === theme}
                    className="rounded-2xl p-6 font-semibold transition hover:-translate-y-1"
                    style={{
                      backgroundColor: themes[theme].primary,
                      color: themes[theme].text,
                      outline:
                        student.theme === theme
                          ? `2px solid ${themes[theme].accent}`
                          : "none",
                      outlineOffset: "3px",
                    }}
                  >
                    {themes[theme].name}

                    {student.theme === theme && (
                      <CheckCircle
                        size={20}
                        className="mx-auto mt-3"
                      />
                    )}
                  </button>
                ))}
              </div>

              {/* STUDENT PROFILE */}

              <div
                className="mt-10 rounded-2xl p-6"
                style={{
                  backgroundColor: colors.background,
                }}
              >
                <h3 className="text-lg font-bold">
                  Your profile
                </h3>

                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-50">
                      Name
                    </p>

                    <p className="mt-1 font-medium">
                      {student.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-50">
                      University
                    </p>

                    <p className="mt-1 font-medium">
                      {student.university}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-50">
                      Major
                    </p>

                    <p className="mt-1 font-medium">
                      {majorNames[student.major]}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-50">
                      Target graduation
                    </p>

                    <p className="mt-1 font-medium">
                      {student.graduation}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => router.push("/onboarding")}
                  className="mt-6 rounded-full border border-current px-6 py-3 text-sm font-medium transition hover:opacity-70"
                >
                  Edit profile
                </button>
              </div>
            </div>
          )}

          {/* PLANNER PLACEHOLDER */}

          {active === "Planner" && (
            <div
              className="rounded-3xl p-10 text-center"
              style={{
                backgroundColor: colors.secondary,
              }}
            >
              <CalendarDays
                className="mx-auto"
                size={40}
              />

              <h2 className="mt-5 text-3xl font-bold">
                Your graduation planner
              </h2>

              <p className="mx-auto mt-4 max-w-md opacity-70">
                Build a personalized semester-by-semester
                roadmap based on your academic history,
                major requirements and graduation goals.
              </p>

              <span
                className="mt-6 inline-block rounded-full px-5 py-2 text-sm font-semibold"
                style={{
                  backgroundColor: colors.primary,
                }}
              >
                Coming soon
              </span>
            </div>
          )}

          {/* SIMULATOR PLACEHOLDER */}

          {active === "Simulator" && (
            <div
              className="rounded-3xl p-10 text-center"
              style={{
                backgroundColor: colors.secondary,
              }}
            >
              <GitBranch
                className="mx-auto"
                size={40}
              />

              <h2 className="mt-5 text-3xl font-bold">
                Explore your possibilities
              </h2>

              <p className="mx-auto mt-4 max-w-md opacity-70">
                Explore how changing majors, retaking
                courses or adjusting your semester schedule
                could affect your graduation timeline.
              </p>

              <span
                className="mt-6 inline-block rounded-full px-5 py-2 text-sm font-semibold"
                style={{
                  backgroundColor: colors.primary,
                }}
              >
                Coming soon
              </span>
            </div>
          )}

          {/* PILOT AI PLACEHOLDER */}

          {active === "Pilot AI" && (
            <div
              className="rounded-3xl p-10 text-center"
              style={{
                backgroundColor: colors.secondary,
              }}
            >
              <Sparkles
                className="mx-auto"
                size={40}
              />

              <h2 className="mt-5 text-3xl font-bold">
                Meet Pilot AI
              </h2>

              <p className="mx-auto mt-4 max-w-md opacity-70">
                Your future academic planning assistant.
                Ask questions about your requirements,
                explore academic decisions and better
                understand your path toward graduation.
              </p>

              <span
                className="mt-6 inline-block rounded-full px-5 py-2 text-sm font-semibold"
                style={{
                  backgroundColor: colors.primary,
                }}
              >
                Coming soon
              </span>
            </div>
          )}

          {/* FOOTER */}

          <footer className="mt-12 text-center text-xs leading-relaxed opacity-50">
            DegreePilot · College, on your terms.
            <br />
            Independent academic planning tool.
            Not an official university degree audit.
          </footer>
        </section>
      </div>
    </main>
  );
}
