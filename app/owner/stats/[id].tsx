import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useLocalSearchParams } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useEffect, useState } from "react"
import { getRestaurantStats, type RestaurantStats, type TimePeriod } from "@/lib/analytics"
import type { Restaurant } from "@/types"
import { getRestaurants } from "@/lib/api"
import { AreaChart } from "@/components/owner/AreaChart"
import { ScreenHeader, Segmented } from "@/components/ui/kit"
import { fonts, palette, radius, type } from "@/constants/theme"

const PERIOD_DAYS: Record<TimePeriod, number> = { "7days": 7, "30days": 30, "90days": 90, "365days": 365 }
const PERIOD_LABEL: Record<TimePeriod, string> = {
    "7days": "7 jours",
    "30days": "30 jours",
    "90days": "90 jours",
    "365days": "12 mois",
}

/** Regroupe les vues quotidiennes selon la période (jour, 3 jours, semaine, mois). */
const aggregateChartData = (dailyStats: Array<{ date: string; views: number }>, period: TimePeriod) => {
    if (dailyStats.length === 0) return { labels: [] as string[], data: [] as number[] }

    let aggregated: Array<{ label: string; value: number }> = []
    const short = (d: Date) => d.toLocaleDateString("fr-BE", { day: "numeric", month: "short" })

    if (period === "7days") {
        aggregated = dailyStats.map((d) => ({ label: short(new Date(d.date)), value: d.views }))
    } else if (period === "30days" || period === "90days") {
        const groupSize = period === "30days" ? 3 : 7
        for (let i = 0; i < dailyStats.length; i += groupSize) {
            const group = dailyStats.slice(i, i + groupSize)
            const total = group.reduce((sum, d) => sum + d.views, 0)
            aggregated.push({ label: short(new Date(group[0].date)), value: Math.round(total / group.length) })
        }
    } else {
        const monthly: Record<string, { sum: number; count: number; label: string }> = {}
        dailyStats.forEach((d) => {
            const date = new Date(d.date)
            const key = `${date.getFullYear()}-${date.getMonth()}`
            if (!monthly[key]) monthly[key] = { sum: 0, count: 0, label: date.toLocaleDateString("fr-BE", { month: "short" }) }
            monthly[key].sum += d.views
            monthly[key].count++
        })
        aggregated = Object.values(monthly).map((m) => ({ label: m.label, value: Math.round(m.sum / m.count) }))
    }

    return { labels: aggregated.map((d) => d.label), data: aggregated.map((d) => d.value) }
}

export default function RestaurantStatsScreen() {
    const { id } = useLocalSearchParams<{ id: string }>()

    const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
    const [stats, setStats] = useState<RestaurantStats | null>(null)
    const [loading, setLoading] = useState(true)
    const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>("30days")

    useEffect(() => {
        loadData()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, selectedPeriod])

    const loadData = async () => {
        if (!id) return
        try {
            setLoading(true)
            const restaurants = await getRestaurants()
            const found = restaurants.find((r) => r.id === id)
            setRestaurant(found || null)

            const statsData = await getRestaurantStats(id, selectedPeriod)
            setStats(statsData)
        } catch (error) {
            console.error("Error loading stats:", error)
        } finally {
            setLoading(false)
        }
    }

    const header = (
        <ScreenHeader
            eyebrow={restaurant?.name}
            eyebrowTone="tomato"
            title="Statistiques"
            right={
                <View style={styles.live}>
                    <View style={styles.liveDot} />
                    <Text style={styles.liveText}>En direct</Text>
                </View>
            }
        />
    )

    const periodPicker = (
        <Segmented<TimePeriod>
            dark
            options={[
                { value: "7days", label: "7 j" },
                { value: "30days", label: "30 j" },
                { value: "90days", label: "90 j" },
                { value: "365days", label: "1 an" },
            ]}
            value={selectedPeriod}
            onChange={setSelectedPeriod}
        />
    )

    if (!stats) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.content}>
                    {header}
                    {periodPicker}
                    <ActivityIndicator color={palette.ink} style={{ marginTop: 40 }} />
                </View>
            </SafeAreaView>
        )
    }

    const periodViews = stats.monthlyViews
    const growth = stats.growthPercentage
    const actions = stats.totalDirections + stats.totalCalls + stats.totalFavorites
    const engagementRate = stats.totalViews > 0 ? ((actions / stats.totalViews) * 100).toFixed(1).replace(".", ",") : "0"
    const perDay = Math.round(periodViews / PERIOD_DAYS[selectedPeriod])
    const { labels, data } = aggregateChartData(stats.dailyStats ?? [], selectedPeriod)
    const maxAction = Math.max(stats.totalDirections, stats.totalFavorites, stats.totalCalls, 1)

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                {header}
                {periodPicker}

                {/* Vues sur la période */}
                <View style={[styles.card, loading && { opacity: 0.6 }]}>
                    <View style={styles.heroRow}>
                        <View style={{ flex: 1 }}>
                            <Text style={type.meta}>Vues de ta fiche · {PERIOD_LABEL[selectedPeriod]}</Text>
                            <Text style={styles.bigNumber}>{formatInt(periodViews)}</Text>
                        </View>
                        {growth !== 0 && (
                            <View style={[styles.growth, { backgroundColor: growth >= 0 ? palette.greenSoft : palette.tomatoSoft }]}>
                                <Ionicons
                                    name={growth >= 0 ? "trending-up" : "trending-down"}
                                    size={14}
                                    color={growth >= 0 ? palette.greenDark : palette.tomatoDark}
                                />
                                <Text style={[styles.growthText, { color: growth >= 0 ? palette.greenDark : palette.tomatoDark }]}>
                                    {growth > 0 ? "+" : ""}
                                    {Math.round(growth)} %
                                </Text>
                            </View>
                        )}
                    </View>
                    <Text style={type.caption}>par rapport à la période précédente</Text>
                    {data.length > 0 ? (
                        <AreaChart
                            data={data}
                            labels={labels}
                            accessibilityLabel={`Vues sur ${PERIOD_LABEL[selectedPeriod]}`}
                        />
                    ) : (
                        <Text style={[type.meta, { paddingVertical: 24, textAlign: "center" }]}>
                            Pas encore de vues sur cette période.
                        </Text>
                    )}
                </View>

                {/* Indicateurs clés */}
                <View style={styles.grid}>
                    <Kpi label="Étudiants uniques" value={formatInt(stats.uniqueUsers)} />
                    <Kpi label="Taux d'interaction" value={`${engagementRate} %`} sub="itinéraires, appels, favoris / vues" />
                    <Kpi
                        label="Note moyenne"
                        value={stats.totalReviews > 0 ? stats.averageRating.toFixed(1).replace(".", ",") : "–"}
                        suffix={stats.totalReviews > 0 ? "/ 5" : undefined}
                        sub={`${stats.totalReviews} avis`}
                    />
                    <Kpi label="Ajouts en favoris" value={formatInt(stats.totalFavorites)} sub={`${formatInt(stats.weeklyViews)} vues cette semaine`} />
                </View>

                {/* Actions */}
                <View style={styles.card}>
                    <Text style={styles.cardTitle}>Actions des étudiants</Text>
                    <ActionBar icon="navigate-outline" label="Itinéraires" value={stats.totalDirections} max={maxAction} />
                    <ActionBar icon="heart-outline" label="Favoris" value={stats.totalFavorites} max={maxAction} />
                    <ActionBar icon="call-outline" label="Appels" value={stats.totalCalls} max={maxAction} />
                </View>

                {/* Impact */}
                <View style={styles.impact}>
                    <View style={styles.impactSticker}>
                        <Text style={styles.impactStickerText}>{perDay} / jour</Text>
                    </View>
                    <Text style={styles.impactEyebrow}>Impact Stud'Table</Text>
                    <Text style={styles.impactTitle}>
                        Ta fiche a été vue en moyenne {perDay} fois par jour sur les {PERIOD_LABEL[selectedPeriod]}.
                    </Text>
                    <Text style={styles.impactText}>
                        {formatInt(stats.uniqueUsers)} étudiant·es ont découvert ton resto et {formatInt(stats.totalDirections)} ont
                        lancé l'itinéraire.
                    </Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}

function formatInt(n: number) {
    return n.toLocaleString("fr-BE")
}

function Kpi({ label, value, suffix, sub }: { label: string; value: string; suffix?: string; sub?: string }) {
    return (
        <View style={styles.kpi}>
            <Text style={type.meta}>{label}</Text>
            <Text style={styles.kpiValue}>
                {value}
                {suffix ? <Text style={styles.kpiSuffix}> {suffix}</Text> : null}
            </Text>
            {sub ? <Text style={type.caption}>{sub}</Text> : null}
        </View>
    )
}

function ActionBar({
    icon,
    label,
    value,
    max,
}: {
    icon: keyof typeof Ionicons.glyphMap
    label: string
    value: number
    max: number
}) {
    return (
        <View style={{ gap: 6 }}>
            <View style={styles.barHead}>
                <View style={styles.barLabel}>
                    <Ionicons name={icon} size={16} color={palette.ink} />
                    <Text style={type.bodyStrong}>{label}</Text>
                </View>
                <Text style={styles.barValue}>{formatInt(value)}</Text>
            </View>
            <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${(value / max) * 100}%` }]} />
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.paper,
    },
    content: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 40,
        gap: 18,
    },
    live: {
        flexDirection: "row",
        alignItems: "center",
        gap: 7,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: radius.pill,
        backgroundColor: palette.greenSoft,
    },
    liveDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: palette.greenDot,
    },
    liveText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
        color: palette.greenDark,
    },
    card: {
        backgroundColor: palette.white,
        borderRadius: radius.card,
        padding: 16,
        paddingTop: 18,
        gap: 10,
    },
    cardTitle: {
        fontFamily: fonts.displayBold,
        fontSize: 19,
        color: palette.ink,
        marginBottom: 4,
    },
    heroRow: {
        flexDirection: "row",
        alignItems: "flex-end",
        gap: 12,
    },
    bigNumber: {
        fontFamily: fonts.display,
        fontSize: 52,
        lineHeight: 56,
        letterSpacing: -2,
        color: palette.ink,
        fontVariant: ["tabular-nums"],
    },
    growth: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: radius.pill,
        marginBottom: 8,
    },
    growthText: {
        fontFamily: fonts.bold,
        fontSize: 13,
    },
    grid: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 10,
    },
    kpi: {
        flexBasis: "47%",
        flexGrow: 1,
        backgroundColor: palette.white,
        borderRadius: radius.xl,
        padding: 14,
        gap: 2,
    },
    kpiValue: {
        fontFamily: fonts.display,
        fontSize: 28,
        color: palette.ink,
        fontVariant: ["tabular-nums"],
    },
    kpiSuffix: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.muted,
    },
    barHead: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    barLabel: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    barValue: {
        fontFamily: fonts.bold,
        fontSize: 15,
        color: palette.ink,
        fontVariant: ["tabular-nums"],
    },
    barTrack: {
        height: 12,
        borderRadius: 6,
        backgroundColor: palette.lineSoft,
        overflow: "hidden",
    },
    barFill: {
        height: "100%",
        borderRadius: 6,
        backgroundColor: palette.ink,
    },
    impact: {
        backgroundColor: palette.ink,
        borderRadius: radius.card,
        padding: 20,
        gap: 8,
        overflow: "hidden",
    },
    impactSticker: {
        position: "absolute",
        right: -16,
        top: -18,
        paddingHorizontal: 18,
        paddingTop: 22,
        paddingBottom: 10,
        borderRadius: 14,
        backgroundColor: palette.mustard,
        transform: [{ rotate: "12deg" }],
    },
    impactStickerText: {
        fontFamily: fonts.display,
        fontSize: 18,
        color: palette.ink,
    },
    impactEyebrow: {
        ...type.eyebrow,
        color: palette.mustard,
    },
    impactTitle: {
        fontFamily: fonts.displayBold,
        fontSize: 21,
        lineHeight: 26,
        color: palette.white,
        maxWidth: "85%",
    },
    impactText: {
        fontFamily: fonts.medium,
        fontSize: 13,
        lineHeight: 19,
        color: "rgba(255,255,255,0.75)",
    },
})
