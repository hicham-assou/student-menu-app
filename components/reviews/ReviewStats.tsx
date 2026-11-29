import { StyleSheet, Text, View } from "react-native"
import { fonts, palette, radius } from "@/constants/theme"
import { Stars } from "@/components/ui/kit"

interface ReviewStatsProps {
    average: number
    total: number
    distribution?: Record<number, number>
}

/** Résumé des avis : grosse note + répartition 5 → 1. */
export function ReviewStats({ average, total, distribution }: ReviewStatsProps) {
    if (total === 0) return null

    return (
        <View style={styles.container}>
            <View style={styles.scoreBlock}>
                <Text style={styles.score}>{average.toFixed(1).replace(".", ",")}</Text>
                <Stars rating={average} size={13} />
                <Text style={styles.totalText}>
                    {total} avis
                </Text>
            </View>

            {distribution ? (
                <View style={styles.bars}>
                    {[5, 4, 3, 2, 1].map((n) => {
                        const pct = total > 0 ? ((distribution[n] ?? 0) / total) * 100 : 0
                        return (
                            <View key={n} style={styles.barRow}>
                                <Text style={styles.barLabel}>{n}</Text>
                                <View style={styles.barTrack}>
                                    <View style={[styles.barFill, { width: `${pct}%` }]} />
                                </View>
                            </View>
                        )
                    })}
                </View>
            ) : null}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: 18,
        backgroundColor: palette.white,
        borderRadius: radius.xl,
        padding: 18,
    },
    scoreBlock: {
        alignItems: "center",
        gap: 4,
    },
    score: {
        fontFamily: fonts.display,
        fontSize: 46,
        lineHeight: 48,
        letterSpacing: -1.8,
        color: palette.ink,
    },
    totalText: {
        fontFamily: fonts.medium,
        fontSize: 12,
        color: palette.muted,
    },
    bars: {
        flex: 1,
        gap: 5,
    },
    barRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    barLabel: {
        width: 10,
        fontFamily: fonts.semibold,
        fontSize: 12,
        color: palette.ink,
    },
    barTrack: {
        flex: 1,
        height: 8,
        borderRadius: 4,
        backgroundColor: palette.lineSoft,
        overflow: "hidden",
    },
    barFill: {
        height: "100%",
        borderRadius: 4,
        backgroundColor: palette.ink,
    },
})
