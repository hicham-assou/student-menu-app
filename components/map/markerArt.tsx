import type { Ref } from "react"
import Svg, { G, Path, Text as SvgText } from "react-native-svg"
import { fonts, palette } from "@/constants/theme"
import { formatEuro } from "@/components/ui/kit"

export type PriceTier = "low" | "mid" | "high" | "unknown"

// Couleurs par tranche de prix : du clair (pas cher) au foncé (plus cher),
// pour qu'on les distingue aussi par la luminosité.
export const TIER_STYLES: Record<PriceTier, { bg: string; fg: string; border: string }> = {
    low: { bg: palette.mustard, fg: palette.ink, border: palette.ink },
    mid: { bg: palette.white, fg: palette.ink, border: palette.ink },
    high: { bg: palette.ink, fg: palette.white, border: palette.ink },
    unknown: { bg: palette.white, fg: palette.muted, border: palette.line },
}

/** Taille fixe de l'épingle (bulle + pointe), en dp. */
export const MARKER_W = 96
export const MARKER_H = 52

export interface MarkerSpec {
    /** Identifie le dessin : deux restos au même prix et même état partagent la même image. */
    key: string
    label: string
    tier: PriceTier
    selected: boolean
}

export function markerSpec(minPrice: number | null, tier: PriceTier, selected: boolean): MarkerSpec {
    const label = minPrice != null ? formatEuro(minPrice) : ""
    return { key: `${tier}|${selected ? 1 : 0}|${label}`, label, tier, selected }
}

// Largeur approximative des caractères de Bricolage Grotesque ExtraBold, en em
// (mesurée sur la police : écart de 1 à 2 px). Sert seulement à dimensionner
// la bulle, le texte lui-même est centré.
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
    const cx = MARKER_W / 2
    const x0 = cx - width / 2
    const x1 = cx + width / 2
    const y1 = MARKER_H - inset - tailH - 1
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

/** Dessin de l'épingle : bulle de prix avec une pointe posée sur le resto. */
export function MarkerArt({ spec, svgRef }: { spec: MarkerSpec; svgRef?: Ref<Svg> }) {
    const { label, selected } = spec
    const s = selected ? { bg: palette.tomato, fg: palette.white, border: palette.white } : TIER_STYLES[spec.tier]

    const fontSize = selected ? 15 : 13
    const height = selected ? 34 : 28
    const strokeW = selected ? 2.5 : 2
    const padX = selected ? 12 : 10
    const contentW = label ? estimateTextWidth(label, fontSize) : 16
    const width = Math.min(MARKER_W - 6, Math.max(height + 8, contentW + padX * 2))
    const tailW = selected ? 7 : 6
    const tailH = selected ? 8 : 7

    const d = bubblePath(width, height, tailW, tailH, strokeW / 2)
    const centerY = MARKER_H - strokeW / 2 - tailH - 1 - height / 2

    return (
        <Svg ref={svgRef} width={MARKER_W} height={MARKER_H} viewBox={`0 0 ${MARKER_W} ${MARKER_H}`}>
            {/* Ombre portée façon autocollant */}
            <Path d={d} fill="rgba(23,21,15,0.22)" transform="translate(0 2)" />
            <Path d={d} fill={s.bg} stroke={s.border} strokeWidth={strokeW} strokeLinejoin="round" />
            {label ? (
                <SvgText
                    x={MARKER_W / 2}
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
                <G transform={`translate(${MARKER_W / 2 - 7} ${centerY - 7}) scale(${14 / 24})`}>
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
    )
}
