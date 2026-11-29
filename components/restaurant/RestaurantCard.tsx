import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { minMenuPrice } from "@/lib/price"
import { formatDistance } from "@/lib/utils"
import { getCategory, getTag } from "@/constants/discovery"
import { palette, radius, shadow, type } from "@/constants/theme"
import { RestaurantVisual } from "@/components/ui/CategoryArt"
import { OpenStatus, PriceTag, Tag } from "@/components/ui/kit"
import type { Restaurant } from "@/types"

interface RestaurantCardProps {
    restaurant: Restaurant
    isFavorite: boolean
    onToggleFavorite: () => void
    /** Distance en km depuis l'utilisateur, si connue */
    distance?: number | null
}

// Légère variation d'inclinaison pour que les étiquettes aient l'air collées à la main
const TILTS = [-3, 2, -2, 3, -1]

export function RestaurantCard({ restaurant, isFavorite, onToggleFavorite, distance }: RestaurantCardProps) {
    const router = useRouter()
    const minPrice = minMenuPrice(restaurant.student_menu)
    const category = getCategory(restaurant.categories?.[0])
    const tags = (restaurant.tags || []).map(getTag).filter(Boolean)
    const tilt = TILTS[(restaurant.name?.length ?? 0) % TILTS.length]

    const meta = [
        category?.label,
        restaurant.city,
        distance != null ? formatDistance(distance).replace(/(\d)(m|km)$/, "$1 $2") : null,
    ]
        .filter(Boolean)
        .join(" · ")

    return (
        <View style={[styles.card, shadow.card]}>
            <TouchableOpacity
                activeOpacity={0.92}
                onPress={() => router.push(`/restaurant/${restaurant.id}`)}
                accessibilityRole="button"
                accessibilityLabel={`${restaurant.name}, voir la fiche`}
            >
                <View>
                    <RestaurantVisual restaurant={restaurant} style={styles.visual} iconSize={84} />
                    <PriceTag price={minPrice} rotate={tilt} style={styles.price} />
                </View>

                <View style={styles.body}>
                    <Text style={type.cardTitle} numberOfLines={1}>
                        {restaurant.name}
                    </Text>
                    {meta ? (
                        <Text style={type.meta} numberOfLines={1}>
                            {meta}
                        </Text>
                    ) : null}
                    <View style={styles.statusRow}>
                        <OpenStatus hours={restaurant.hours} />
                        {tags.map((t) => t && <Tag key={t.id} label={t.label} />)}
                    </View>
                </View>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.heartBtn, shadow.soft]}
                onPress={onToggleFavorite}
                activeOpacity={0.8}
                hitSlop={6}
                accessibilityRole="button"
                accessibilityLabel={isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                accessibilityState={{ selected: isFavorite }}
            >
                <Ionicons
                    name={isFavorite ? "heart" : "heart-outline"}
                    size={20}
                    color={isFavorite ? palette.tomato : palette.ink}
                />
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    card: {
        borderRadius: radius.card,
        backgroundColor: palette.white,
    },
    visual: {
        height: 156,
        borderTopLeftRadius: radius.card,
        borderTopRightRadius: radius.card,
    },
    price: {
        position: "absolute",
        left: 14,
        top: 14,
    },
    heartBtn: {
        position: "absolute",
        top: 12,
        right: 12,
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: palette.white,
        justifyContent: "center",
        alignItems: "center",
    },
    body: {
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 16,
        gap: 6,
    },
    statusRow: {
        flexDirection: "row",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 8,
        marginTop: 2,
    },
})
