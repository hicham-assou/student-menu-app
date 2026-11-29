import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import type { Review } from "@/types"
import { deleteReview } from "@/lib/reviews"
import { useAuth } from "@/contexts/AuthContext"
import { CustomAlertManager } from "@/components/customAlert/CustomAlert"
import { fonts, palette, radius, type } from "@/constants/theme"
import { InitialsAvatar, Stars } from "@/components/ui/kit"

interface ReviewCardProps {
    review: Review
    onDeleted?: () => void
    onEdit?: () => void
}

// Teintes d'avatar (choisies d'après le nom, pour rester stables)
const AVATAR_TINTS = [
    { bg: "#DCD9F0", fg: "#3D3880" },
    { bg: "#D5E3CF", fg: "#2F5A2A" },
    { bg: "#F6D7C8", fg: "#8A3A1F" },
    { bg: "#CFE3EE", fg: "#24597A" },
    { bg: "#F7E7B0", fg: "#6B4E00" },
]

export function formatRelativeDate(dateString: string) {
    const date = new Date(dateString)
    const days = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24))
    if (days <= 0) return "Aujourd'hui"
    if (days === 1) return "Hier"
    if (days < 7) return `Il y a ${days} jours`
    if (days < 30) return `Il y a ${Math.floor(days / 7)} sem.`
    if (days < 365) return `Il y a ${Math.floor(days / 30)} mois`
    return `Il y a ${Math.floor(days / 365)} an${Math.floor(days / 365) > 1 ? "s" : ""}`
}

export function ReviewCard({ review, onDeleted, onEdit }: ReviewCardProps) {
    const { user } = useAuth()
    const isOwnReview = user?.id === review.user_id
    const name = review.user?.full_name || "Utilisateur"
    const tint = AVATAR_TINTS[name.length % AVATAR_TINTS.length]

    const handleDelete = () => {
        CustomAlertManager.alert("Supprimer l'avis", "Es-tu sûr de vouloir supprimer cet avis ?", "confirm", [
            { text: "Annuler", style: "cancel" },
            {
                text: "Supprimer",
                style: "destructive",
                onPress: async () => {
                    const success = await deleteReview(review.id)
                    if (success && onDeleted) onDeleted()
                },
            },
        ])
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                {review.user?.avatar_url ? (
                    <Image source={{ uri: review.user.avatar_url }} style={styles.avatar} />
                ) : (
                    <InitialsAvatar name={name} size={40} bg={tint.bg} fg={tint.fg} />
                )}
                <View style={styles.userDetails}>
                    <Text style={type.bodyStrong} numberOfLines={1}>
                        {name}
                        {isOwnReview ? <Text style={{ color: palette.muted, fontFamily: fonts.medium }}> · toi</Text> : null}
                    </Text>
                    <Text style={type.caption}>{formatRelativeDate(review.created_at)}</Text>
                </View>
                <Stars rating={review.rating} size={14} />
            </View>

            {review.comment ? <Text style={styles.comment}>{review.comment}</Text> : null}

            {isOwnReview && (
                <View style={styles.actions}>
                    <TouchableOpacity onPress={onEdit} style={styles.actionEdit} activeOpacity={0.7} accessibilityRole="button">
                        <Ionicons name="create-outline" size={16} color={palette.ink} />
                        <Text style={styles.actionText}>Modifier</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={handleDelete} style={styles.actionDelete} activeOpacity={0.7} accessibilityRole="button">
                        <Ionicons name="trash-outline" size={16} color={palette.tomatoDark} />
                        <Text style={[styles.actionText, { color: palette.tomatoDark }]}>Supprimer</Text>
                    </TouchableOpacity>
                </View>
            )}
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: palette.white,
        padding: 16,
        borderRadius: radius.xl,
        gap: 10,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
    },
    userDetails: {
        flex: 1,
        minWidth: 0,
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
    actionEdit: {
        height: 40,
        paddingHorizontal: 12,
        borderRadius: radius.sm,
        backgroundColor: palette.paper,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    actionDelete: {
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
})
