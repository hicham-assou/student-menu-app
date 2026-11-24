import Svg, { Path } from "react-native-svg"

// Icônes au trait fin (style Lucide, licence ISC) pour les boutons flottants.
export type LineIconName = "arrow-left" | "pencil" | "heart" | "navigation"

const PATHS: Record<LineIconName, string[]> = {
    "arrow-left": ["m12 19-7-7 7-7", "M19 12H5"],
    pencil: [
        "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
        "m15 5 4 4",
    ],
    heart: [
        "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
    ],
    navigation: ["M3 11l19-9-9 19-2-8-8-2z"],
}

export function LineIcon({
    name,
    size = 22,
    color,
    fill = "none",
    strokeWidth = 2,
}: {
    name: LineIconName
    size?: number
    color: string
    fill?: string
    strokeWidth?: number
}) {
    return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
            {PATHS[name].map((d, i) => (
                <Path
                    key={i}
                    d={d}
                    fill={fill}
                    stroke={color}
                    strokeWidth={strokeWidth}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            ))}
        </Svg>
    )
}
