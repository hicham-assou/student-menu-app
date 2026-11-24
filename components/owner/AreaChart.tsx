import { useState } from "react"
import { View } from "react-native"
import Svg, { Circle, Line, Path, Text as SvgText } from "react-native-svg"
import { fonts, palette } from "@/constants/theme"

interface Props {
    data: number[]
    labels: string[]
    height?: number
    accessibilityLabel: string
}

/** Courbe des vues : aire moutarde, trait encre, dernier point en tomate. */
export function AreaChart({ data, labels, height = 170, accessibilityLabel }: Props) {
    const [width, setWidth] = useState(0)
    const values = data.length === 0 ? [0, 0] : data.length === 1 ? [data[0], data[0]] : data

    const padLeft = 30
    const padRight = 10
    const padTop = 22
    const padBottom = 24
    const plotW = Math.max(1, width - padLeft - padRight)
    const plotH = height - padTop - padBottom

    const max = niceMax(Math.max(...values, 1))
    const x = (i: number) => padLeft + (plotW * i) / (values.length - 1)
    const y = (v: number) => padTop + plotH - (v / max) * plotH

    const line = values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ")
    const area = `${line} L${x(values.length - 1).toFixed(1)} ${padTop + plotH} L${padLeft} ${padTop + plotH} Z`
    const ticks = [max, max / 2, 0]
    const last = values.length - 1

    const xLabels =
        labels.length >= 3
            ? [
                  { i: 0, label: labels[0], anchor: "start" as const },
                  { i: Math.floor(last / 2), label: labels[Math.floor(labels.length / 2)], anchor: "middle" as const },
                  { i: last, label: labels[labels.length - 1], anchor: "end" as const },
              ]
            : labels.map((label, i) => ({ i, label, anchor: i === 0 ? ("start" as const) : ("end" as const) }))

    return (
        <View
            onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
            style={{ height }}
            accessible
            accessibilityRole="image"
            accessibilityLabel={accessibilityLabel}
        >
            {width > 0 && (
                <Svg width={width} height={height}>
                    {ticks.map((t, i) => (
                        <Line
                            key={i}
                            x1={padLeft}
                            x2={width - padRight}
                            y1={y(t)}
                            y2={y(t)}
                            stroke={i === ticks.length - 1 ? palette.line : palette.lineSoft}
                            strokeWidth={1}
                        />
                    ))}
                    {ticks.map((t, i) => (
                        <SvgText
                            key={`l${i}`}
                            x={0}
                            y={y(t) + 3}
                            fill={palette.muted}
                            fontSize={10}
                            fontFamily={fonts.medium}
                        >
                            {formatTick(t)}
                        </SvgText>
                    ))}
                    <Path d={area} fill="#FFE7A0" />
                    <Path d={line} fill="none" stroke={palette.ink} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />
                    <Circle cx={x(last)} cy={y(values[last])} r={5.5} fill={palette.tomato} stroke={palette.white} strokeWidth={2.5} />
                    {xLabels.map((l) => (
                        <SvgText
                            key={`x${l.i}`}
                            x={x(l.i)}
                            y={height - 6}
                            fill={palette.muted}
                            fontSize={10}
                            fontFamily={fonts.medium}
                            textAnchor={l.anchor}
                        >
                            {l.label}
                        </SvgText>
                    ))}
                </Svg>
            )}
        </View>
    )
}

function niceMax(v: number) {
    if (v <= 10) return Math.max(2, Math.ceil(v / 2) * 2)
    const pow = Math.pow(10, Math.floor(Math.log10(v)))
    const steps = [1, 2, 2.5, 5, 10]
    for (const s of steps) {
        if (s * pow >= v) return s * pow
    }
    return 10 * pow
}

function formatTick(v: number) {
    if (v >= 1000) return `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1).replace(".", ",")}k`
    return String(Math.round(v))
}
