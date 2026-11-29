import { createContext, useContext } from "react";
import { loadFont as loadPoppins } from "@remotion/google-fonts/Poppins";
import { loadFont as loadBebas } from "@remotion/google-fonts/BebasNeue";

export const poppins = loadPoppins("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["latin"],
}).fontFamily;

export const bebas = loadBebas("normal", { weights: ["400"], subsets: ["latin"] }).fontFamily;

export type Theme = {
  /** background center color */
  bg: string;
  /** background edge color */
  dark: string;
  /** sunburst ray color (low alpha) */
  ray: string;
  /** kicker text, timeline dot, crest text */
  accent: string;
  /** price card fill / caption strip */
  cardFill: string;
  /** card borders, discount note */
  cardBorder: string;
};

export const THEMES = {
  purple: { bg: "#2a1a4a", dark: "#0c0a14", ray: "rgba(170,120,255,0.10)", accent: "#a27bff", cardFill: "#4a2f8a", cardBorder: "#b393ff" },
  red: { bg: "#5a1a14", dark: "#120808", ray: "rgba(255,110,80,0.11)", accent: "#ef5a40", cardFill: "#7a2418", cardBorder: "#ff8f74" },
  blue: { bg: "#2a3570", dark: "#0a0c18", ray: "rgba(120,150,255,0.10)", accent: "#5b86ff", cardFill: "#2c3f9a", cardBorder: "#86a6ff" },
  gold: { bg: "#6b4a12", dark: "#140e04", ray: "rgba(255,200,80,0.12)", accent: "#f5b82e", cardFill: "#6e4c12", cardBorder: "#e8b950" },
  violet: { bg: "#2c2a6a", dark: "#0a0a1c", ray: "rgba(150,145,255,0.10)", accent: "#8f8cff", cardFill: "#3a3790", cardBorder: "#aaa7ff" },
  teal: { bg: "#0f4a4a", dark: "#041010", ray: "rgba(80,230,210,0.09)", accent: "#2fd3c4", cardFill: "#0f5a55", cardBorder: "#62e9db" },
  green: { bg: "#0f4a24", dark: "#04100a", ray: "rgba(80,230,130,0.09)", accent: "#2ecc71", cardFill: "#13602f", cardBorder: "#6be89c" },
} satisfies Record<string, Theme>;

export type ThemeName = keyof typeof THEMES;

export const COLORS = {
  cream: "#f3ead6",
  serverGreen: "#27ae60",
  stampRed: "#e5392b",
  calendarRed: "#e8402a",
  gold: "#f5b82e",
  panel: "rgba(14,14,18,0.92)",
  subtitleBox: "rgba(12,12,14,0.86)",
};

const ThemeCtx = createContext<Theme>(THEMES.red);
export const ThemeProvider = ThemeCtx.Provider;
export const useTheme = () => useContext(ThemeCtx);
