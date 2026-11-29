import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View, type StyleProp, type ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { fonts, palette, radius } from "@/constants/theme"

type Variant = "primary" | "secondary" | "outline" | "mustard" | "ghost" | "danger"

interface ButtonProps {
    title: string
    onPress: () => void
    variant?: Variant
    loading?: boolean
    disabled?: boolean
    icon?: keyof typeof Ionicons.glyphMap
    iconRight?: keyof typeof Ionicons.glyphMap
    size?: "md" | "sm"
    style?: StyleProp<ViewStyle>
}

const VARIANTS: Record<Variant, { bg: string; fg: string; border?: string }> = {
    primary: { bg: palette.ink, fg: palette.white },
    secondary: { bg: palette.white, fg: palette.ink, border: palette.ink },
    outline: { bg: palette.white, fg: palette.ink, border: palette.ink },
    mustard: { bg: palette.mustard, fg: palette.ink },
    ghost: { bg: "transparent", fg: palette.ink },
    danger: { bg: "transparent", fg: palette.tomatoDark },
}

/** Bouton du design « Étiquette » : encre par défaut, contour encre en secondaire. */
export function Button({
    title,
    onPress,
    variant = "primary",
    loading = false,
    disabled = false,
    icon,
    iconRight,
    size = "md",
    style,
}: ButtonProps) {
    const v = VARIANTS[variant]
    const height = size === "sm" ? 44 : 56
    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled || loading}
            accessibilityRole="button"
            accessibilityState={{ disabled: disabled || loading, busy: loading }}
            style={[
                styles.button,
                {
                    height,
                    backgroundColor: v.bg,
                    borderWidth: v.border ? 1.5 : 0,
                    borderColor: v.border,
                    borderRadius: size === "sm" ? radius.md : radius.lg,
                },
                (disabled || loading) && styles.disabled,
                style,
            ]}
            activeOpacity={0.85}
        >
            {loading ? (
                <ActivityIndicator color={v.fg} />
            ) : (
                <View style={styles.row}>
                    {icon ? <Ionicons name={icon} size={size === "sm" ? 16 : 18} color={v.fg} /> : null}
                    <Text style={[styles.text, { color: v.fg, fontSize: size === "sm" ? 14 : 16 }]}>{title}</Text>
                    {iconRight ? <Ionicons name={iconRight} size={18} color={v.fg} /> : null}
                </View>
            )}
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    button: {
        paddingHorizontal: 18,
        alignItems: "center",
        justifyContent: "center",
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    disabled: {
        opacity: 0.5,
    },
    text: {
        fontFamily: fonts.semibold,
    },
})
