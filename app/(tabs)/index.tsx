import { useMemo, useState } from "react"
import {
    FlatList,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { SafeAreaView } from "react-native-safe-area-context"
import { useRestaurants } from "@/hooks/useRestaurant"
import { useUserLocation } from "@/hooks/useUserLocation"
import { useAuth } from "@/contexts/AuthContext"
import { RestaurantCard } from "@/components/restaurant/RestaurantCard"
import { RestaurantCardSkeleton } from "@/components/restaurant/RestaurantCardSkeleton"
import { CustomAlertManager } from "@/components/customAlert/CustomAlert"
import { CategoryRegimeModal } from "@/components/discovery/CategoryRegimeModal"
import { CategoryIcon } from "@/components/ui/CategoryArt"
import { Chip, InitialsAvatar, RoundButton } from "@/components/ui/kit"
import { CATEGORIES } from "@/constants/discovery"
import { fonts, palette, radius, TAB_BAR_SPACE, type } from "@/constants/theme"
import { FEATURES } from "@/constants/features"
import { isOpenNow } from "@/lib/hours"
import { minMenuPrice } from "@/lib/price"
import { calculateDistance } from "@/lib/utils"
import type { Restaurant } from "@/types"

interface Enriched {
    restaurant: Restaurant
    minPrice: number
    distance: number | null
    open: boolean
}

export default function HomeScreen() {
    const router = useRouter()
    const { user, profile } = useAuth()
    const [search, setSearch] = useState("")
    const [priceSort, setPriceSort] = useState<"asc" | "desc" | null>(null)
    const [distanceSort, setDistanceSort] = useState(false)
    const [openNow, setOpenNow] = useState(false)
    const [filterCategories, setFilterCategories] = useState<string[]>([])
    const [filterTags, setFilterTags] = useState<string[]>([])
    const [showFilters, setShowFilters] = useState(false)
    const [locating, setLocating] = useState(false)

    const { restaurants, loading, error, refresh, toggleFavorite, isFavorite } = useRestaurants()
    const { location, requestLocation } = useUserLocation({ autoRequest: false })

    const firstName = (profile?.full_name || "").trim().split(/\s+/)[0]

    const togglePriceSort = () => {
        setDistanceSort(false)
        setPriceSort((prev) => (prev === null ? "asc" : prev === "asc" ? "desc" : null))
    }

    const toggleDistanceSort = async () => {
        if (distanceSort) {
            setDistanceSort(false)
            return
        }
        let loc = location
        if (!loc) {
            setLocating(true)
            loc = await requestLocation()
            setLocating(false)
        }
        if (loc) {
            setDistanceSort(true)
            setPriceSort(null)
        } else {
            CustomAlertManager.alert(
                "Localisation désactivée",
                "Active la localisation pour trier les restos les plus proches de toi.",
                "info",
            )
        }
    }

    const toggleQuickCategory = (id: string | null) => {
        if (id === null) {
            setFilterCategories([])
            return
        }
        setFilterCategories((prev) => (prev.length === 1 && prev[0] === id ? [] : [id]))
    }

    // Enrichissement (prix, distance, statut ouvert)
    const enriched = useMemo<Enriched[]>(() => {
        return restaurants.map((r) => ({
            restaurant: r,
            minPrice: minMenuPrice(r.student_menu) ?? Number.POSITIVE_INFINITY,
            distance: location ? calculateDistance(location.latitude, location.longitude, r.latitude, r.longitude) : null,
            open: isOpenNow(r.hours),
        }))
    }, [restaurants, location])

    const matches = (item: Enriched, cats: string[], tags: string[]) => {
        const r = item.restaurant
        const q = search.trim().toLowerCase()
        if (q) {
            const haystack = `${r.name} ${r.city ?? ""} ${r.address ?? ""}`.toLowerCase()
            if (!haystack.includes(q)) return false
        }
        if (cats.length > 0 && !(r.categories || []).some((c) => cats.includes(c))) return false
        if (tags.length > 0 && !tags.every((t) => (r.tags || []).includes(t))) return false
        if (openNow && !item.open) return false
        return true
    }

    // Filtrage
    const filtered = useMemo(
        () => enriched.filter((item) => matches(item, filterCategories, filterTags)),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [enriched, search, filterCategories, filterTags, openNow],
    )

    // Tri
    const sorted = useMemo(() => {
        const arr = [...filtered]
        if (distanceSort && location) {
            arr.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity))
        } else if (priceSort) {
            arr.sort((a, b) => (priceSort === "asc" ? a.minPrice - b.minPrice : b.minPrice - a.minPrice))
        }
        return arr
    }, [filtered, distanceSort, priceSort, location])

    const activeFilterCount = filterCategories.length + filterTags.length
    const hasActiveFilter = !!search || activeFilterCount > 0 || openNow || distanceSort
    const openCount = sorted.filter((s) => s.open).length

    const listTitle = distanceSort ? "Près de toi" : priceSort ? "Les petits prix" : "Tous les restos"
    const listSubtitle = loading && restaurants.length === 0
        ? "Chargement…"
        : `${sorted.length} resto${sorted.length > 1 ? "s" : ""}${openCount > 0 ? ` · ${openCount} ouvert${openCount > 1 ? "s" : ""}` : ""}`

    const header = (
        <View style={styles.headerWrap}>
            {/* Barre du haut */}
            <View style={styles.topRow}>
                <Text style={styles.wordmark}>
                    stud<Text style={{ color: palette.tomato }}>'</Text>table
                </Text>
                <View style={styles.topActions}>
                    {FEATURES.notifications && (
                        <RoundButton
                            icon="notifications-outline"
                            label="Notifications"
                            onPress={() => router.push(user ? "/profile/notifications" : "/auth/login")}
                        />
                    )}
                    <TouchableOpacity
                        onPress={() => router.push("/(tabs)/profile")}
                        accessibilityRole="button"
                        accessibilityLabel="Mon profil"
                        activeOpacity={0.85}
                    >
                        {user ? (
                            <InitialsAvatar
                                name={profile?.full_name || user.email}
                                uri={profile?.avatar_url}
                                size={44}
                                bg={palette.ink}
                                fg={palette.mustard}
                            />
                        ) : (
                            <View style={styles.avatarGuest}>
                                <Ionicons name="person-outline" size={20} color={palette.mustard} />
                            </View>
                        )}
                    </TouchableOpacity>
                </View>
            </View>

            {/* Accroche */}
            <View style={{ gap: 6 }}>
                <Text style={styles.greeting}>{firstName ? `Salut ${firstName},` : "Salut,"}</Text>
                <Text style={type.hero}>Bien manger,</Text>
                <View style={styles.highlight}>
                    <Text style={type.hero}>petit budget.</Text>
                </View>
            </View>

            {/* Recherche + filtres */}
            <View style={styles.searchRow}>
                <View style={styles.searchContainer}>
                    <Ionicons name="search" size={20} color={palette.muted} />
                    <TextInput
                        placeholder="Resto, quartier, ville…"
                        placeholderTextColor={palette.muted}
                        value={search}
                        onChangeText={setSearch}
                        style={styles.searchInput}
                        returnKeyType="search"
                        accessibilityLabel="Rechercher un resto"
                    />
                    {search.length > 0 && (
                        <TouchableOpacity onPress={() => setSearch("")} hitSlop={10} accessibilityLabel="Effacer la recherche">
                            <Ionicons name="close-circle" size={18} color={palette.closedDot} />
                        </TouchableOpacity>
                    )}
                </View>
                <TouchableOpacity
                    style={styles.filterBtn}
                    onPress={() => setShowFilters(true)}
                    activeOpacity={0.85}
                    accessibilityRole="button"
                    accessibilityLabel={activeFilterCount > 0 ? `Filtres, ${activeFilterCount} actifs` : "Filtres"}
                >
                    <Ionicons name="options-outline" size={22} color={palette.white} />
                    {activeFilterCount > 0 && (
                        <View style={styles.filterBadge}>
                            <Text style={styles.filterBadgeText}>{activeFilterCount}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {/* Tris rapides */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow} style={styles.bleed}>
                <Chip label="Ouvert maintenant" dot active={openNow} onPress={() => setOpenNow((v) => !v)} />
                <Chip
                    label={priceSort === "desc" ? "Le plus cher" : "Le moins cher"}
                    icon={priceSort === "desc" ? "arrow-up" : "arrow-down"}
                    active={priceSort !== null}
                    onPress={togglePriceSort}
                />
                <Chip
                    label={locating ? "Localisation…" : "Près de moi"}
                    icon="navigate-outline"
                    active={distanceSort}
                    loading={locating}
                    onPress={toggleDistanceSort}
                />
            </ScrollView>

            {/* Catégories */}
            <View style={{ gap: 12 }}>
                <Text style={type.subTitle}>Envie de quoi ?</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catRow} style={styles.bleed}>
                    <CategoryTile
                        label="Tout"
                        active={filterCategories.length === 0}
                        onPress={() => toggleQuickCategory(null)}
                    />
                    {CATEGORIES.map((c) => (
                        <CategoryTile
                            key={c.id}
                            id={c.id}
                            label={c.label}
                            active={filterCategories.includes(c.id)}
                            onPress={() => toggleQuickCategory(c.id)}
                        />
                    ))}
                </ScrollView>
            </View>

            {/* Titre de la liste */}
            <View style={styles.listHead}>
                <View style={{ flex: 1 }}>
                    <Text style={type.section}>{listTitle}</Text>
                    <Text style={[type.meta, { marginTop: 2 }]}>{listSubtitle}</Text>
                </View>
                <TouchableOpacity
                    onPress={() => router.push("/(tabs)/map")}
                    style={styles.mapLink}
                    accessibilityRole="link"
                >
                    <Ionicons name="map-outline" size={16} color={palette.ink} />
                    <Text style={styles.mapLinkText}>Voir la carte</Text>
                </TouchableOpacity>
            </View>

            {error && (
                <View style={styles.errorContainer}>
                    <Text style={styles.errorText}>{error}</Text>
                </View>
            )}
        </View>
    )

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            <FlatList
                data={sorted}
                keyExtractor={(item) => item.restaurant.id}
                ListHeaderComponent={header}
                renderItem={({ item }) => (
                    <RestaurantCard
                        restaurant={item.restaurant}
                        distance={item.distance}
                        isFavorite={isFavorite(item.restaurant.id)}
                        onToggleFavorite={() => {
                            if (!user) {
                                router.push("/auth/login")
                                return
                            }
                            toggleFavorite(item.restaurant.id)
                        }}
                    />
                )}
                ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
                contentContainerStyle={styles.list}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                refreshControl={
                    <RefreshControl refreshing={loading} onRefresh={refresh} tintColor={palette.ink} colors={[palette.ink]} />
                }
                ListFooterComponent={
                    sorted.length > 0 ? (
                        <TouchableOpacity style={styles.suggestBtn} onPress={() => router.push("/suggest")} activeOpacity={0.8}>
                            <Ionicons name="add-circle-outline" size={18} color={palette.ink} />
                            <Text style={styles.suggestText}>Un resto manque ? Suggère-le</Text>
                        </TouchableOpacity>
                    ) : undefined
                }
                ListEmptyComponent={
                    loading ? (
                        <View style={{ gap: 16 }}>
                            {[0, 1, 2].map((i) => (
                                <RestaurantCardSkeleton key={i} />
                            ))}
                        </View>
                    ) : (
                        <View style={styles.emptyContainer}>
                            <View style={styles.emptyIcon}>
                                <Ionicons name="restaurant-outline" size={34} color={palette.ink} />
                            </View>
                            <Text style={[type.cardTitle, { textAlign: "center" }]}>Aucun resto trouvé</Text>
                            <Text style={[type.meta, { textAlign: "center", fontSize: 14 }]}>
                                {hasActiveFilter ? "Essaie d'élargir tes filtres." : "Reviens bientôt, de nouveaux restos arrivent."}
                            </Text>
                            <TouchableOpacity style={styles.suggestBtnEmpty} onPress={() => router.push("/suggest")} activeOpacity={0.85}>
                                <Ionicons name="add" size={18} color={palette.white} />
                                <Text style={styles.suggestTextEmpty}>Suggérer un resto</Text>
                            </TouchableOpacity>
                        </View>
                    )
                }
            />

            <CategoryRegimeModal
                visible={showFilters}
                initialCategories={filterCategories}
                initialTags={filterTags}
                onClose={() => setShowFilters(false)}
                countFor={(c, t) => enriched.filter((item) => matches(item, c, t)).length}
                onApply={(c, t) => {
                    setFilterCategories(c)
                    setFilterTags(t)
                }}
            />
        </SafeAreaView>
    )
}

function CategoryTile({
    id,
    label,
    active,
    onPress,
}: {
    id?: string
    label: string
    active: boolean
    onPress: () => void
}) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={styles.catTile}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            accessibilityLabel={label}
        >
            <View style={[styles.catIcon, active ? styles.catIconActive : styles.catIconIdle]}>
                <CategoryIcon category={id ?? "other"} size={36} color={palette.ink} />
            </View>
            <Text style={styles.catLabel} numberOfLines={1}>
                {label}
            </Text>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.paper,
    },
    list: {
        paddingHorizontal: 16,
        paddingBottom: TAB_BAR_SPACE,
    },
    headerWrap: {
        paddingTop: 8,
        gap: 20,
        marginBottom: 16,
    },
    bleed: {
        marginHorizontal: -16,
    },
    topRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    wordmark: {
        fontFamily: fonts.display,
        fontSize: 24,
        letterSpacing: -1,
        color: palette.ink,
    },
    topActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    avatarGuest: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: palette.ink,
        alignItems: "center",
        justifyContent: "center",
    },
    greeting: {
        fontFamily: fonts.regular,
        fontSize: 15,
        color: palette.muted,
    },
    highlight: {
        alignSelf: "flex-start",
        backgroundColor: palette.mustard,
        borderRadius: 10,
        paddingHorizontal: 8,
        paddingBottom: 2,
        marginTop: 2,
        transform: [{ rotate: "-1.5deg" }],
    },
    searchRow: {
        flexDirection: "row",
        gap: 10,
    },
    searchContainer: {
        flex: 1,
        height: 52,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 14,
        borderRadius: radius.lg,
        backgroundColor: palette.white,
        borderWidth: 1,
        borderColor: palette.line,
    },
    searchInput: {
        flex: 1,
        fontFamily: fonts.medium,
        fontSize: 15,
        color: palette.ink,
        padding: 0,
    },
    filterBtn: {
        width: 52,
        height: 52,
        borderRadius: radius.lg,
        backgroundColor: palette.ink,
        alignItems: "center",
        justifyContent: "center",
    },
    filterBadge: {
        position: "absolute",
        top: -5,
        right: -5,
        minWidth: 20,
        height: 20,
        paddingHorizontal: 5,
        borderRadius: 10,
        backgroundColor: palette.tomato,
        borderWidth: 2,
        borderColor: palette.paper,
        alignItems: "center",
        justifyContent: "center",
    },
    filterBadgeText: {
        fontFamily: fonts.bold,
        fontSize: 11,
        color: palette.white,
    },
    chipsRow: {
        gap: 8,
        paddingHorizontal: 16,
        marginTop: -6,
    },
    catRow: {
        gap: 10,
        paddingHorizontal: 16,
    },
    catTile: {
        width: 64,
        alignItems: "center",
        gap: 6,
    },
    catIcon: {
        width: 60,
        height: 60,
        borderRadius: 20,
        alignItems: "center",
        justifyContent: "center",
    },
    catIconIdle: {
        backgroundColor: palette.white,
        borderWidth: 1,
        borderColor: palette.line,
    },
    catIconActive: {
        backgroundColor: palette.mustard,
    },
    catLabel: {
        fontFamily: fonts.semibold,
        fontSize: 12,
        color: palette.ink,
    },
    listHead: {
        flexDirection: "row",
        alignItems: "flex-end",
        gap: 12,
    },
    mapLink: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        paddingVertical: 8,
    },
    mapLinkText: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.ink,
        textDecorationLine: "underline",
    },
    errorContainer: {
        backgroundColor: palette.tomatoSoft,
        padding: 12,
        borderRadius: radius.md,
    },
    errorText: {
        fontFamily: fonts.medium,
        color: palette.tomatoDark,
        textAlign: "center",
        fontSize: 14,
    },
    suggestBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingVertical: 18,
        marginTop: 8,
    },
    suggestText: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.ink,
        textDecorationLine: "underline",
    },
    emptyContainer: {
        alignItems: "center",
        paddingTop: 30,
        gap: 10,
        paddingHorizontal: 30,
    },
    emptyIcon: {
        width: 72,
        height: 72,
        borderRadius: 24,
        backgroundColor: palette.mustard,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ rotate: "-6deg" }],
        marginBottom: 6,
    },
    suggestBtnEmpty: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: palette.ink,
        paddingHorizontal: 18,
        height: 48,
        borderRadius: radius.md,
        marginTop: 8,
    },
    suggestTextEmpty: {
        fontFamily: fonts.semibold,
        color: palette.white,
        fontSize: 15,
    },
})
