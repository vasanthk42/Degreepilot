
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  ArrowRight,
  GraduationCap,
  CalendarDays,
  GitBranch,
  Sparkles,
  Route,
  Palette,
  Check,
} from "lucide-react";

const themes = {
  lavender: {
    background: "#FAF7FF",
    primary: "#D5C4F5",
    secondary: "#EDE5F7",
    text: "#35254D",
    muted: "#705A8C",
    accent: "#7050A2",
  },
  butter: {
    background: "#FFFDF5",
    primary: "#F9E58B",
    secondary: "#F5F0DF",
    text: "#302D23",
    muted: "#79631D",
    accent: "#79631D",
  },
  matcha: {
    background: "#F6F8F0",
    primary: "#C1D5AA",
    secondary: "#E6EDDE",
    text: "#263D30",
    muted: "#58704C",
    accent: "#45633B",
  },
};

type Theme = keyof typeof themes;

function Logo() {
  return (
    <svg viewBox="0 0 140 140" width="44" height="44">
      <rect width="140" height="140" rx="34" fill="#D5C4F5" />
      <path
        d="M22 52 L65 31 L113 31 L82 62 L47 73 Z"
        fill="#45633B"
      />
      <path
        d="M47 73 L113 31 L91 110 L65 83 Z"
        fill="#C1D5AA"
      />
      <path
        d="M94 31 L113 31 L107 50 Z"
        fill="#F9E58B"
      />
      <path
        d="M27 82 Q35 106 59 110"
        stroke="#45633B"
        strokeWidth="6"
        fill="none"
        strokeLinecap="round"
        strokeDasharray="5 11"
      />
      <circle cx="25" cy="80" r="6" fill="#F9E58B" />
    </svg>
  );
}

const features = [
  {
    title: "Smart degree planning",
    description:
      "See your remaining requirements and map out your future semesters.",
    icon: Route,
    color: "#D5C4F5",
  },
  {
    title: "What-if simulator",
    description:
      "Explore switching majors, retaking classes, and different graduation paths.",
    icon: GitBranch,
    color: "#F9E58B",
  },
  {
    title: "Meet Pilot AI",
    description:
      "Make confusing academic requirements easier to understand.",
    icon: Sparkles,
    color: "#C1D5AA",
  },
  {
    title: "Your space, your style",
    description:
      "Personalize your academic workspace with three signature themes.",
    icon: Palette,
    color: "#D5C4F5",
  },
];

export default function Home() {
  const [theme, setTheme] = useState<Theme>("lavender");
  const colors = themes[theme];

  return (
    <main
      className="min-h-screen transition-colors duration-500"
      style={{
        backgroundColor: colors.background,
        color: colors.text,
      }}
    >
      {/* Navigation */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <a href="#" className="flex items-center gap-3">
          <Logo />
          <span className="text-2xl font-bold tracking-tight">
            degreepilot.
          </span>
        </a>

        <div className="hidden items-center gap-8 text-sm font-medium md:flex">
          <a href="#features">Features</a>
          <a href="#preview">How it works</a>
          <a href="#themes">Themes</a>
        </div>

        <a
            href="/onboarding"
            className="rounded-full px-5 py-3 text-sm font-semibold text-white"
            style={{ backgroundColor: colors.text }}
        >
        Get started
        </a>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-6 pb-20 pt-20 text-center md:pt-28">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <div
            className="mb-8 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium"
            style={{ backgroundColor: colors.secondary }}
          >
            <Sparkles size={16} />
            Built for students, by a student
          </div>

          <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-7xl">
            College is complicated.
            <span
              className="mt-2 block"
              style={{ color: colors.accent }}
            >
              Your future shouldn&apos;t be.
            </span>
          </h1>

          <p
            className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed md:text-xl"
            style={{ color: colors.muted }}
          >
            Plan your degree, explore your options, and graduate
            with confidence. Your entire academic journey,
            simplified.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
          <a
              href="/onboarding"
              className="flex items-center gap-2 rounded-full bg-[#C1D5AA] px-7 py-4 font-semibold text-[#263D30] transition hover:scale-105"
          >
            Find my path <ArrowUpRight size={19} />
          </a>

            <a
              href="#features"
              className="rounded-full border px-7 py-4 font-medium transition hover:opacity-70"
              style={{ borderColor: colors.accent }}
            >
              See how it works
            </a>
          </div>

          <p
            className="mt-5 text-sm"
            style={{ color: colors.muted }}
          >
            In development · Starting with Rutgers
          </p>
        </motion.div>
      </section>

      {/* Dashboard Preview */}
      <section id="preview" className="mx-auto max-w-5xl px-6 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="rounded-[32px] border p-5 shadow-xl md:p-10"
          style={{
            backgroundColor: colors.background,
            borderColor: colors.primary,
          }}
        >
          <div className="mb-8 flex items-center justify-between">
            <div className="flex gap-2">
              <div className="h-3 w-3 rounded-full bg-[#D5C4F5]" />
              <div className="h-3 w-3 rounded-full bg-[#F9E58B]" />
              <div className="h-3 w-3 rounded-full bg-[#C1D5AA]" />
            </div>

            <span className="text-xs opacity-60">
              Interactive demo
            </span>
          </div>

          <h2 className="text-3xl font-bold">
            Your future, mapped out.
          </h2>
          <p className="mt-2 opacity-70">
            Every credit brings you closer.
          </p>

          <div
            className="mt-7 rounded-3xl p-6 md:p-8"
            style={{ backgroundColor: colors.primary }}
          >
            <div className="flex items-center justify-between">
              <p className="font-semibold">Degree progress</p>
              <GraduationCap size={28} />
            </div>

            <div className="mt-5 flex items-end justify-between">
              <span className="text-5xl font-bold">65%</span>
              <span className="text-sm">78 / 120 credits</span>
            </div>

            <div className="mt-5 h-3 overflow-hidden rounded-full bg-black/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "65%" }}
                transition={{ duration: 1.4 }}
                className="h-full rounded-full"
                style={{ backgroundColor: colors.accent }}
              />
            </div>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-3xl bg-[#E6EDDE] p-6 text-[#263D30]">
              <CalendarDays size={24} />
              <p className="mt-3 text-sm">Graduation goal</p>
              <h3 className="mt-1 text-3xl font-bold">May 2028</h3>
            </div>

            <div className="rounded-3xl bg-[#FFF4C5] p-6 text-[#302D23]">
              <GraduationCap size={24} />
              <p className="mt-3 text-sm">Current GPA</p>
              <h3 className="mt-1 text-3xl font-bold">3.40</h3>
            </div>
          </div>

          <div
            className="mt-5 rounded-3xl p-6"
            style={{ backgroundColor: colors.secondary }}
          >
            <h3 className="mb-5 font-bold">Your upcoming semesters</h3>

            {[
              ["Spring 2027", "15 credits"],
              ["Fall 2027", "15 credits"],
              ["Spring 2028", "12 credits"],
            ].map(([semester, credits]) => (
              <div
                key={semester}
                className="flex items-center justify-between border-b border-black/10 py-4 last:border-0"
              >
                <span>{semester}</span>
                <span className="text-sm font-medium">{credits}</span>
              </div>
            ))}
          </div>

          <p className="mt-5 text-center text-xs opacity-60">
            Illustrative student data. Not an official degree audit.
          </p>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-16">
        <div className="mb-12 text-center">
          <h2 className="text-4xl font-bold tracking-tight">
            Less guessing. More graduating.
          </h2>
          <p className="mt-4 opacity-70">
            Everything you need to take control of your academic journey.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {features.map((feature) => (
            <motion.div
              key={feature.title}
              whileHover={{ y: -5 }}
              className="rounded-3xl p-8 text-[#35254D]"
              style={{ backgroundColor: feature.color }}
            >
              <feature.icon size={30} />
              <h3 className="mt-5 text-xl font-bold">
                {feature.title}
              </h3>
              <p className="mt-3 leading-relaxed opacity-80">
                {feature.description}
              </p>
              <p className="mt-5 text-xs font-medium">
                Planned product feature
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Theme Selection */}
      <section id="themes" className="mx-auto max-w-5xl px-6 py-24 text-center">
        <h2 className="text-4xl font-bold tracking-tight">
          Make it yours.
        </h2>

        <p className="mt-4 opacity-70">
          Three signature themes. One personalized experience.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {(
            [
              ["butter", "Butter Yellow"],
              ["lavender", "Lavender"],
              ["matcha", "Matcha Green"],
            ] as [Theme, string][]
          ).map(([key, name]) => (
            <button
              key={key}
              onClick={() => setTheme(key)}
              aria-pressed={theme === key}
              className="rounded-3xl border p-6 transition hover:-translate-y-1"
              style={{
                backgroundColor: themes[key].primary,
                color: themes[key].text,
                borderColor:
                  theme === key ? themes[key].accent : "transparent",
              }}
            >
              <div
                className="mb-5 rounded-2xl p-4 text-left"
                style={{ backgroundColor: themes[key].background }}
              >
                <Logo />
                <div className="mt-4 font-bold">Your progress</div>
                <div className="mt-2 text-3xl font-bold">65%</div>
                <div
                  className="mt-4 h-3 rounded-full"
                  style={{ backgroundColor: themes[key].primary }}
                />
              </div>

              <div className="flex items-center justify-center gap-2 font-semibold">
                {name}
                {theme === key && <Check size={18} />}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Closing Section */}
      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div
          className="rounded-[36px] px-8 py-16 text-center"
          style={{ backgroundColor: colors.primary }}
        >
          <h2 className="text-4xl font-bold">
            Your degree. Your pace. Your future.
          </h2>

          <p className="mt-4 opacity-80">
            College, on your terms.
          </p>

          <a
            href="#preview"
            className="mt-8 inline-flex items-center gap-2 rounded-full px-7 py-4 font-semibold text-white"
            style={{ backgroundColor: colors.text }}
          >
            Explore the demo <ArrowRight size={18} />
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 border-t border-black/10 px-6 py-8">
        <div className="flex items-center gap-3">
          <Logo />
          <span className="font-bold">degreepilot.</span>
        </div>

        <p className="text-sm opacity-60">
          Independent student planning tool. Not affiliated with Rutgers.
        </p>
      </footer>
    </main>
  );
}
