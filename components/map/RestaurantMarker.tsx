import { memo, useEffect, useState } from "react"
import { PixelRatio, Platform, StyleSheet, View } from "react-native"
import { Marker } from "react-native-maps"
import { MarkerArt, MARKER_H, MARKER_W, TIER_STYLES, type MarkerSpec, type PriceTier } from "@/components/map/markerArt"
import { palette } from "@/constants/theme"
import type { Restaurant } from "@/types"

export { TIER_STYLES, type PriceTier }

interface RestaurantMarkerProps {
    restaurant: Restaurant
    selected: boolean
    spec: MarkerSpec
    /**
     * Android uniquement (voir useMarkerImages) : image PNG de l'épingle.
     * undefined = encore en préparation, null = la conversion a échoué.
     */
    imageUri?: string | null
    onPress: (restaurant: Restaurant) => void
}

// Épingle de secours sur Android : un rond qui tient dans l'image de
// 100 × 100 pixels physiques que react-native-maps capture.
const FALLBACK_BOX = Math.floor(100 / PixelRatio.get())

function RestaurantMarkerInner({ restaurant, selected, spec, imageUri, onPress }: RestaurantMarkerProps) {
    // Pour les épingles dessinées en vue (iOS, secours Android) : on re-capture
    // brièvement à l'apparition / au changement d'état, puis on coupe.
    const [tracks, setTracks] = useState(true)
    useEffect(() => {
        setTracks(true)
        const timer = setTimeout(() => setTracks(false), 700)
        return () => clearTimeout(timer)
    }, [spec.key, imageUri])

    const common = {
        coordinate: { latitude: restaurant.latitude, longitude: restaurant.longitude },
        onPress: (e: { stopPropagation?: () => void }) => {
            e.stopPropagation?.()
            onPress(restaurant)
        },
        zIndex: selected ? 10 : 1,
    }

    if (Platform.OS === "android") {
        // Image pas encore prête : on n'affiche rien plutôt qu'une épingle rouge Google
        if (imageUri === undefined) return null

        if (imageUri) {
            return (
                <Marker
                    {...common}
                    image={{ uri: imageUri }}
                    // La pointe de la bulle est posée sur les coordonnées GPS
                    anchor={{ x: 0.5, y: 1 }}
                    tracksViewChanges={false}
                />
            )
        }

        const tier = selected ? { bg: palette.tomato, border: palette.white } : TIER_STYLES[spec.tier]
        return (
            <Marker {...common} anchor={{ x: 0.5, y: 0.5 }} tracksViewChanges={tracks}>
                <View collapsable={false} style={[styles.fallbackBox, { width: FALLBACK_BOX, height: FALLBACK_BOX }]}>
                    <View style={[styles.fallbackDot, { backgroundColor: tier.bg, borderColor: tier.border }]} />
                </View>
            </Marker>
        )
    }

    // iOS : les vues personnalisées s'affichent en entier, on dessine directement
    return (
        <Marker {...common} anchor={{ x: 0.5, y: 1 }} tracksViewChanges={tracks}>
            <View collapsable={false} style={styles.box}>
                <MarkerArt spec={spec} />
            </View>
        </Marker>
    )
}

export const RestaurantMarker = memo(RestaurantMarkerInner)

const styles = StyleSheet.create({
    box: {
        width: MARKER_W,
        height: MARKER_H,
        backgroundColor: "transparent",
    },
    fallbackBox: {
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "transparent",
    },
    fallbackDot: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2.5,
    },
})
