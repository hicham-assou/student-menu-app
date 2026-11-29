import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { supabase } from "@/lib/supabase"
import { CustomAlertManager } from "@/components/customAlert/CustomAlert"
import { RestaurantVisual } from "@/components/ui/CategoryArt"
import { ScreenHeader, Stars } from "@/components/ui/kit"
import { Button } from "@/components/ui/Button"
import { fonts, palette, radius, type } from "@/constants/theme"

interface Review {
    id: string
    rating: number
    comment: string
    created_at: string
    restaurant: {
        id: string
        name: string
        image: string
        city: string
        categories?: string[]
    }
}

export default function MyReviewsScreen() {
    const router = useRouter()
    const { user } = useAuth()
    const [reviews, setReviews] = useState<Review[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchReviews()
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const fetchReviews = async () => {
        if (!user) {
            setLoading(false)
            return
        }

        try {
            const { data, error } = await supabase
                .from("reviews")
                .select(
                    `
          id,
          rating,
          comment,
          created_at,
          restaurant:restaurants (
            id,
            name,
            image,
            city,
            categories
          )
        `,
                )
                .eq("user_id", user.id)
                .order("created_at", { ascending: false })

            if (error) throw error
            // Supabase renvoie la relation `restaurant` sous forme de tableau : on l'aplatit
            setReviews(
                ((data as any[]) || []).map((r) => ({
                    ...r,
                    restaurant: Array.isArray(r.restaurant) ? r.restaurant[0] : r.restaurant,
                })),
            )
        } catch (error) {
            console.error("Error fetching reviews:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteReview = async (reviewId: string) => {
        CustomAlertManager.alert("Supprimer l'avis", "Es-tu sûr de vouloir supprimer cet avis ?", "confirm", [
            { text: "Annuler", style: "cancel" },
            {
                text: "Supprimer",
                style: "destructive",
                onPress: async () => {
                    try {
                        const { error } = await supabase.from("reviews").delete().eq("id", reviewId)
                        if (error) throw error
                        setReviews((prev) => prev.filter((r) => r.id !== reviewId))
                        CustomAlertManager.alert("C'est fait", "Ton avis a été supprimé.", "success")
                    } catch (error) {
                        console.error("Error deleting review:", error)
                        CustomAlertManager.alert("Erreur", "Impossible de supprimer l'avis", "error")
                    }
                },
            },
        ])
    }

    const header = (
        <ScreenHeader
            title="Mes avis"
            subtitle={
                reviews.length > 0
                    ? `${reviews.length} avis publié${reviews.length > 1 ? "s" : ""} · merci, ça aide les autres étudiant·es`
                    : undefined
            }
            style={{ marginBottom: 20 }}
        />
    )

    const renderReview = ({ item }: { item: Review }) => (
        <View style={styles.card}>
            <TouchableOpacity
                style={styles.cardHead}
                onPress={() => item.restaurant && router.push(`/restaurant/${item.restaurant.id}`)}
                activeOpacity={0.8}
                accessibilityRole="button"
            >
                <RestaurantVisual
                    restaurant={{ image: item.restaurant?.image, categories: item.restaurant?.categories }}
                    style={styles.thumb}
                    iconSize={22}
                />
                <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.restoName} numberOfLines={1}>
                        {item.restaurant?.name ?? "Resto"}
                    </Text>
                    <Text style={type.caption}>
                        {new Date(item.created_at).toLocaleDateString("fr-BE", { day: "numeric", month: "short", year: "numeric" })}
                    </Text>
                </View>
                <Stars rating={item.rating} size={15} />
            </TouchableOpacity>

            {item.comment ? <Text style={styles.comment}>{item.comment}</Text> : null}

            <View style={styles.actions}>
                <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => item.restaurant && router.push(`/restaurant/${item.restaurant.id}`)}
                    accessibilityRole="button"
                >
                    <Ionicons name="create-outline" size={16} color={palette.ink} />
                    <Text style={styles.actionText}>Modifier</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteReview(item.id)} accessibilityRole="button">
                    <Ionicons name="trash-outline" size={16} color={palette.tomatoDark} />
                    <Text style={[styles.actionText, { color: palette.tomatoDark }]}>Supprimer</Text>
                </TouchableOpacity>
            </View>
        </View>
    )

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={loading ? [] : reviews}
                renderItem={renderReview}
                keyExtractor={(item) => item.id}
                ListHeaderComponent={header}
                ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    loading ? (
                        <ActivityIndicator color={palette.ink} style={{ marginTop: 40 }} />
                    ) : (
                        <View style={styles.empty}>
                            <View style={styles.emptyIcon}>
                                <Ionicons name="star" size={34} color={palette.star} />
                            </View>
                            <Text style={[type.cardTitle, { textAlign: "center" }]}>Aucun avis pour l'instant</Text>
                            <Text style={[type.meta, { textAlign: "center", fontSize: 14 }]}>
                                Donne ton avis sur un resto que tu as testé, ça aide les autres étudiant·es.
                            </Text>
                            <Button title="Trouver un resto" onPress={() => router.push("/(tabs)")} style={{ alignSelf: "stretch", marginTop: 10 }} />
                        </View>
                    )
                }
            />
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.paper,
    },
    listContent: {
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: 40,
    },
    card: {
        backgroundColor: palette.white,
        borderRadius: radius.xl,
        padding: 16,
        gap: 12,
    },
    cardHead: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    thumb: {
        width: 44,
        height: 44,
        borderRadius: 12,
    },
    restoName: {
        fontFamily: fonts.displayBold,
        fontSize: 17,
        color: palette.ink,
    },
    comment: {
        fontFamily: fonts.regular,
        fontSize: 14.5,
        lineHeight: 21,
        color: palette.ink,
    },
    actions: {
        flexDirection: "row",
        gap: 8,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: palette.lineSoft,
    },
    editBtn: {
        height: 40,
        paddingHorizontal: 12,
        borderRadius: radius.sm,
        backgroundColor: palette.paper,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    deleteBtn: {
        height: 40,
        paddingHorizontal: 12,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    actionText: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.ink,
    },
    empty: {
        alignItems: "center",
        gap: 8,
        paddingTop: 30,
        paddingHorizontal: 20,
    },
    emptyIcon: {
        width: 80,
        height: 80,
        borderRadius: 26,
        backgroundColor: palette.white,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ rotate: "-6deg" }],
        marginBottom: 8,
    },
})
