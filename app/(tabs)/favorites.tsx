import { FlatList, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { Ionicons } from "@expo/vector-icons"
import { useCallback, useMemo, useState } from "react"
import { useFocusEffect, useRouter } from "expo-router"
import { useAuth } from "@/contexts/AuthContext"
import { getFavoriteRestaurants, toggleFavorite as toggleFav } from "@/lib/favorites"
import { isOpenNow } from "@/lib/hours"
import { minMenuPrice } from "@/lib/price"
import { getCategory } from "@/constants/discovery"
import { Button } from "@/components/ui/Button"
import { RestaurantVisual } from "@/components/ui/CategoryArt"
import { formatEuro, OpenStatus, Segmented } from "@/components/ui/kit"
import { Skeleton } from "@/components/ui/Skeleton"
import { fonts, palette, radius, TAB_BAR_SPACE, type } from "@/constants/theme"
import { FEATURES } from "@/constants/features"
import type { Restaurant } from "@/types"

type Filter = "all" | "open"

export default function FavoritesScreen() {
    const router = useRouter()
    const { user } = useAuth()

    const [favorites, setFavorites] = useState<Restaurant[]>([])
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState<Filter>("all")

    const loadFavorites = useCallback(async () => {
        if (!user) {
            setFavorites([])
            setLoading(false)
            return
        }
        try {
            setLoading(true)
            const data = await getFavoriteRestaurants()
            setFavorites(data)
        } catch (error) {
            console.error("Error loading favorites:", error)
        } finally {
            setLoading(false)
        }
    }, [user])

    // Recharge à chaque fois qu'on revient sur l'onglet
    useFocusEffect(
        useCallback(() => {
            loadFavorites()
        }, [loadFavorites]),
    )

    const handleToggleFavorite = async (restaurantId: string) => {
        if (!user) return
        try {
            await toggleFav(restaurantId)
            setFavorites((prev) => prev.filter((r) => r.id !== restaurantId))
        } catch (error) {
            console.error("Error toggling favorite:", error)
        }
    }

    const openCount = useMemo(() => favorites.filter((r) => isOpenNow(r.hours)).length, [favorites])
    const shown = filter === "open" ? favorites.filter((r) => isOpenNow(r.hours)) : favorites

    const header = (
        <View style={styles.header}>
            <Text style={type.screenTitle}>Tes favoris</Text>
            {user && favorites.length > 0 ? (
                <Text style={[type.meta, { fontSize: 14, marginTop: 2 }]}>
                    {favorites.length} resto{favorites.length > 1 ? "s" : ""} gardé{favorites.length > 1 ? "s" : ""} sous le coude
                </Text>
            ) : null}
        </View>
    )

    const renderEmpty = (title: string, subtitle: string, cta: { label: string; onPress: () => void }) => (
        <ScrollView
            contentContainerStyle={styles.emptyScroll}
            refreshControl={
                <RefreshControl refreshing={loading && !!user} onRefresh={loadFavorites} tintColor={palette.ink} />
            }
        >
            {header}
            <View style={styles.emptyContainer}>
                <View style={styles.emptyIcon}>
                    <Ionicons name="heart" size={40} color={palette.tomato} />
                </View>
                <Text style={[type.cardTitle, { textAlign: "center" }]}>{title}</Text>
                <Text style={[type.meta, { fontSize: 14, textAlign: "center" }]}>{subtitle}</Text>
                <Button title={cta.label} onPress={cta.onPress} style={{ alignSelf: "stretch", marginTop: 12 }} />
            </View>
        </ScrollView>
    )

    if (!user) {
        return (
            <SafeAreaView style={styles.container} edges={["top"]}>
                {renderEmpty("Garde tes bons plans", "Connecte-toi pour sauvegarder tes restos préférés.", {
                    label: "Se connecter",
                    onPress: () => router.push("/auth/login"),
                })}
            </SafeAreaView>
        )
    }

    if (!loading && favorites.length === 0) {
        return (
            <SafeAreaView style={styles.container} edges={["top"]}>
                {renderEmpty("Aucun favori pour l'instant", "Touche le cœur sur un resto pour le retrouver ici.", {
                    label: "Découvrir des restos",
                    onPress: () => router.push("/(tabs)"),
                })}
            </SafeAreaView>
        )
    }

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            <FlatList
                data={shown}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={
                    <View style={{ gap: 16, marginBottom: 16 }}>
                        {header}
                        <Segmented<Filter>
                            options={[
                                { value: "all", label: `Tous · ${favorites.length}` },
                                { value: "open", label: `Ouverts · ${openCount}` },
                            ]}
                            value={filter}
                            onChange={setFilter}
                        />
                    </View>
                }
                renderItem={({ item }) => (
                    <FavoriteRow
                        restaurant={item}
                        onPress={() => router.push(`/restaurant/${item.id}`)}
                        onRemove={() => handleToggleFavorite(item.id)}
                    />
                )}
                ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={loadFavorites} tintColor={palette.ink} />}
                ListEmptyComponent={
                    loading ? (
                        <View style={{ gap: 10 }}>
                            {[0, 1, 2].map((i) => (
                                <Skeleton key={i} style={styles.rowSkeleton} />
                            ))}
                        </View>
                    ) : (
                        <Text style={[type.meta, { textAlign: "center", paddingVertical: 24 }]}>
                            Aucun de tes favoris n'est ouvert en ce moment.
                        </Text>
                    )
                }
                ListFooterComponent={
                    FEATURES.notifications && favorites.length > 0 ? (
                        <TouchableOpacity
                            style={styles.promo}
                            onPress={() => router.push("/profile/notifications")}
                            activeOpacity={0.85}
                            accessibilityRole="button"
                        >
                            <View style={styles.promoIcon}>
                                <Ionicons name="notifications-outline" size={20} color={palette.ink} />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.promoTitle}>Sois prévenu·e</Text>
                                <Text style={styles.promoText}>quand un favori ajoute un menu</Text>
                            </View>
                            <Ionicons name="chevron-forward" size={20} color={palette.white} />
                        </TouchableOpacity>
                    ) : undefined
                }
            />
        </SafeAreaView>
    )
}

function FavoriteRow({
    restaurant,
    onPress,
    onRemove,
}: {
    restaurant: Restaurant
    onPress: () => void
    onRemove: () => void
}) {
    const category = getCategory(restaurant.categories?.[0])
    const minPrice = minMenuPrice(restaurant.student_menu)
    const open = isOpenNow(restaurant.hours)
    return (
        <View style={styles.row}>
            <TouchableOpacity
                style={styles.rowMain}
                onPress={onPress}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={`${restaurant.name}, voir la fiche`}
            >
                <RestaurantVisual restaurant={restaurant} style={styles.thumb} iconSize={32} dimmed={!open && !!restaurant.hours} />
                <View style={styles.rowInfo}>
                    <Text style={styles.rowTitle} numberOfLines={1}>
                        {restaurant.name}
                    </Text>
                    <Text style={type.meta} numberOfLines={1}>
                        {[category?.label, minPrice != null ? `dès ${formatEuro(minPrice)}` : null].filter(Boolean).join(" · ")}
                    </Text>
                    <OpenStatus hours={restaurant.hours} />
                </View>
            </TouchableOpacity>
            <TouchableOpacity
                onPress={onRemove}
                style={styles.heart}
                accessibilityRole="button"
                accessibilityLabel={`Retirer ${restaurant.name} des favoris`}
            >
                <Ionicons name="heart" size={20} color={palette.tomato} />
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.paper,
    },
    header: {
        paddingTop: 16,
    },
    list: {
        paddingHorizontal: 16,
        paddingBottom: TAB_BAR_SPACE,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        padding: 10,
        paddingRight: 8,
        borderRadius: radius.xl,
        backgroundColor: palette.white,
    },
    rowMain: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    thumb: {
        width: 72,
        height: 72,
        borderRadius: radius.md,
    },
    rowInfo: {
        flex: 1,
        minWidth: 0,
        gap: 2,
    },
    rowTitle: {
        fontFamily: fonts.displayBold,
        fontSize: 17,
        color: palette.ink,
    },
    heart: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: palette.tomatoSoft,
        alignItems: "center",
        justifyContent: "center",
    },
    rowSkeleton: {
        height: 92,
        borderRadius: radius.xl,
    },
    promo: {
        marginTop: 16,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        padding: 14,
        borderRadius: 18,
        backgroundColor: palette.ink,
    },
    promoIcon: {
        width: 40,
        height: 40,
        borderRadius: 12,
        backgroundColor: palette.mustard,
        alignItems: "center",
        justifyContent: "center",
    },
    promoTitle: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.white,
    },
    promoText: {
        fontFamily: fonts.medium,
        fontSize: 13,
        color: "rgba(255,255,255,0.75)",
    },
    emptyScroll: {
        paddingHorizontal: 16,
        paddingBottom: TAB_BAR_SPACE,
        flexGrow: 1,
    },
    emptyContainer: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
        gap: 8,
        paddingVertical: 40,
    },
    emptyIcon: {
        width: 88,
        height: 88,
        borderRadius: 28,
        backgroundColor: palette.white,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ rotate: "-6deg" }],
        marginBottom: 10,
    },
})
