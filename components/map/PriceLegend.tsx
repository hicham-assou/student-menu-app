import { StyleSheet, Text, View } from "react-native"
import { fonts, palette, radius, shadow } from "@/constants/theme"
import { TIER_STYLES } from "@/components/map/RestaurantMarker"

const ITEMS = [
    { tier: "low" as const, label: "moins de 7 €" },
    { tier: "mid" as const, label: "7 à 10 €" },
    { tier: "high" as const, label: "10 € +" },
]

export function PriceLegend() {
    return (
        <View style={[styles.container, shadow.soft]}>
            {ITEMS.map((it) => {
                const s = TIER_STYLES[it.tier]
                return (
                    <View key={it.tier} style={styles.item}>
                        <View style={[styles.swatch, { backgroundColor: s.bg, borderColor: s.border }]} />
                        <Text style={styles.text}>{it.label}</Text>
                    </View>
                )
            })}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: radius.md,
        backgroundColor: "rgba(255,255,255,0.95)",
    },
    item: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
    },
    swatch: {
        width: 12,
        height: 12,
        borderRadius: 4,
        borderWidth: 2,
    },
    text: {
        fontFamily: fonts.semibold,
        fontSize: 12,
        color: palette.ink,
    },
})
