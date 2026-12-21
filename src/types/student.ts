export type Theme = "lavender" | "butter" | "matcha";

export type Major = "csba" | "csbs" | "iti" | "undecided";

export interface Student {
  name: string;
  university: string;
  major: Major;
  graduation: string;
  theme: Theme;
}

export const majorNames: Record<Major, string> = {
  csba: "Computer Science — BA",
  csbs: "Computer Science — BS",
  iti: "Information Technology and Informatics",
  undecided: "Undecided",
};
