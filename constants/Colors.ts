import { palette } from "./theme"

// Couleurs historiques, alignées sur le design « Étiquette ».
// Pour les nouveaux écrans, utiliser directement `palette` dans constants/theme.ts.

export const Colors = {
    light: {
        text: palette.ink,
        textSecondary: palette.muted,
        background: palette.paper,
        surface: palette.white,
        primary: palette.ink,
        border: palette.line,
        tabIconDefault: "rgba(255,255,255,0.74)",
        tabIconSelected: palette.ink,
        error: palette.tomatoDark,
    },
    dark: {
        text: "#F8FAFC",
        textSecondary: "#94A3B8",
        background: "#0F172A",
        surface: "#1E293B",
        primary: "#FB923C",
        border: "#334155",
        tabIconDefault: "#64748B",
        tabIconSelected: "#FB923C",
        error: "#de1c1c",
    },
}
