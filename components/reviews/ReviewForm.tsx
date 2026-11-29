import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useState } from "react"
import { upsertReview } from "@/lib/reviews"
import type { Review } from "@/types"
import { CustomAlertManager } from "@/components/customAlert/CustomAlert"
import { fonts, palette, radius, type } from "@/constants/theme"

interface ReviewFormProps {
    restaurantId: string
    restaurantName?: string
    existingReview?: Review | null
    onSuccess: () => void
    onCancel?: () => void
}

const RATING_LABELS = ["", "Décevant", "Moyen", "Correct", "Très bien", "Excellent !"]
const MAX_LENGTH = 500

export function ReviewForm({ restaurantId, restaurantName, existingReview, onSuccess, onCancel }: ReviewFormProps) {
    const [rating, setRating] = useState(existingReview?.rating || 0)
    const [comment, setComment] = useState(existingReview?.comment || "")
    const [loading, setLoading] = useState(false)
    const [focused, setFocused] = useState(false)

    const handleSubmit = async () => {
        if (rating === 0) {
            CustomAlertManager.alert("Note manquante", "Touche les étoiles pour donner une note.", "error")
            return
        }

        try {
            setLoading(true)
            const result = await upsertReview(restaurantId, rating, comment)

            if (result) {
                CustomAlertManager.alert(
                    "Merci !",
                    existingReview ? "Ton avis a été mis à jour." : "Ton avis a été publié.",
                    "success",
                    [{ text: "OK", onPress: onSuccess }],
                )
            } else {
                CustomAlertManager.alert("Erreur", "Impossible de publier l'avis. Réessaie dans un instant.", "error")
            }
        } catch (error) {
            CustomAlertManager.alert("Erreur", "Une erreur est survenue", "error")
        } finally {
            setLoading(false)
        }
    }

    return (
        <View style={styles.container}>
            <View style={styles.headerRow}>
                <View style={{ flex: 1 }}>
                    <Text style={type.meta}>{existingReview ? "Modifier ton avis" : "Ton avis sur"}</Text>
                    <Text style={styles.title} numberOfLines={2}>
                        {restaurantName ?? "ce resto"}
                    </Text>
                </View>
                {onCancel && (
                    <TouchableOpacity
                        onPress={onCancel}
                        hitSlop={10}
                        style={styles.close}
                        accessibilityRole="button"
                        accessibilityLabel="Fermer"
                    >
                        <Ionicons name="close" size={20} color={palette.ink} />
                    </TouchableOpacity>
                )}
            </View>

            {/* Étoiles */}
            <View style={styles.starsBlock}>
                <View style={styles.stars}>
                    {[1, 2, 3, 4, 5].map((star) => (
                        <TouchableOpacity
                            key={star}
                            onPress={() => setRating(star)}
                            hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
                            activeOpacity={0.7}
                            accessibilityRole="button"
                            accessibilityLabel={`${star} étoile${star > 1 ? "s" : ""}`}
                            accessibilityState={{ selected: star === rating }}
                        >
                            <Ionicons name="star" size={40} color={star <= rating ? palette.star : palette.switchOff} />
                        </TouchableOpacity>
                    ))}
                </View>
                <Text style={styles.ratingLabel}>{rating > 0 ? RATING_LABELS[rating] : "Touche les étoiles pour noter"}</Text>
            </View>

            {/* Commentaire */}
            <View style={{ gap: 6 }}>
                <Text style={type.label}>
                    Ton commentaire <Text style={{ fontFamily: fonts.medium, color: palette.muted }}>(optionnel)</Text>
                </Text>
                <TextInput
                    placeholder="Ce que tu as mangé, l'accueil, l'attente…"
                    placeholderTextColor={palette.placeholder}
                    value={comment}
                    onChangeText={setComment}
                    maxLength={MAX_LENGTH}
                    multiline
                    textAlignVertical="top"
                    style={[styles.textInput, focused && styles.textInputFocused]}
                    onFocus={() => setFocused(true)}
                    onBlur={() => setFocused(false)}
                />
                <Text style={styles.counter}>
                    {comment.length} / {MAX_LENGTH}
                </Text>
            </View>

            {/* Bouton publier */}
            <TouchableOpacity
                onPress={handleSubmit}
                disabled={loading}
                style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
                activeOpacity={0.85}
                accessibilityRole="button"
            >
                <Text style={styles.submitText}>
                    {loading ? "Envoi…" : existingReview ? "Mettre à jour" : "Publier l'avis"}
                </Text>
            </TouchableOpacity>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: palette.white,
        borderRadius: radius.card,
        padding: 18,
        gap: 16,
        borderWidth: 2,
        borderColor: palette.ink,
    },
    headerRow: {
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
    },
    title: {
        fontFamily: fonts.display,
        fontSize: 22,
        lineHeight: 26,
        letterSpacing: -0.4,
        color: palette.ink,
    },
    close: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: palette.paper,
        alignItems: "center",
        justifyContent: "center",
    },
    starsBlock: {
        alignItems: "center",
        gap: 8,
        paddingVertical: 16,
        borderRadius: radius.xl,
        backgroundColor: palette.paper,
    },
    stars: {
        flexDirection: "row",
        gap: 6,
    },
    ratingLabel: {
        fontFamily: fonts.displayBold,
        fontSize: 17,
        color: palette.ink,
    },
    textInput: {
        minHeight: 110,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: palette.line,
        paddingHorizontal: 15,
        paddingVertical: 12,
        fontFamily: fonts.medium,
        fontSize: 15,
        lineHeight: 22,
        color: palette.ink,
        backgroundColor: palette.white,
    },
    textInputFocused: {
        borderWidth: 2,
        borderColor: palette.ink,
    },
    counter: {
        alignSelf: "flex-end",
        fontFamily: fonts.medium,
        fontSize: 12,
        color: palette.muted,
    },
    submitBtn: {
        height: 54,
        borderRadius: radius.lg,
        backgroundColor: palette.ink,
        alignItems: "center",
        justifyContent: "center",
    },
    submitBtnDisabled: {
        opacity: 0.5,
    },
    submitText: {
        fontFamily: fonts.semibold,
        fontSize: 16,
        color: palette.white,
    },
})
