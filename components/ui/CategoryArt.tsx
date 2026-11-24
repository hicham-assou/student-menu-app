import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native"
import Svg, { Circle, Path } from "react-native-svg"
import type { Restaurant } from "@/types"

// Une teinte + une icône par cuisine. Sert de visuel quand le resto n'a pas de photo.
export const CATEGORY_TINTS: Record<string, { bg: string; fg: string }> = {
    kebab: { bg: "#F6D7C8", fg: "#B4532F" },
    pizza: { bg: "#FBE0C2", fg: "#A8611B" },
    burger: { bg: "#EADFCB", fg: "#8A4B2A" },
    asian: { bg: "#CFE3EE", fg: "#2F6A8A" },
    sandwich: { bg: "#F3E7C9", fg: "#8F6A12" },
    healthy: { bg: "#D5E3CF", fg: "#3E7A3A" },
    pasta: { bg: "#F7E7B0", fg: "#8F6A0E" },
    tacos: { bg: "#DCD9F0", fg: "#5B55A0" },
    sushi: { bg: "#F5D5DC", fg: "#A23B57" },
    chicken: { bg: "#F8DCC0", fg: "#9A5418" },
    bakery: { bg: "#EFE2CF", fg: "#8A5A2B" },
    other: { bg: "#E6E2D9", fg: "#4A463F" },
}

export function getCategoryTint(categoryId?: string | null) {
    return CATEGORY_TINTS[categoryId ?? "other"] ?? CATEGORY_TINTS.other
}

interface IconProps {
    category?: string | null
    size?: number
    color: string
    strokeWidth?: number
}

/** Icône au trait d'une catégorie de cuisine (remplace les emojis). */
export function CategoryIcon({ category, size = 24, color, strokeWidth = 1.8 }: IconProps) {
    const common = {
        fill: "none",
        stroke: color,
        strokeWidth,
        strokeLinecap: "round" as const,
        strokeLinejoin: "round" as const,
    }
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
            {renderPaths(category ?? "other", common, color)}
        </Svg>
    )
}

function renderPaths(category: string, p: any, color: string) {
    switch (category) {
        case "kebab":
            return <Path {...p} d="M12 3c1 3.5 6 5.5 6 11a6 6 0 0 1-12 0c0-3 1.5-4.5 3-6 .5 2 1.5 3 3 3-1-3 0-6 0-8z" />
        case "pizza":
            return (
                <>
                    <Path {...p} d="M12 21 3.5 6.5a16 16 0 0 1 17 0z" />
                    <Path {...p} d="M5 9.2a13 13 0 0 1 14 0" />
                    <Circle cx={10} cy={12} r={1} fill={color} />
                    <Circle cx={13.5} cy={15} r={1} fill={color} />
                </>
            )
        case "burger":
            return (
                <>
                    <Path {...p} d="M4 11a8 6 0 0 1 16 0z" />
                    <Path {...p} d="M3 14.5h18" />
                    <Path {...p} d="M4 18h16v.5a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 18.5z" />
                </>
            )
        case "asian":
            return (
                <>
                    <Path {...p} d="M3 11h18a9 9 0 0 1-18 0z" />
                    <Path {...p} d="M14 8l7-5M11 8l6-5" />
                </>
            )
        case "sandwich":
            return (
                <>
                    <Path {...p} d="M3 14 12 5l9 9z" />
                    <Path {...p} d="M3 14h18v3H3z" />
                    <Path {...p} d="M7 17v2M17 17v2" />
                </>
            )
        case "healthy":
            return (
                <>
                    <Path {...p} d="M5 19C5 10 11 5 20 5c0 9-6 14-15 14z" />
                    <Path {...p} d="M5 19l8-8" />
                </>
            )
        case "pasta":
            return <Path {...p} d="M8 3v6a4 4 0 0 0 8 0V3M12 3v6M12 13v8" />
        case "tacos":
            return (
                <>
                    <Path {...p} d="M3 17a9 9 0 0 1 18 0z" />
                    <Path {...p} d="M7 13.5c1-1 2 0 3-1s2 0 3-1 2 0 3-1" />
                </>
            )
        case "sushi":
            return (
                <>
                    <Path {...p} d="M5 9a7 3 0 1 0 14 0 7 3 0 1 0-14 0z" />
                    <Path {...p} d="M5 9v6c0 1.7 3.1 3 7 3s7-1.3 7-3V9" />
                    <Path {...p} d="M10 9a2 1 0 1 0 4 0 2 1 0 1 0-4 0z" />
                </>
            )
        case "chicken":
            return (
                <>
                    <Path {...p} d="M15 4a5 5 0 0 1 0 10c-1.3 0-2.5-.5-3.4-1.3L9 15.3" />
                    <Path {...p} d="M11.6 12.7A5 5 0 0 1 15 4" />
                    <Path {...p} d="M9 15.3l-1.2 1.2a1.6 1.6 0 1 1-2.3 2.3 1.6 1.6 0 1 1-2.3-2.3 1.6 1.6 0 0 1 2.3 0l1.2-1.2" />
                </>
            )
        case "bakery":
            return (
                <>
                    <Path {...p} d="M3 15c1.5-5 16.5-5 18 0" />
                    <Path {...p} d="M6 15.5c1-3.5 11-3.5 12 0" />
                    <Path {...p} d="M9 11.5l1 4M15 11.5l-1 4M12 10.5v5" />
                </>
            )
        default:
            return (
                <>
                    <Path {...p} d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10" />
                    <Path {...p} d="M17 3c-2 0-3 2-3 5s1 4 3 4v9" />
                </>
            )
    }
}

interface VisualProps {
    restaurant: Pick<Restaurant, "image" | "categories">
    style?: StyleProp<ViewStyle>
    iconSize?: number
    /** Atténue le visuel (resto fermé, par ex.) */
    dimmed?: boolean
}

/** Photo du resto si elle existe, sinon une tuile teintée avec l'icône de sa cuisine. */
export function RestaurantVisual({ restaurant, style, iconSize = 64, dimmed }: VisualProps) {
    const category = restaurant.categories?.[0]
    const tint = getCategoryTint(category)
    if (restaurant.image) {
        return (
            <View style={[styles.base, style, dimmed && styles.dimmed]}>
                <Image source={{ uri: restaurant.image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            </View>
        )
    }
    return (
        <View style={[styles.base, { backgroundColor: tint.bg }, style, dimmed && styles.dimmed]}>
            <CategoryIcon category={category} size={iconSize} color={tint.fg} strokeWidth={iconSize > 48 ? 1.2 : 1.6} />
        </View>
    )
}

const styles = StyleSheet.create({
    base: {
        overflow: "hidden",
        alignItems: "center",
        justifyContent: "center",
    },
    dimmed: {
        opacity: 0.6,
    },
})
