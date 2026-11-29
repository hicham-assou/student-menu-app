import { Image, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from "react-native"
import type { Restaurant } from "@/types"

// Une teinte + une illustration par cuisine. Sert de visuel quand le resto n'a pas de photo.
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

// Illustrations en couleur, une par cuisine.
const CATEGORY_IMAGES: Record<string, ImageSourcePropType> = {
    kebab: require("@/assets/images/categories/kebab.png"),
    pizza: require("@/assets/images/categories/pizza.png"),
    burger: require("@/assets/images/categories/burger.png"),
    asian: require("@/assets/images/categories/asian.png"),
    sandwich: require("@/assets/images/categories/sandwich.png"),
    healthy: require("@/assets/images/categories/healthy.png"),
    pasta: require("@/assets/images/categories/pasta.png"),
    tacos: require("@/assets/images/categories/tacos.png"),
    sushi: require("@/assets/images/categories/sushi.png"),
    chicken: require("@/assets/images/categories/chicken.png"),
    bakery: require("@/assets/images/categories/bakery.png"),
    other: require("@/assets/images/categories/other.png"),
}

interface IconProps {
    category?: string | null
    size?: number
    /** Ne sert qu'à l'icône « autre » (couverts), qui est monochrome. */
    color?: string
}

/** Illustration d'une catégorie de cuisine. */
export function CategoryIcon({ category, size = 24, color }: IconProps) {
    const key = category && CATEGORY_IMAGES[category] ? category : "other"
    return (
        <Image
            source={CATEGORY_IMAGES[key]}
            style={[{ width: size, height: size }, key === "other" && color ? { tintColor: color } : null]}
            resizeMode="contain"
            accessibilityIgnoresInvertColors
        />
    )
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
            <CategoryIcon category={category} size={iconSize} color={tint.fg} />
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
