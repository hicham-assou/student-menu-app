import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { getMyRestaurants } from "@/lib/restaurants"
import { getRestaurantStats, type RestaurantStats } from "@/lib/analytics"
import { RestaurantVisual } from "@/components/ui/CategoryArt"
import { ScreenHeader } from "@/components/ui/kit"
import { SUBSCRIPTION_STATUS, SubscriptionCard } from "@/components/restaurant/SubscriptionCard"
import { fonts, palette, radius, shadow, type } from "@/constants/theme"
import type { Restaurant } from "@/types"

export default function MyRestaurantsScreen() {
    const router = useRouter()
    const { profile } = useAuth()

    const [restaurants, setRestaurants] = useState<Restaurant[]>([])
    const [stats, setStats] = useState<Record<string, RestaurantStats>>({})
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadRestaurants()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const loadRestaurants = async () => {
        try {
            const data = await getMyRestaurants()
            setRestaurants(data)
            setLoading(false)
            // Chiffres de la semaine (chargés après la liste, sans bloquer l'affichage)
            const entries = await Promise.all(data.map(async (r) => [r.id, await getRestaurantStats(r.id, "7days")] as const))
            setStats(Object.fromEntries(entries))
        } catch (error) {
            console.error("Error loading restaurants:", error)
            setLoading(false)
        }
    }

    const firstName = (profile?.full_name || "").trim().split(/\s+/)[0]

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                <ScreenHeader
                    eyebrow="Espace gérant"
                    eyebrowTone="tomato"
                    title="Mes restaurants"
                    subtitle={`${firstName ? `Bonjour ${firstName}, voici` : "Voici"} tes 7 derniers jours.`}
                />

                {loading ? (
                    <ActivityIndicator color={palette.ink} style={{ marginTop: 40 }} />
                ) : restaurants.length === 0 ? (
                    <View style={styles.empty}>
                        <View style={styles.emptyIcon}>
                            <Ionicons name="storefront-outline" size={34} color={palette.ink} />
                        </View>
                        <Text style={[type.cardTitle, { textAlign: "center" }]}>Aucun restaurant pour le moment</Text>
                        <Text style={[type.meta, { textAlign: "center", fontSize: 14 }]}>
                            Écris-nous depuis Aide & support pour relier ton resto à ton compte.
                        </Text>
                    </View>
                ) : (
                    restaurants.map((restaurant) => {
                        const s = stats[restaurant.id]
                        const status = SUBSCRIPTION_STATUS[restaurant.subscription_status] ?? SUBSCRIPTION_STATUS.inactive
                        return (
                            <View key={restaurant.id} style={[styles.card, shadow.card]}>
                                <TouchableOpacity
                                    style={styles.cardHead}
                                    activeOpacity={0.8}
                                    onPress={() => router.push(`/restaurant/${restaurant.id}`)}
                                    accessibilityRole="button"
                                    accessibilityLabel={`${restaurant.name}, voir la fiche`}
                                >
                                    <RestaurantVisual restaurant={restaurant} style={styles.thumb} iconSize={28} />
                                    <View style={{ flex: 1, minWidth: 0 }}>
                                        <Text style={type.cardTitle} numberOfLines={1}>
                                            {restaurant.name}
                                        </Text>
                                        <Text style={type.meta} numberOfLines={1}>
                                            {restaurant.address}, {restaurant.city}
                                        </Text>
                                    </View>
                                    <View style={[styles.badge, { backgroundColor: status.bg }]}>
                                        <Text style={[styles.badgeText, { color: status.fg }]}>{status.label}</Text>
                                    </View>
                                </TouchableOpacity>

                                <View style={styles.kpis}>
                                    <Kpi label="Vues" value={s ? formatInt(s.monthlyViews) : "–"} growth={s?.growthPercentage} />
                                    <Kpi label="Itinéraires" value={s ? formatInt(s.totalDirections) : "–"} />
                                    <Kpi
                                        label="Note"
                                        value={s ? (s.totalReviews > 0 ? s.averageRating.toFixed(1).replace(".", ",") : "–") : "–"}
                                        sub={s ? (s.totalReviews > 0 ? `${s.totalReviews} avis` : "pas d'avis") : undefined}
                                    />
                                </View>

                                <SubscriptionCard restaurant={restaurant} detailed={false} />

                                <View style={styles.actions}>
                                    <TouchableOpacity
                                        style={styles.primary}
                                        onPress={() => router.push(`/owner/edit/${restaurant.id}`)}
                                        activeOpacity={0.85}
                                        accessibilityRole="button"
                                    >
                                        <Ionicons name="create-outline" size={16} color={palette.white} />
                                        <Text style={styles.primaryText}>Modifier la fiche</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={styles.secondary}
                                        onPress={() => router.push(`/owner/stats/${restaurant.id}`)}
                                        activeOpacity={0.85}
                                        accessibilityRole="button"
                                    >
                                        <Ionicons name="stats-chart-outline" size={16} color={palette.ink} />
                                        <Text style={styles.secondaryText}>Statistiques</Text>
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )
                    })
                )}

                <TouchableOpacity style={styles.addCard} onPress={() => router.push("/legal/help")} activeOpacity={0.85}>
                    <View style={styles.addIcon}>
                        <Ionicons name="add" size={20} color={palette.ink} />
                    </View>
                    <View style={{ flex: 1 }}>
                        <Text style={type.bodyStrong}>Un autre établissement ?</Text>
                        <Text style={type.meta}>Contacte-nous pour l'ajouter à ton compte.</Text>
                    </View>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    )
}

function formatInt(n: number) {
    return n.toLocaleString("fr-BE")
}

function Kpi({ label, value, growth, sub }: { label: string; value: string; growth?: number; sub?: string }) {
    const hasGrowth = growth != null && Number.isFinite(growth) && growth !== 0
    return (
        <View style={styles.kpi}>
            <Text style={type.caption}>{label}</Text>
            <Text style={styles.kpiValue}>{value}</Text>
            {hasGrowth ? (
                <Text style={[styles.kpiSub, { color: growth! >= 0 ? palette.green : palette.tomatoDark }]}>
                    {growth! > 0 ? "+" : ""}
                    {Math.round(growth!)} %
                </Text>
            ) : sub ? (
                <Text style={styles.kpiSub}>{sub}</Text>
            ) : null}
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
        gap: 20,
    },
    card: {
        backgroundColor: palette.white,
        borderRadius: radius.card,
        padding: 16,
        gap: 14,
    },
    cardHead: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    thumb: {
        width: 56,
        height: 56,
        borderRadius: radius.lg,
    },
    badge: {
        paddingHorizontal: 9,
        paddingVertical: 4,
        borderRadius: 8,
    },
    badgeText: {
        fontFamily: fonts.bold,
        fontSize: 12,
    },
    kpis: {
        flexDirection: "row",
        gap: 8,
    },
    kpi: {
        flex: 1,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: radius.md,
        backgroundColor: palette.paper,
    },
    kpiValue: {
        fontFamily: fonts.display,
        fontSize: 22,
        color: palette.ink,
        fontVariant: ["tabular-nums"],
    },
    kpiSub: {
        fontFamily: fonts.semibold,
        fontSize: 12,
        color: palette.muted,
    },
    actions: {
        flexDirection: "row",
        gap: 8,
    },
    primary: {
        flex: 1,
        height: 48,
        borderRadius: radius.md,
        backgroundColor: palette.ink,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
    },
    primaryText: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.white,
    },
    secondary: {
        flex: 1,
        height: 48,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderColor: palette.ink,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
    },
    secondaryText: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.ink,
    },
    addCard: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 14,
        borderRadius: 18,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: "#B7B1A5",
    },
    addIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: palette.white,
        alignItems: "center",
        justifyContent: "center",
    },
    empty: {
        alignItems: "center",
        gap: 8,
        paddingVertical: 30,
        paddingHorizontal: 20,
    },
    emptyIcon: {
        width: 80,
        height: 80,
        borderRadius: 26,
        backgroundColor: palette.mustard,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ rotate: "-6deg" }],
        marginBottom: 8,
    },
})
