import type { Theme } from "@/types/student";

export const themes: Record<
  Theme,
  {
    name: string;
    background: string;
    primary: string;
    secondary: string;
    text: string;
    accent: string;
  }
> = {
  lavender: {
    name: "Lavender",
    background: "#FAF7FF",
    primary: "#D5C4F5",
    secondary: "#EDE5F7",
    text: "#35254D",
    accent: "#7050A2",
  },
  butter: {
    name: "Butter Yellow",
    background: "#FFFDF5",
    primary: "#F9E58B",
    secondary: "#F5F0DF",
    text: "#302D23",
    accent: "#79631D",
  },
  matcha: {
    name: "Matcha Green",
    background: "#F6F8F0",
    primary: "#C1D5AA",
    secondary: "#E6EDDE",
    text: "#263D30",
    accent: "#45633B",
  },
};
