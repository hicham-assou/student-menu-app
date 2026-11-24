import {
    ActivityIndicator,
    Image,
    Keyboard,
    KeyboardAvoidingView,
    Linking,
    Platform,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useCallback, useEffect, useRef, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useRestaurantStore } from "@/stores/restaurants"
import { isFavorite as checkFavorite, toggleFavorite } from "@/lib/favorites"
import { getRestaurantReviews, getRestaurantReviewStats, getUserReview } from "@/lib/reviews"
import { isRestaurantOwner } from "@/lib/restaurants"
import { trackEvent } from "@/lib/analytics"
import { ReviewStats } from "@/components/reviews/ReviewStats"
import { ReviewForm } from "@/components/reviews/ReviewForm"
import { ReviewCard } from "@/components/reviews/ReviewCard"
import { SubscriptionCard } from "@/components/restaurant/SubscriptionCard"
import { AuthModal } from "@/components/ui/AutoModal"
import { CustomAlertManager } from "@/components/customAlert/CustomAlert"
import { RestaurantVisual } from "@/components/ui/CategoryArt"
import { formatEuro, OpenStatus, RoundButton, Tag } from "@/components/ui/kit"
import type { Restaurant, Review } from "@/types"
import { getCategory, getTag, DAY_LABELS, DAY_ORDER } from "@/constants/discovery"
import { hasAnyHours, formatPeriods } from "@/lib/hours"
import { priceToNumber } from "@/lib/price"
import { fonts, palette, radius, shadow, type } from "@/constants/theme"

export default function RestaurantDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>()
    const router = useRouter()
    const insets = useSafeAreaInsets()
    const { user } = useAuth()

    const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
    const [reviews, setReviews] = useState<Review[]>([])
    const [stats, setStats] = useState({ average: 0, total: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } })
    const [userReview, setUserReview] = useState<Review | null>(null)
    const [isFav, setIsFav] = useState(false)
    const [loading, setLoading] = useState(true)
    const [showReviewForm, setShowReviewForm] = useState(false)
    const [showAuthModal, setShowAuthModal] = useState(false)
    const [showAllReviews, setShowAllReviews] = useState(false)
    const [isOwner, setIsOwner] = useState(false)

    const mainScrollRef = useRef<ScrollView>(null)
    const reviewsY = useRef(0)

    const loadRestaurant = useCallback(async () => {
        if (!id) return
        try {
            let found = useRestaurantStore.getState().getById(id)
            if (!found) {
                await useRestaurantStore.getState().fetch()
                found = useRestaurantStore.getState().getById(id)
            }
            setRestaurant(found || null)
        } catch (error) {
            console.error("Error loading restaurant:", error)
        }
    }, [id])

    const loadReviews = useCallback(async () => {
        if (!id) return
        try {
            const [reviewsData, statsData, userReviewData] = await Promise.all([
                getRestaurantReviews(id),
                getRestaurantReviewStats(id),
                getUserReview(id),
            ])
            setReviews(reviewsData)
            setStats(statsData)
            setUserReview(userReviewData)
        } catch (error) {
            console.error("Error loading reviews:", error)
        }
    }, [id])

    const loadFavorite = useCallback(async () => {
        if (!id || !user) {
            setIsFav(false)
            return
        }
        try {
            const favorite = await checkFavorite(id)
            setIsFav(favorite)
        } catch (error) {
            console.error("Error checking favorite:", error)
        }
    }, [id, user])

    const checkOwnership = useCallback(async () => {
        if (!id || !user) {
            setIsOwner(false)
            return
        }
        try {
            const ownerStatus = await isRestaurantOwner(id)
            setIsOwner(ownerStatus)
        } catch (error) {
            console.error("Error checking ownership:", error)
            setIsOwner(false)
        }
    }, [id, user])

    const loadData = useCallback(async () => {
        setLoading(true)
        await Promise.all([loadRestaurant(), loadReviews(), loadFavorite(), checkOwnership()])
        setLoading(false)
    }, [loadRestaurant, loadReviews, loadFavorite, checkOwnership])

    useEffect(() => {
        loadData()
    }, [loadData])

    useEffect(() => {
        if (id) {
            trackEvent(id, "view")
        }
    }, [id])

    useEffect(() => {
        const keyboardDidShow = Keyboard.addListener("keyboardDidShow", () => {
            if (showReviewForm && mainScrollRef.current) {
                mainScrollRef.current.scrollTo({ y: reviewsY.current + 200, animated: true })
            }
        })
        return () => {
            keyboardDidShow.remove()
        }
    }, [showReviewForm])

    const handleToggleFavorite = async () => {
        if (!user) {
            setShowAuthModal(true)
            return
        }
        if (!id) return
        try {
            const newFavState = await toggleFavorite(id)
            setIsFav(newFavState)
            await trackEvent(id, newFavState ? "favorite" : "unfavorite")
        } catch (error) {
            CustomAlertManager.alert("Erreur", "Impossible de modifier le favori", "error")
        }
    }

    const openReviewForm = () => {
        setShowReviewForm(true)
        setTimeout(() => {
            mainScrollRef.current?.scrollTo({ y: reviewsY.current, animated: true })
        }, 250)
    }

    const handleAddReview = () => {
        if (!user) {
            setShowAuthModal(true)
            return
        }
        openReviewForm()
    }

    const handleReviewSuccess = () => {
        setShowReviewForm(false)
        loadReviews()
    }

    const handleCall = () => {
        if (restaurant?.phone) {
            if (id) trackEvent(id, "call")
            Linking.openURL(`tel:${restaurant.phone}`)
        }
    }

    const handleDirections = () => {
        if (restaurant) {
            if (id) trackEvent(id, "directions")
            const url = `https://www.google.com/maps/dir/?api=1&destination=${restaurant.latitude},${restaurant.longitude}`
            Linking.openURL(url)
        }
    }

    const handleWebsite = () => {
        if (!restaurant?.website) return
        let url = restaurant.website.trim()
        if (!/^https?:\/\//i.test(url)) url = `https://${url}`
        Linking.openURL(url).catch(() => {})
    }

    const handleReportError = () => {
        if (!restaurant) return
        router.push(
            `/suggest?type=correction&restaurantId=${restaurant.id}&restaurantName=${encodeURIComponent(restaurant.name)}`,
        )
    }

    if (loading && !restaurant) {
        return (
            <SafeAreaView style={styles.loadingScreen}>
                <View style={styles.loadingSticker}>
                    <ActivityIndicator color={palette.ink} />
                </View>
                <Text style={[type.meta, { marginTop: 14 }]}>Chargement…</Text>
            </SafeAreaView>
        )
    }

    if (!restaurant) {
        return (
            <SafeAreaView style={styles.loadingScreen}>
                <Text style={type.cardTitle}>Resto introuvable</Text>
                <Text style={[type.meta, { marginTop: 6, textAlign: "center" }]}>Il a peut-être quitté l'app.</Text>
                <TouchableOpacity style={styles.backHome} onPress={() => router.replace("/")}>
                    <Text style={styles.backHomeText}>Retour à l'accueil</Text>
                </TouchableOpacity>
            </SafeAreaView>
        )
    }

    const sortedMenus = [...(restaurant.student_menu || [])].sort((a, b) => {
        const priceA = priceToNumber(a.price) ?? Number.POSITIVE_INFINITY
        const priceB = priceToNumber(b.price) ?? Number.POSITIVE_INFINITY
        return priceA - priceB
    })

    const displayedReviews = showAllReviews ? reviews : reviews.slice(0, 3)
    const categories = (restaurant.categories || []).map(getCategory).filter(Boolean)
    const tags = (restaurant.tags || []).map(getTag).filter(Boolean)
    const today = new Date().getDay()

    return (
        <View style={styles.container}>
            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
            >
                <ScrollView
                    ref={mainScrollRef}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
                    refreshControl={
                        <RefreshControl refreshing={loading} onRefresh={loadData} tintColor={palette.ink} colors={[palette.ink]} />
                    }
                >
                    {/* Visuel */}
                    <RestaurantVisual restaurant={restaurant} style={styles.hero} iconSize={132} />

                    {/* Fiche */}
                    <View style={styles.sheet}>
                        <View style={styles.titleBlock}>
                            {(categories.length > 0 || tags.length > 0) && (
                                <View style={styles.tagsRow}>
                                    {categories.map((c) => c && <Tag key={c.id} label={c.label} style={styles.tagOutline} />)}
                                    {tags.map((t) => t && <Tag key={t.id} label={t.label} style={styles.tagOutline} />)}
                                </View>
                            )}
                            <Text style={styles.name}>{restaurant.name}</Text>
                            <View style={styles.metaRow}>
                                {stats.total > 0 && (
                                    <>
                                        <Ionicons name="star" size={15} color={palette.star} />
                                        <Text style={styles.metaStrong}>{stats.average.toFixed(1).replace(".", ",")}</Text>
                                        <Text style={type.meta}>· {stats.total} avis ·</Text>
                                    </>
                                )}
                                <Text style={type.meta}>{restaurant.city}</Text>
                            </View>
                            <OpenStatus hours={restaurant.hours} variant="pill" size={14} />
                        </View>

                        {/* Actions */}
                        <View style={styles.actionRow}>
                            <ActionButton icon="navigate" label="Itinéraire" primary onPress={handleDirections} />
                            {restaurant.phone ? <ActionButton icon="call-outline" label="Appeler" onPress={handleCall} /> : null}
                            {restaurant.website ? <ActionButton icon="globe-outline" label="Site web" onPress={handleWebsite} /> : null}
                        </View>

                        {/* Abonnement (gérant uniquement) */}
                        {isOwner && <SubscriptionCard restaurant={restaurant} />}

                        {/* Menus étudiants */}
                        {sortedMenus.length > 0 && (
                            <View style={styles.section}>
                                <View style={styles.sectionHead}>
                                    <Text style={type.section}>Menus étudiants</Text>
                                    <Text style={type.meta}>
                                        {sortedMenus.length} menu{sortedMenus.length > 1 ? "s" : ""}
                                    </Text>
                                </View>

                                {sortedMenus.map((item, index) => (
                                    <View key={index} style={[styles.ticket, shadow.soft]}>
                                        <View style={styles.ticketBody}>
                                            {item.image_url ? (
                                                <Image source={{ uri: item.image_url }} style={styles.ticketImage} resizeMode="cover" />
                                            ) : null}
                                            <Text style={styles.ticketTitle} numberOfLines={3}>
                                                {item.title}
                                            </Text>
                                        </View>
                                        <View style={styles.ticketStub}>
                                            <View style={[styles.notch, { top: -9 }]} />
                                            <View style={[styles.notch, { bottom: -9 }]} />
                                            <Text style={styles.ticketPrice} adjustsFontSizeToFit numberOfLines={1}>
                                                {formatEuro(item.price)}
                                            </Text>
                                        </View>
                                    </View>
                                ))}

                                <View style={styles.conditions}>
                                    <Ionicons name="card-outline" size={20} color={palette.mustardDark} style={{ marginTop: 1 }} />
                                    <Text style={styles.conditionsText}>
                                        <Text style={{ fontFamily: fonts.bold }}>Conditions{"\n"}</Text>
                                        {restaurant.student_menu_conditions?.trim() ||
                                            "Présente ta carte étudiante pour bénéficier de ces prix."}
                                    </Text>
                                </View>
                            </View>
                        )}

                        {/* Horaires */}
                        {hasAnyHours(restaurant.hours) && (
                            <View style={styles.section}>
                                <Text style={type.section}>Horaires</Text>
                                <View style={styles.hoursCard}>
                                    {DAY_ORDER.map((d, i) => {
                                        const isToday = today === d
                                        const periods = restaurant.hours?.[d]
                                        const closed = !periods || periods.length === 0
                                        return (
                                            <View
                                                key={d}
                                                style={[
                                                    styles.hoursRow,
                                                    i < DAY_ORDER.length - 1 && !isToday && styles.hoursRowBorder,
                                                    isToday && styles.hoursToday,
                                                ]}
                                            >
                                                <View style={styles.hoursDayWrap}>
                                                    <Text style={[styles.hoursDay, isToday && styles.hoursStrong]}>{DAY_LABELS[d]}</Text>
                                                    {isToday && (
                                                        <View style={styles.todayBadge}>
                                                            <Text style={styles.todayBadgeText}>Aujourd'hui</Text>
                                                        </View>
                                                    )}
                                                </View>
                                                <Text
                                                    style={[
                                                        styles.hoursVal,
                                                        isToday && styles.hoursStrong,
                                                        closed && !isToday && { color: palette.muted },
                                                    ]}
                                                >
                                                    {formatPeriods(periods).replace(/ - /g, " – ")}
                                                </Text>
                                            </View>
                                        )
                                    })}
                                </View>
                            </View>
                        )}

                        {/* À propos */}
                        <View style={styles.section}>
                            <Text style={type.section}>À propos</Text>
                            {restaurant.description ? <Text style={styles.descText}>{restaurant.description}</Text> : null}
                            <View style={styles.addressCard}>
                                <Ionicons name="location-outline" size={20} color={palette.ink} />
                                <View style={{ flex: 1 }}>
                                    <Text style={type.bodyMedium}>{restaurant.address}</Text>
                                    <Text style={type.meta}>{restaurant.city}</Text>
                                </View>
                                <TouchableOpacity onPress={handleDirections} style={styles.smallBtn} accessibilityRole="button">
                                    <Text style={styles.smallBtnText}>Y aller</Text>
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Avis */}
                        <View style={styles.section} onLayout={(e) => (reviewsY.current = e.nativeEvent.layout.y)}>
                            <View style={styles.sectionHead}>
                                <Text style={type.section}>Avis</Text>
                                {!showReviewForm && (
                                    <TouchableOpacity onPress={handleAddReview} style={styles.outlineBtn} accessibilityRole="button">
                                        <Ionicons name="create-outline" size={16} color={palette.ink} />
                                        <Text style={styles.outlineBtnText}>{userReview ? "Modifier mon avis" : "Écrire un avis"}</Text>
                                    </TouchableOpacity>
                                )}
                            </View>

                            {stats.total > 0 && (
                                <ReviewStats average={stats.average} total={stats.total} distribution={stats.distribution} />
                            )}

                            {showReviewForm && (
                                <ReviewForm
                                    restaurantId={id!}
                                    restaurantName={restaurant.name}
                                    existingReview={userReview}
                                    onSuccess={handleReviewSuccess}
                                    onCancel={() => setShowReviewForm(false)}
                                />
                            )}

                            {reviews.length === 0 && !showReviewForm && (
                                <View style={styles.noReviews}>
                                    <View style={styles.noReviewsIcon}>
                                        <Ionicons name="chatbubble-ellipses-outline" size={28} color={palette.ink} />
                                    </View>
                                    <Text style={type.subTitle}>Aucun avis pour le moment</Text>
                                    <Text style={type.meta}>Sois le premier à partager ton expérience.</Text>
                                </View>
                            )}

                            {displayedReviews.map((review) => (
                                <ReviewCard key={review.id} review={review} onDeleted={loadReviews} onEdit={openReviewForm} />
                            ))}

                            {reviews.length > 3 && (
                                <TouchableOpacity
                                    onPress={() => setShowAllReviews(!showAllReviews)}
                                    style={styles.showMoreBtn}
                                    activeOpacity={0.7}
                                >
                                    <Text style={styles.showMoreText}>
                                        {showAllReviews ? "Voir moins" : `Voir les ${reviews.length} avis`}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {/* Signaler une erreur */}
                        <TouchableOpacity onPress={handleReportError} style={styles.reportBtn} activeOpacity={0.7}>
                            <Ionicons name="flag-outline" size={15} color={palette.muted} />
                            <Text style={styles.reportText}>
                                Une info est incorrecte ? <Text style={styles.reportLink}>Signale-le</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>

            {/* Boutons flottants sur le visuel */}
            <View style={[styles.floatingBar, { top: insets.top + 8 }]} pointerEvents="box-none">
                <RoundButton
                    icon="chevron-back"
                    label="Retour"
                    onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
                    style={[styles.noBorder, shadow.soft]}
                />
                <View style={styles.floatingRight}>
                    {isOwner && (
                        <RoundButton
                            icon="create-outline"
                            label="Modifier la fiche"
                            onPress={() => router.push(`/owner/edit/${id}`)}
                            style={[styles.noBorder, shadow.soft]}
                        />
                    )}
                    <RoundButton
                        icon={isFav ? "heart" : "heart-outline"}
                        label={isFav ? "Retirer des favoris" : "Ajouter aux favoris"}
                        iconColor={isFav ? palette.tomato : palette.ink}
                        onPress={handleToggleFavorite}
                        style={[styles.noBorder, shadow.soft]}
                    />
                </View>
            </View>

            <AuthModal
                visible={showAuthModal}
                onClose={() => setShowAuthModal(false)}
                message="Connecte-toi pour ajouter des favoris ou laisser des avis."
            />
        </View>
    )
}

function ActionButton({
    icon,
    label,
    onPress,
    primary,
}: {
    icon: keyof typeof Ionicons.glyphMap
    label: string
    onPress: () => void
    primary?: boolean
}) {
    return (
        <TouchableOpacity
            onPress={onPress}
            style={[styles.actionBtn, primary ? styles.actionPrimary : styles.actionSecondary]}
            activeOpacity={0.85}
            accessibilityRole="button"
        >
            <Ionicons name={icon} size={17} color={primary ? palette.white : palette.ink} />
            <Text style={[styles.actionText, { color: primary ? palette.white : palette.ink }]}>{label}</Text>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.paper,
    },
    loadingScreen: {
        flex: 1,
        backgroundColor: palette.paper,
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
    },
    loadingSticker: {
        width: 64,
        height: 64,
        borderRadius: 20,
        backgroundColor: palette.mustard,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ rotate: "-6deg" }],
    },
    backHome: {
        marginTop: 18,
        height: 48,
        paddingHorizontal: 18,
        borderRadius: radius.md,
        backgroundColor: palette.ink,
        justifyContent: "center",
    },
    backHomeText: {
        fontFamily: fonts.semibold,
        color: palette.white,
        fontSize: 15,
    },
    hero: {
        height: 300,
    },
    floatingBar: {
        position: "absolute",
        left: 16,
        right: 16,
        flexDirection: "row",
        justifyContent: "space-between",
    },
    floatingRight: {
        flexDirection: "row",
        gap: 8,
    },
    noBorder: {
        borderWidth: 0,
    },
    sheet: {
        marginTop: -28,
        borderTopLeftRadius: radius.sheet,
        borderTopRightRadius: radius.sheet,
        backgroundColor: palette.paper,
        paddingHorizontal: 16,
        paddingTop: 24,
        gap: 24,
    },
    titleBlock: {
        gap: 10,
    },
    tagsRow: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 6,
    },
    tagOutline: {
        backgroundColor: palette.white,
        borderWidth: 1,
        borderColor: palette.line,
        paddingHorizontal: 10,
        paddingVertical: 4,
    },
    name: {
        fontFamily: fonts.display,
        fontSize: 34,
        lineHeight: 36,
        letterSpacing: -1.2,
        color: palette.ink,
    },
    metaRow: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 5,
    },
    metaStrong: {
        fontFamily: fonts.bold,
        fontSize: 14,
        color: palette.ink,
    },
    actionRow: {
        flexDirection: "row",
        gap: 8,
        marginTop: -6,
    },
    actionBtn: {
        flex: 1,
        height: 52,
        borderRadius: radius.md,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 7,
    },
    actionPrimary: {
        backgroundColor: palette.ink,
    },
    actionSecondary: {
        backgroundColor: palette.white,
        borderWidth: 1.5,
        borderColor: palette.ink,
    },
    actionText: {
        fontFamily: fonts.semibold,
        fontSize: 14,
    },
    section: {
        gap: 12,
    },
    sectionHead: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
    },
    ticket: {
        flexDirection: "row",
        minHeight: 84,
        borderRadius: radius.xl,
        backgroundColor: palette.white,
    },
    ticketBody: {
        flex: 1,
        minWidth: 0,
        padding: 16,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    ticketImage: {
        width: 52,
        height: 52,
        borderRadius: 12,
    },
    ticketTitle: {
        flex: 1,
        fontFamily: fonts.displayBold,
        fontSize: 18,
        lineHeight: 22,
        color: palette.ink,
    },
    ticketStub: {
        width: 104,
        backgroundColor: palette.mustard,
        borderTopRightRadius: radius.xl,
        borderBottomRightRadius: radius.xl,
        borderLeftWidth: 2,
        borderLeftColor: "rgba(23,21,15,0.18)",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 8,
    },
    notch: {
        position: "absolute",
        left: -10,
        width: 18,
        height: 18,
        borderRadius: 9,
        backgroundColor: palette.paper,
    },
    ticketPrice: {
        fontFamily: fonts.display,
        fontSize: 24,
        letterSpacing: -0.8,
        color: palette.ink,
    },
    conditions: {
        flexDirection: "row",
        gap: 12,
        padding: 14,
        borderRadius: radius.lg,
        backgroundColor: palette.mustardSoft,
    },
    conditionsText: {
        flex: 1,
        fontFamily: fonts.medium,
        fontSize: 14,
        lineHeight: 20,
        color: palette.ink,
    },
    hoursCard: {
        backgroundColor: palette.white,
        borderRadius: radius.xl,
        padding: 8,
    },
    hoursRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 12,
        paddingVertical: 11,
        gap: 12,
    },
    hoursRowBorder: {
        borderBottomWidth: 1,
        borderBottomColor: palette.lineSoft,
    },
    hoursToday: {
        backgroundColor: palette.mustard,
        borderRadius: 12,
    },
    hoursDayWrap: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    hoursDay: {
        fontFamily: fonts.regular,
        fontSize: 15,
        color: palette.ink,
    },
    hoursVal: {
        flexShrink: 1,
        textAlign: "right",
        fontFamily: fonts.regular,
        fontSize: 15,
        color: palette.ink,
        fontVariant: ["tabular-nums"],
    },
    hoursStrong: {
        fontFamily: fonts.bold,
    },
    todayBadge: {
        paddingHorizontal: 7,
        paddingVertical: 2,
        borderRadius: 6,
        backgroundColor: palette.ink,
    },
    todayBadgeText: {
        fontFamily: fonts.bold,
        fontSize: 10,
        letterSpacing: 0.6,
        textTransform: "uppercase",
        color: palette.mustard,
    },
    descText: {
        fontFamily: fonts.regular,
        fontSize: 15,
        lineHeight: 23,
        color: palette.body,
    },
    addressCard: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        padding: 14,
        borderRadius: radius.xl,
        backgroundColor: palette.white,
    },
    smallBtn: {
        height: 40,
        paddingHorizontal: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: palette.line,
        justifyContent: "center",
    },
    smallBtnText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
        color: palette.ink,
    },
    outlineBtn: {
        height: 40,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: palette.ink,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    outlineBtnText: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.ink,
    },
    noReviews: {
        alignItems: "center",
        gap: 6,
        paddingVertical: 24,
        borderRadius: radius.xl,
        backgroundColor: palette.white,
    },
    noReviewsIcon: {
        width: 56,
        height: 56,
        borderRadius: 18,
        backgroundColor: palette.mustard,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ rotate: "-6deg" }],
        marginBottom: 6,
    },
    showMoreBtn: {
        alignSelf: "center",
        paddingVertical: 10,
        paddingHorizontal: 12,
    },
    showMoreText: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.ink,
        textDecorationLine: "underline",
    },
    reportBtn: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingTop: 18,
        paddingBottom: 8,
        borderTopWidth: 1,
        borderTopColor: palette.line,
    },
    reportText: {
        fontFamily: fonts.medium,
        fontSize: 14,
        color: palette.muted,
    },
    reportLink: {
        fontFamily: fonts.semibold,
        color: palette.ink,
        textDecorationLine: "underline",
    },
})
