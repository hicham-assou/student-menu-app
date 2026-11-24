import { memo, useEffect, useState } from "react"
import { StyleSheet, View } from "react-native"
import { Marker } from "react-native-maps"
import Svg, { G, Path, Text as SvgText } from "react-native-svg"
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
    low: { bg: palette.mustard, fg: palette.ink, border: palette.ink },
    mid: { bg: palette.white, fg: palette.ink, border: palette.ink },
    high: { bg: palette.ink, fg: palette.white, border: palette.ink },
    unknown: { bg: palette.white, fg: palette.muted, border: palette.line },
}

// Sur Android, Google Maps transforme la vue du marqueur en image. Avec des
// View + Text imbriqués, cette image était coupée (on ne voyait que « 7, »).
// Comme l'ancienne épingle ronde, tout est donc dessiné dans UN SEUL Svg de
// taille fixe : la bulle, la pointe et le prix.
const BOX_W = 96
const BOX_H = 52

// Largeur approximative des caractères de Bricolage Grotesque ExtraBold, en em.
// Sert seulement à dimensionner la bulle : le texte, lui, est centré.
function estimateTextWidth(text: string, fontSize: number) {
    let em = 0
    for (const ch of text) {
        if (ch >= "0" && ch <= "9") em += 0.6
        else if (ch === "," || ch === "." || ch === " " || ch === " ") em += 0.27
        else if (ch === "€") em += 0.64
        else em += 0.6
    }
    return em * fontSize * 1.06
}

/** Contour d'une bulle arrondie avec une pointe en bas, centrée dans la boîte. */
function bubblePath(width: number, height: number, tailW: number, tailH: number, inset: number) {
    const cx = BOX_W / 2
    const x0 = cx - width / 2
    const x1 = cx + width / 2
    const y1 = BOX_H - inset - tailH - 1
    const y0 = y1 - height
    const r = height / 2
    return [
        `M${x0 + r} ${y0}`,
        `H${x1 - r}`,
        `A${r} ${r} 0 0 1 ${x1 - r} ${y1}`,
        `H${cx + tailW}`,
        `L${cx} ${y1 + tailH}`,
        `L${cx - tailW} ${y1}`,
        `H${x0 + r}`,
        `A${r} ${r} 0 0 1 ${x0 + r} ${y0}`,
        "Z",
    ].join(" ")
}

function RestaurantMarkerInner({ restaurant, selected, minPrice, tier, onPress }: RestaurantMarkerProps) {
    const s = selected ? { bg: palette.tomato, fg: palette.white, border: palette.white } : TIER_STYLES[tier]

    // Re-capture l'image brièvement à l'apparition / au changement d'état,
    // puis on coupe (perf + anti-scintillement).
    const [tracks, setTracks] = useState(true)
    useEffect(() => {
        setTracks(true)
        const timer = setTimeout(() => setTracks(false), 700)
        return () => clearTimeout(timer)
    }, [selected, tier, minPrice])

    const label = minPrice != null ? formatEuro(minPrice) : ""
    const fontSize = selected ? 15 : 13
    const height = selected ? 34 : 28
    const strokeW = selected ? 2.5 : 2
    const padX = selected ? 12 : 10
    const contentW = label ? estimateTextWidth(label, fontSize) : 16
    const width = Math.min(BOX_W - 6, Math.max(height + 8, contentW + padX * 2))
    const tailW = selected ? 7 : 6
    const tailH = selected ? 8 : 7

    const d = bubblePath(width, height, tailW, tailH, strokeW / 2)
    const y1 = BOX_H - strokeW / 2 - tailH - 1
    const centerY = y1 - height / 2

    return (
        <Marker
            coordinate={{ latitude: restaurant.latitude, longitude: restaurant.longitude }}
            onPress={(e) => {
                e.stopPropagation?.()
                onPress(restaurant)
            }}
            // La pointe de la bulle est posée sur les coordonnées GPS
            anchor={{ x: 0.5, y: 1 }}
            tracksViewChanges={tracks}
            zIndex={selected ? 10 : 1}
        >
            <View collapsable={false} style={styles.box}>
                <Svg width={BOX_W} height={BOX_H} viewBox={`0 0 ${BOX_W} ${BOX_H}`}>
                    {/* Ombre portée façon autocollant */}
                    <Path d={d} fill="rgba(23,21,15,0.22)" transform="translate(0 2)" />
                    <Path d={d} fill={s.bg} stroke={s.border} strokeWidth={strokeW} strokeLinejoin="round" />
                    {label ? (
                        <SvgText
                            x={BOX_W / 2}
                            y={centerY + fontSize * 0.36}
                            fill={s.fg}
                            fontSize={fontSize}
                            fontFamily={fonts.display}
                            textAnchor="middle"
                        >
                            {label}
                        </SvgText>
                    ) : (
                        // Pas de prix connu : petits couverts
                        <G transform={`translate(${BOX_W / 2 - 7} ${centerY - 7}) scale(${14 / 24})`}>
                            <Path
                                d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 2-3 5s1 4 3 4v9"
                                fill="none"
                                stroke={s.fg}
                                strokeWidth={2.6}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </G>
                    )}
                </Svg>
            </View>
        </Marker>
    )
}

export const RestaurantMarker = memo(RestaurantMarkerInner)

const styles = StyleSheet.create({
    box: {
        width: BOX_W,
        height: BOX_H,
        backgroundColor: "transparent",
    },
})
