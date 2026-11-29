// Design system « Étiquette » : le prix d'abord, comme sur l'étiquette d'un marché.
// Fond papier, encre pour le texte et les actions principales, moutarde pour
// les prix et la sélection, tomate pour les favoris et les actions sensibles.

import { Platform, type TextStyle, type ViewStyle } from "react-native"

export const palette = {
    ink: "#17150F",
    paper: "#F5F3EE",
    white: "#FFFFFF",
    mustard: "#FFC93C",
    mustardSoft: "#FFF1C7",
    mustardDark: "#7A4E00",
    tomato: "#D63A24",
    tomatoDark: "#B52F1B",
    tomatoSoft: "#FBE4DF",
    muted: "#6B675E",
    body: "#3B3832",
    line: "#E6E2D9",
    lineSoft: "#F0ECE4",
    sand: "#E9E5DC",
    sandText: "#4A463F",
    switchOff: "#D9D4C9",
    placeholder: "#8A857B",
    green: "#1F7A4D",
    greenDot: "#2BA866",
    greenSoft: "#DDF1E5",
    greenDark: "#155C38",
    amber: "#8F5400",
    amberDot: "#E89B0C",
    closedDot: "#A8A398",
    star: "#E0A100",
    location: "#2F6FED",
    inkOverlay: "rgba(23,21,15,0.55)",
}

export const fonts = {
    display: "BricolageGrotesque_800ExtraBold",
    displayBold: "BricolageGrotesque_700Bold",
    regular: "Inter_400Regular",
    medium: "Inter_500Medium",
    semibold: "Inter_600SemiBold",
    bold: "Inter_700Bold",
}

/** Styles de texte réutilisables (taille + police). La couleur par défaut est l'encre. */
export const type = {
    screenTitle: { fontFamily: fonts.display, fontSize: 34, lineHeight: 36, letterSpacing: -1.1, color: palette.ink },
    hero: { fontFamily: fonts.display, fontSize: 38, lineHeight: 40, letterSpacing: -1.2, color: palette.ink },
    section: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, letterSpacing: -0.5, color: palette.ink },
    cardTitle: { fontFamily: fonts.displayBold, fontSize: 20, lineHeight: 24, letterSpacing: -0.3, color: palette.ink },
    subTitle: { fontFamily: fonts.displayBold, fontSize: 18, lineHeight: 22, color: palette.ink },
    body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, color: palette.ink },
    bodyMedium: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, color: palette.ink },
    bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 22, color: palette.ink },
    meta: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18, color: palette.muted },
    label: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18, color: palette.ink },
    caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16, color: palette.muted },
    eyebrow: {
        fontFamily: fonts.bold,
        fontSize: 12,
        lineHeight: 16,
        letterSpacing: 1,
        textTransform: "uppercase",
        color: palette.muted,
    },
} satisfies Record<string, TextStyle>

export const radius = {
    sm: 10,
    md: 14,
    lg: 16,
    xl: 20,
    card: 24,
    sheet: 28,
    pill: 999,
}

export const shadow = {
    card: Platform.select<ViewStyle>({
        ios: {
            shadowColor: palette.ink,
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.12,
            shadowRadius: 18,
        },
        default: { elevation: 3 },
    }),
    float: Platform.select<ViewStyle>({
        ios: {
            shadowColor: palette.ink,
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: 0.25,
            shadowRadius: 20,
        },
        default: { elevation: 10 },
    }),
    soft: Platform.select<ViewStyle>({
        ios: {
            shadowColor: palette.ink,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.12,
            shadowRadius: 6,
        },
        default: { elevation: 2 },
    }),
} as const

/** Marge du bas à laisser sous les listes des onglets (barre flottante). */
export const TAB_BAR_SPACE = 110
