import { useEffect, useRef } from "react"
import { Animated, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import type { Restaurant } from "@/types"
import { calculateDistance, formatDistance, openDirections } from "@/lib/utils"
import { minMenuPrice } from "@/lib/price"
import { getCategory } from "@/constants/discovery"
import { fonts, palette, radius, shadow, type } from "@/constants/theme"
import { RestaurantVisual } from "@/components/ui/CategoryArt"
import { OpenStatus, PriceTag } from "@/components/ui/kit"

interface RestaurantPreviewCardProps {
    restaurant: Restaurant
    userLocation: { latitude: number; longitude: number } | null
    onClose: () => void
    onViewDetails: (id: string) => void
}

export function RestaurantPreviewCard({ restaurant, userLocation, onClose, onViewDetails }: RestaurantPreviewCardProps) {
    const translateY = useRef(new Animated.Value(60)).current
    const opacity = useRef(new Animated.Value(0)).current

    useEffect(() => {
        translateY.setValue(60)
        opacity.setValue(0)
        Animated.parallel([
            Animated.spring(translateY, { toValue: 0, useNativeDriver: true, friction: 9, tension: 60 }),
            Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
        ]).start()
    }, [restaurant.id, translateY, opacity])

    const distance = userLocation
        ? formatDistance(
              calculateDistance(userLocation.latitude, userLocation.longitude, restaurant.latitude, restaurant.longitude),
          ).replace(/(\d)(m|km)$/, "$1 $2")
        : null
    const category = getCategory(restaurant.categories?.[0])
    const minPrice = minMenuPrice(restaurant.student_menu)
    const menuCount = restaurant.student_menu?.length ?? 0
    const meta = [category?.label, distance, menuCount > 0 ? `${menuCount} menu${menuCount > 1 ? "s" : ""}` : null]
        .filter(Boolean)
        .join(" · ")

    return (
        <Animated.View style={[styles.card, shadow.float, { opacity, transform: [{ translateY }] }]}>
            <View style={styles.row}>
                <RestaurantVisual restaurant={restaurant} style={styles.thumb} iconSize={40} />
                <View style={styles.info}>
                    <View style={styles.titleRow}>
                        <Text style={styles.title} numberOfLines={2}>
                            {restaurant.name}
                        </Text>
                        <PriceTag price={minPrice} size="sm" prefix="" rotate={-3} />
                    </View>
                    {meta ? <Text style={type.meta} numberOfLines={1}>{meta}</Text> : null}
                    <OpenStatus hours={restaurant.hours} />
                </View>
                <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={10} accessibilityLabel="Fermer">
                    <Ionicons name="close" size={18} color={palette.muted} />
                </Pressable>
            </View>

            <View style={styles.actions}>
                <TouchableOpacity
                    style={styles.primary}
                    onPress={() => onViewDetails(restaurant.id)}
                    activeOpacity={0.85}
                    accessibilityRole="button"
                >
                    <Text style={styles.primaryText}>Voir la fiche</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.secondary}
                    onPress={() => openDirections(restaurant.latitude, restaurant.longitude, restaurant.address)}
                    activeOpacity={0.85}
                    accessibilityRole="button"
                    accessibilityLabel="Itinéraire"
                >
                    <Ionicons name="navigate" size={18} color={palette.ink} />
                </TouchableOpacity>
            </View>
        </Animated.View>
    )
}

const styles = StyleSheet.create({
    card: {
        position: "absolute",
        bottom: 100,
        left: 16,
        right: 16,
        backgroundColor: palette.white,
        borderRadius: radius.card,
        padding: 12,
        gap: 12,
    },
    row: {
        flexDirection: "row",
        gap: 12,
    },
    thumb: {
        width: 84,
        height: 84,
        borderRadius: radius.lg,
    },
    info: {
        flex: 1,
        minWidth: 0,
        gap: 4,
        paddingTop: 2,
    },
    titleRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        justifyContent: "space-between",
        gap: 8,
        paddingRight: 22,
    },
    title: {
        flex: 1,
        fontFamily: fonts.displayBold,
        fontSize: 18,
        lineHeight: 21,
        color: palette.ink,
    },
    closeBtn: {
        position: "absolute",
        top: -2,
        right: -2,
        width: 28,
        height: 28,
        alignItems: "center",
        justifyContent: "center",
    },
    actions: {
        flexDirection: "row",
        gap: 8,
    },
    primary: {
        flex: 1,
        height: 46,
        borderRadius: radius.md,
        backgroundColor: palette.ink,
        alignItems: "center",
        justifyContent: "center",
    },
    primaryText: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.white,
    },
    secondary: {
        width: 46,
        height: 46,
        borderRadius: radius.md,
        borderWidth: 1.5,
        borderColor: palette.ink,
        alignItems: "center",
        justifyContent: "center",
    },
})
