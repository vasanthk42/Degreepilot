"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { X, Plus, Check } from "lucide-react";
import type { Course, Grade, CourseStatus } from "@/types/course";
import type { Theme } from "@/types/student";
import { themes } from "@/lib/themes";

interface CourseFormProps {
  theme: Theme;
  course?: Course;
  onSave: (course: Course) => void;
  onCancel: () => void;
}

export default function CourseForm({
  theme,
  course,
  onSave,
  onCancel,
}: CourseFormProps) {
  const colors = themes[theme];

  const [code, setCode] = useState(course?.code ?? "");
  const [name, setName] = useState(course?.name ?? "");
  const [credits, setCredits] = useState(course?.credits ?? 3);
  const [semester, setSemester] = useState(
    course?.semester ?? "Fall 2026"
  );
  const [grade, setGrade] = useState<Grade>(
    course?.grade ?? "A"
  );
  const [status, setStatus] = useState<CourseStatus>(
    course?.status ?? "completed"
  );

  const semesters = Array.from(
    { length: 16 },
    (_, i) => 2018 + i
  ).flatMap((year) =>
    ["Winter", "Spring", "Summer", "Fall"].map(
      (term) => `${term} ${year}`
    )
  );

  const grades: Grade[] = [
    "A", "B+", "B", "C+", "C", "D", "F", "P"
  ];

  const inputClass =
    "w-full rounded-xl border border-black/10 px-4 py-3 outline-none focus:ring-2 focus:ring-black/10";

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!code.trim() || !name.trim()) return;
    if (!Number.isFinite(credits) || credits <= 0) return;

    onSave({
      id: course?.id ?? crypto.randomUUID(),
      code: code.trim().toUpperCase(),
      name: name.trim(),
      credits,
      semester,
      status,
      grade:
        status === "withdrawn"
          ? "W"
          : status === "completed"
          ? grade
          : "IP",
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-form-title"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 shadow-xl sm:p-8"
        style={{
          backgroundColor: colors.background,
          color: colors.text,
        }}
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2
              id="course-form-title"
              className="text-2xl font-bold"
            >
              {course ? "Edit course" : "Add a course"}
            </h2>
            <p className="mt-1 text-sm opacity-60">
              Build your academic journey.
            </p>
          </div>

          <button
            type="button"
            aria-label="Close course form"
            onClick={onCancel}
            className="rounded-full p-2 hover:bg-black/5"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">
              Course code
            </label>
            <input
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="01:198:111"
              className={inputClass}
              style={{ backgroundColor: colors.secondary }}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Course name
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Introduction to Computer Science"
              className={inputClass}
              style={{ backgroundColor: colors.secondary }}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Credits
              </label>
              <input
                required
                type="number"
                min={0.5}
                max={12}
                step={0.5}
                value={credits}
                onChange={(e) =>
                  setCredits(Number(e.target.value))
                }
                className={inputClass}
                style={{ backgroundColor: colors.secondary }}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Semester
              </label>
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className={inputClass}
                style={{ backgroundColor: colors.secondary }}
              >
                {semesters.map((term) => (
                  <option key={term}>{term}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Course status
            </label>
            <select
              value={status}
              onChange={(e) => {
                const next = e.target.value as CourseStatus;
                setStatus(next);

                if (next === "completed") {
                  setGrade("A");
                }
              }}
              className={inputClass}
              style={{ backgroundColor: colors.secondary }}
            >
              <option value="completed">Completed</option>
              <option value="in-progress">In progress</option>
              <option value="planned">Planned</option>
              <option value="withdrawn">Withdrawn</option>
            </select>
          </div>

          {status === "completed" && (
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Final grade
              </label>

              <div className="grid grid-cols-4 gap-2">
                {grades.map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={grade === item}
                    onClick={() => setGrade(item)}
                    className="rounded-xl border py-3 font-semibold transition hover:scale-105"
                    style={{
                      backgroundColor:
                        grade === item
                          ? colors.primary
                          : colors.secondary,
                      borderColor:
                        grade === item
                          ? colors.accent
                          : "transparent",
                    }}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 rounded-full border border-black/10 px-5 py-3 font-semibold"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 font-semibold"
              style={{ backgroundColor: colors.primary }}
            >
              {course ? <Check size={18} /> : <Plus size={18} />}
              {course ? "Save changes" : "Add course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
