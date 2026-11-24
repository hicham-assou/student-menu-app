import { memo, useEffect, useState } from "react"
import { StyleSheet, Text, View } from "react-native"
import { Marker } from "react-native-maps"
import { Ionicons } from "@expo/vector-icons"
import { fonts, palette } from "@/constants/theme"
import { formatEuro } from "@/components/ui/kit"
import type { Restaurant } from "@/types"

export type PriceTier = "low" | "mid" | "high" | "unknown"

interface RestaurantMarkerProps {
    restaurant: Restaurant
    selected: boolean
    minPrice: number | null
    tier: PriceTier
    onPress: (restaurant: Restaurant) => void
}

// Couleurs par tranche de prix : du clair (pas cher) au foncé (plus cher),
// pour qu'on les distingue aussi par la luminosité.
export const TIER_STYLES: Record<PriceTier, { bg: string; fg: string; border: string }> = {
    low: { bg: palette.mustard, fg: palette.ink, border: palette.mustard },
    mid: { bg: palette.white, fg: palette.ink, border: palette.ink },
    high: { bg: palette.ink, fg: palette.white, border: palette.ink },
    unknown: { bg: palette.white, fg: palette.muted, border: palette.line },
}

// Boîte FIXE (jamais redimensionnée) : l'état sélectionné est dessiné à
// l'intérieur, donc aucun re-layout cassé sur Android.
const BOX_W = 92
const BOX_H = 50

function RestaurantMarkerInner({ restaurant, selected, minPrice, tier, onPress }: RestaurantMarkerProps) {
    const s = selected ? { bg: palette.tomato, fg: palette.white, border: palette.white } : TIER_STYLES[tier]

    // Re-capture le bitmap brièvement à l'apparition / au changement d'état,
    // puis on coupe (perf + anti-flicker).
    const [tracks, setTracks] = useState(true)
    useEffect(() => {
        setTracks(true)
        const timer = setTimeout(() => setTracks(false), 600)
        return () => clearTimeout(timer)
    }, [selected, tier, minPrice])

    return (
        <Marker
            coordinate={{ latitude: restaurant.latitude, longitude: restaurant.longitude }}
            onPress={(e) => {
                e.stopPropagation?.()
                onPress(restaurant)
            }}
            // La pointe de l'épingle est posée sur les coordonnées GPS
            anchor={{ x: 0.5, y: 1 }}
            tracksViewChanges={tracks}
            zIndex={selected ? 10 : 1}
        >
            <View collapsable={false} style={styles.box}>
                <View
                    style={[
                        styles.pill,
                        selected ? styles.pillSelected : null,
                        { backgroundColor: s.bg, borderColor: s.border },
                    ]}
                >
                    {minPrice != null ? (
                        <Text style={[styles.price, selected && styles.priceSelected, { color: s.fg }]}>
                            {formatEuro(minPrice)}
                        </Text>
                    ) : (
                        <Ionicons name="restaurant" size={14} color={s.fg} />
                    )}
                </View>
                <View
                    style={[
                        styles.pointer,
                        selected && styles.pointerSelected,
                        { backgroundColor: s.bg, borderColor: s.border },
                    ]}
                />
            </View>
        </Marker>
    )
}

export const RestaurantMarker = memo(RestaurantMarkerInner)

const styles = StyleSheet.create({
    box: {
        width: BOX_W,
        height: BOX_H,
        alignItems: "center",
        justifyContent: "flex-end",
        backgroundColor: "transparent",
    },
    pill: {
        minWidth: 44,
        height: 28,
        paddingHorizontal: 9,
        borderRadius: 14,
        borderWidth: 2,
        alignItems: "center",
        justifyContent: "center",
    },
    pillSelected: {
        height: 36,
        borderRadius: 18,
        borderWidth: 3,
        paddingHorizontal: 12,
    },
    price: {
        fontFamily: fonts.display,
        fontSize: 13,
    },
    priceSelected: {
        fontSize: 16,
    },
    pointer: {
        width: 9,
        height: 9,
        marginTop: -6,
        marginBottom: 2,
        borderRightWidth: 2,
        borderBottomWidth: 2,
        transform: [{ rotate: "45deg" }],
    },
    pointerSelected: {
        width: 12,
        height: 12,
        marginTop: -8,
        borderRightWidth: 3,
        borderBottomWidth: 3,
    },
})
