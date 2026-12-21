
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
  ArrowRight,
  ArrowLeft,
  Check,
  Sparkles,
} from "lucide-react";

import Logo from "@/components/Logo";
import { themes } from "@/lib/themes";
import { saveStudent } from "@/lib/storage";
import { majorNames } from "@/types/student";
import type { Student, Major, Theme } from "@/types/student";

const titles = [
  "Your journey starts here.",
  "Where do you study?",
  "What's your major?",
  "When do you want to graduate?",
  "Make it feel like you.",
];

const descriptions = [
  "College can be complicated. We're here to make it simpler.",
  "We're starting with Rutgers University.",
  "It's okay if you're still figuring things out.",
  "Tell us when you want to cross that stage.",
  "Choose a theme that matches your personality.",
];

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);

  const [student, setStudent] = useState<Student>({
    name: "",
    university: "Rutgers University – New Brunswick",
    major: "undecided",
    graduation: "May 2028",
    theme: "lavender",
  });

  const colors = themes[student.theme];

  function update<K extends keyof Student>(
    key: K,
    value: Student[K]
  ) {
    setStudent((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function next() {
    if (step === 0 && !student.name.trim()) return;

    if (step < 4) {
      setStep(step + 1);
    } else {
      saveStudent({
        ...student,
        name: student.name.trim(),
      });
      router.push("/dashboard");
    }
  }

  return (
    <main
      className="min-h-screen transition-colors duration-500"
      style={{
        backgroundColor: colors.background,
        color: colors.text,
      }}
    >
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-7">
        <Logo />
        <span className="text-sm opacity-60">
          Step {step + 1} of 5
        </span>
      </header>

      <section className="mx-auto max-w-xl px-6 pb-16 pt-12 md:pt-24">
        <div className="mb-12 flex gap-2">
          {[0, 1, 2, 3, 4].map((number) => (
            <div
              key={number}
              className="h-2 flex-1 rounded-full transition-colors"
              style={{
                backgroundColor:
                  number <= step
                    ? colors.accent
                    : colors.secondary,
              }}
            />
          ))}
        </div>

        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
        >
          <div
            className="mb-6 inline-flex rounded-2xl p-3"
            style={{ backgroundColor: colors.primary }}
          >
            <Sparkles size={24} />
          </div>

          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            {titles[step]}
          </h1>

          <p className="mt-4 text-lg opacity-70">
            {descriptions[step]}
          </p>

          <div className="mt-9">
            {step === 0 && (
              <div>
                <label
                  htmlFor="name"
                  className="mb-3 block font-medium"
                >
                  What should we call you?
                </label>

                <input
                  id="name"
                  value={student.name}
                  onChange={(e) =>
                    update("name", e.target.value)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") next();
                  }}
                  placeholder="Your first name"
                  maxLength={50}
                  className="w-full rounded-2xl border border-black/10 bg-white p-5 text-lg text-gray-900 outline-none focus:ring-2 focus:ring-purple-300"
                />
              </div>
            )}

            {step === 1 && (
              <div className="space-y-3">
                <button
                  type="button"
                  className="flex w-full items-center justify-between rounded-2xl p-5 text-left font-medium"
                  style={{
                    backgroundColor: colors.primary,
                  }}
                >
                  Rutgers University – New Brunswick
                  <Check size={20} />
                </button>

                <div className="rounded-2xl border border-dashed border-black/15 p-5 opacity-50">
                  More universities coming in the future.
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                {Object.entries(majorNames).map(
                  ([key, name]) => (
                    <button
                      key={key}
                      onClick={() =>
                        update("major", key as Major)
                      }
                      aria-pressed={student.major === key}
                      className="flex w-full items-center justify-between rounded-2xl border border-black/5 p-5 text-left font-medium transition"
                      style={{
                        backgroundColor:
                          student.major === key
                            ? colors.primary
                            : colors.secondary,
                      }}
                    >
                      {name}
                      {student.major === key && (
                        <Check size={20} />
                      )}
                    </button>
                  )
                )}
              </div>
            )}

            {step === 3 && (
              <div className="grid grid-cols-2 gap-3">
                {[
                  "May 2027",
                  "May 2028",
                  "May 2029",
                  "May 2030",
                  "May 2031",
                  "Undecided",
                ].map((date) => (
                  <button
                    key={date}
                    onClick={() =>
                      update("graduation", date)
                    }
                    aria-pressed={
                      student.graduation === date
                    }
                    className="rounded-2xl p-5 font-medium transition"
                    style={{
                      backgroundColor:
                        student.graduation === date
                          ? colors.primary
                          : colors.secondary,
                    }}
                  >
                    {date}
                  </button>
                ))}
              </div>
            )}

            {step === 4 && (
              <div className="grid grid-cols-3 gap-3">
                {(
                  ["butter", "lavender", "matcha"] as Theme[]
                ).map((key) => (
                  <button
                    key={key}
                    onClick={() => update("theme", key)}
                    aria-pressed={student.theme === key}
                    className="rounded-2xl p-3 transition hover:-translate-y-1"
                    style={{
                      backgroundColor: themes[key].primary,
                      color: themes[key].text,
                    }}
                  >
                    <div
                      className="mb-3 flex h-24 items-center justify-center rounded-xl"
                      style={{
                        backgroundColor:
                          themes[key].background,
                      }}
                    >
                      {student.theme === key && (
                        <Check size={28} />
                      )}
                    </div>

                    <span className="text-sm font-semibold">
                      {themes[key].name}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        <div className="mt-12 flex items-center justify-between">
          {step > 0 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="flex items-center gap-2 font-medium opacity-70"
            >
              <ArrowLeft size={18} />
              Back
            </button>
          ) : (
            <div />
          )}

          <button
            onClick={next}
            disabled={step === 0 && !student.name.trim()}
            className="flex items-center gap-3 rounded-full px-7 py-4 font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            style={{ backgroundColor: colors.text }}
          >
            {step === 4 ? "Let's take off" : "Continue"}
            <ArrowRight size={19} />
          </button>
        </div>

        <p className="mt-12 text-center text-xs opacity-50">
          College, on your terms.
        </p>
      </section>
    </main>
  );
}
