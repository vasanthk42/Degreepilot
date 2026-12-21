
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarDays,
  GitBranch,
  Sparkles,
  Settings,
  GraduationCap,
  BookOpen,
  CheckCircle,
  Circle,
  ArrowUpRight,
  Palette,
} from "lucide-react";

import Logo from "@/components/Logo";
import { themes } from "@/lib/themes";
import { getStudent, saveStudent } from "@/lib/storage";
import { majorNames } from "@/types/student";
import type { Student, Theme } from "@/types/student";

const navigation = [
  { name: "Overview", icon: LayoutDashboard },
  { name: "Planner", icon: CalendarDays },
  { name: "Simulator", icon: GitBranch },
  { name: "Pilot AI", icon: Sparkles },
  { name: "Settings", icon: Settings },
];

export default function Dashboard() {
  const router = useRouter();
  const [student, setStudent] = useState<Student | null>(null);
  const [active, setActive] = useState("Overview");

  useEffect(() => {
    const saved = getStudent();

    if (!saved) {
      router.replace("/onboarding");
      return;
    }

    setStudent(saved);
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

  return (
    <main
      className="min-h-screen transition-colors duration-500"
      style={{
        backgroundColor: colors.background,
        color: colors.text,
      }}
    >
      <div className="mx-auto flex min-h-screen max-w-[1600px] flex-col md:flex-row">

        {/* Sidebar */}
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
                onClick={() => setActive(item.name)}
                className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition hover:opacity-75"
                style={{
                  backgroundColor:
                    active === item.name
                      ? colors.primary
                      : "transparent",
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
            <p className="mt-3 font-bold">Your future awaits.</p>
            <p className="mt-2 text-sm opacity-70">
              Every credit brings you closer.
            </p>
          </div>
        </aside>

        {/* Main workspace */}
        <section className="min-w-0 flex-1 p-6 md:p-10">

          <header className="mb-10 flex items-center justify-between">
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

          {active === "Overview" && (
            <>
              <div
                className="rounded-[32px] p-8 md:p-10"
                style={{ backgroundColor: colors.primary }}
              >
                <p className="text-sm font-semibold">
                  Your academic journey
                </p>

                <h2 className="mt-4 text-4xl font-bold tracking-tight">
                  Let&apos;s get started.
                </h2>

                <p className="mt-4 max-w-xl opacity-80">
                  Your personalized workspace is ready.
                  Soon, you&apos;ll be able to add your academic
                  history and build a path toward graduation.
                </p>

                <button
                  onClick={() => setActive("Planner")}
                  className="mt-7 inline-flex items-center gap-2 rounded-full px-6 py-3 font-semibold text-white"
                  style={{ backgroundColor: colors.text }}
                >
                  Explore planner <ArrowUpRight size={18} />
                </button>
              </div>

              <div className="mt-6 grid gap-5 lg:grid-cols-3">
                <div className="rounded-3xl bg-[#E6EDDE] p-6 text-[#263D30]">
                  <GraduationCap size={27} />
                  <p className="mt-4 text-sm">Graduation goal</p>
                  <h3 className="mt-2 text-2xl font-bold">
                    {student.graduation}
                  </h3>
                </div>

                <div className="rounded-3xl bg-[#FFF4C5] p-6 text-[#302D23]">
                  <BookOpen size={27} />
                  <p className="mt-4 text-sm">Selected major</p>
                  <h3 className="mt-2 text-xl font-bold">
                    {majorNames[student.major]}
                  </h3>
                </div>

                <div className="rounded-3xl bg-[#EDE5F7] p-6 text-[#35254D]">
                  <LayoutDashboard size={27} />
                  <p className="mt-4 text-sm">Degree progress</p>
                  <h3 className="mt-2 text-2xl font-bold">
                    Not available
                  </h3>
                  <p className="mt-2 text-xs opacity-70">
                    Academic history required
                  </p>
                </div>
              </div>

              <div
                className="mt-6 rounded-3xl p-7"
                style={{ backgroundColor: colors.secondary }}
              >
                <h2 className="text-xl font-bold">
                  Your next steps
                </h2>

                {[
                  "Complete your profile",
                  "Add academic history",
                  "Review degree requirements",
                  "Build your graduation plan",
                ].map((task, index) => (
                  <div
                    key={task}
                    className="flex items-center gap-3 border-b border-black/10 py-4 last:border-0"
                  >
                    {index === 0 ? (
                      <CheckCircle
                        size={20}
                        color="#45633B"
                      />
                    ) : (
                      <Circle size={20} opacity={0.4} />
                    )}

                    <span className={index === 0 ? "line-through opacity-60" : ""}>
                      {task}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          {active === "Settings" && (
            <div
              className="rounded-3xl p-7"
              style={{ backgroundColor: colors.secondary }}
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
                    className="rounded-2xl p-6 font-semibold"
                    style={{
                      backgroundColor: themes[theme].primary,
                      color: themes[theme].text,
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

              <button
                onClick={() => router.push("/onboarding")}
                className="mt-8 rounded-full border border-current px-6 py-3 font-medium"
              >
                Set up profile again
              </button>
            </div>
          )}

          {["Planner", "Simulator", "Pilot AI"].includes(active) && (
            <div
              className="rounded-3xl p-10 text-center"
              style={{ backgroundColor: colors.secondary }}
            >
              <Sparkles className="mx-auto" size={36} />
              <h2 className="mt-5 text-3xl font-bold">
                Coming soon.
              </h2>
              <p className="mx-auto mt-4 max-w-md opacity-70">
                We&apos;re building this feature as part of
                the DegreePilot experience.
              </p>
            </div>
          )}

          <footer className="mt-12 text-center text-xs opacity-50">
            DegreePilot · Independent academic planning tool.
            Not an official university degree audit.
          </footer>
        </section>
      </div>
    </main>
  );
}
