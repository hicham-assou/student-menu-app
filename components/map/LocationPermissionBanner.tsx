import { Pressable, StyleSheet, Text, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import type { LocationStatus } from "@/hooks/useUserLocation"
import { fonts, palette, radius, shadow } from "@/constants/theme"

interface Props {
    status: LocationStatus
    onRequest: () => void
    onOpenSettings: () => void
    onDismiss?: () => void
}

/**
 * Banner contextuel affiche en haut de la carte selon l'etat de la geoloc.
 * Ne s'affiche que si l'utilisateur n'a pas de position utilisable.
 */
export function LocationPermissionBanner({
    status,
    onRequest,
    onOpenSettings,
    onDismiss,
}: Props) {
    if (status === "granted" || status === "idle" || status === "requesting") {
        return null
    }

    const config = getConfig(status)
    const action = config.action === "request" ? onRequest : onOpenSettings

    return (
        <View style={[styles.container, shadow.card]}>
            <View style={[styles.iconCircle, { backgroundColor: config.iconBg }]}>
                <Ionicons name={config.icon} size={18} color={config.iconColor} />
            </View>
            <View style={styles.text}>
                <Text style={styles.title}>{config.title}</Text>
                <Text style={styles.message}>{config.message}</Text>
            </View>
            <Pressable onPress={action} style={styles.cta} hitSlop={6}>
                <Text style={styles.ctaText}>{config.cta}</Text>
            </Pressable>
            {onDismiss && (
                <Pressable onPress={onDismiss} hitSlop={10} style={styles.dismiss}>
                    <Ionicons name="close" size={16} color={palette.muted} />
                </Pressable>
            )}
        </View>
    )
}

function getConfig(status: LocationStatus) {
    switch (status) {
        case "denied":
            return {
                icon: "location-outline" as const,
                iconBg: palette.mustardSoft,
                iconColor: palette.ink,
                title: "Localisation refusée",
                message: "Active-la dans les paramètres pour voir les restos près de toi.",
                cta: "Paramètres",
                action: "settings" as const,
            }
        case "services-off":
            return {
                icon: "navigate-outline" as const,
                iconBg: palette.mustardSoft,
                iconColor: palette.ink,
                title: "GPS désactivé",
                message: "Active la localisation de ton téléphone.",
                cta: "Paramètres",
                action: "settings" as const,
            }
        case "error":
        default:
            return {
                icon: "alert-circle-outline" as const,
                iconBg: palette.mustardSoft,
                iconColor: palette.mustardDark,
                title: "Position indisponible",
                message: "Impossible de récupérer ta position.",
                cta: "Réessayer",
                action: "request" as const,
            }
    }
}

const styles = StyleSheet.create({
    container: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        marginHorizontal: 16,
        marginTop: 4,
        paddingHorizontal: 12,
        paddingVertical: 10,
        backgroundColor: palette.white,
        borderRadius: radius.lg,
    },
    iconCircle: {
        width: 36,
        height: 36,
        borderRadius: 11,
        justifyContent: "center",
        alignItems: "center",
    },
    text: {
        flex: 1,
        gap: 1,
    },
    title: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.ink,
    },
    message: {
        fontFamily: fonts.medium,
        fontSize: 12,
        lineHeight: 16,
        color: palette.muted,
    },
    cta: {
        height: 36,
        paddingHorizontal: 12,
        borderRadius: radius.sm,
        backgroundColor: palette.ink,
        justifyContent: "center",
    },
    ctaText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
        color: palette.white,
    },
    dismiss: {
        padding: 2,
    },
})
