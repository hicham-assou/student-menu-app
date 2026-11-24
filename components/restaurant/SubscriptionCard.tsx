import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { formatPrice } from "@/lib/price"
import { fonts, palette, radius } from "@/constants/theme"
import type { Restaurant } from "@/types"

export const SUBSCRIPTION_STATUS: Record<string, { label: string; bg: string; fg: string }> = {
    active: { label: "Actif", bg: palette.greenSoft, fg: palette.greenDark },
    trial: { label: "Essai", bg: palette.mustardSoft, fg: palette.mustardDark },
    inactive: { label: "Inactif", bg: palette.sand, fg: palette.sandText },
    expired: { label: "Expiré", bg: palette.tomatoSoft, fg: palette.tomatoDark },
}

function formatDate(value?: string | null): string | null {
    if (!value) return null
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return null
    return d.toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric" })
}

export function daysLeft(value?: string | null): number | null {
    if (!value) return null
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return null
    return Math.ceil((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
}

/** Part de la période d'abonnement déjà écoulée (0–100), ou null si inconnue. */
export function elapsedPercent(start?: string | null, end?: string | null): number | null {
    if (!start || !end) return null
    const s = new Date(start).getTime()
    const e = new Date(end).getTime()
    if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return null
    return Math.min(100, Math.max(0, ((Date.now() - s) / (e - s)) * 100))
}

interface Props {
    restaurant: Restaurant
    /** Affiche aussi les infos de suivi (contact, notes) */
    detailed?: boolean
    style?: StyleProp<ViewStyle>
}

export function SubscriptionCard({ restaurant, detailed = true, style }: Props) {
    const status = SUBSCRIPTION_STATUS[restaurant.subscription_status] ?? SUBSCRIPTION_STATUS.inactive
    const end = formatDate(restaurant.subscription_end_date)
    const remaining = daysLeft(restaurant.subscription_end_date)
    const isTrial = restaurant.subscription_status === "trial"
    const elapsed = elapsedPercent(restaurant.subscription_start_date, restaurant.subscription_end_date)

    const formula = isTrial
        ? "Période d'essai"
        : restaurant.subscription_period === "yearly"
            ? "Abonnement annuel"
            : restaurant.subscription_period === "monthly"
                ? "Abonnement mensuel"
                : "Abonnement"

    const rows: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }[] = []
    const start = formatDate(restaurant.subscription_start_date)
    if (start) rows.push({ icon: "calendar-outline", label: "Début", value: start })
    if (restaurant.subscription_price != null) {
        const period =
            restaurant.subscription_period === "yearly" ? " / an" : restaurant.subscription_period === "monthly" ? " / mois" : ""
        rows.push({ icon: "pricetag-outline", label: "Tarif", value: `${formatPrice(restaurant.subscription_price)}${period}` })
    }
    if (detailed) {
        if (restaurant.contact_person) rows.push({ icon: "person-outline", label: "Contact", value: restaurant.contact_person })
        if (restaurant.contact_email) rows.push({ icon: "mail-outline", label: "E-mail", value: restaurant.contact_email })
        const lastContact = formatDate(restaurant.last_contact_date)
        if (lastContact) rows.push({ icon: "chatbubble-ellipses-outline", label: "Dernier contact", value: lastContact })
    }

    return (
        <View style={[styles.card, style]}>
            <View style={styles.header}>
                <Text style={styles.title}>{formula}</Text>
                <View style={[styles.badge, { backgroundColor: status.bg }]}>
                    <Text style={[styles.badgeText, { color: status.fg }]}>{status.label}</Text>
                </View>
            </View>

            {end ? (
                <Text style={styles.until}>
                    {remaining != null && remaining < 0
                        ? `Terminé le ${end}`
                        : isTrial && remaining != null
                            ? `${remaining} jour${remaining > 1 ? "s" : ""} d'essai restant${remaining > 1 ? "s" : ""} · jusqu'au ${end}`
                            : `Jusqu'au ${end}`}
                </Text>
            ) : null}

            {elapsed != null ? (
                <View
                    style={styles.track}
                    accessibilityRole="progressbar"
                    accessibilityLabel="Période d'abonnement écoulée"
                    accessibilityValue={{ min: 0, max: 100, now: Math.round(elapsed) }}
                >
                    <View style={[styles.fill, { width: `${elapsed}%` }]} />
                </View>
            ) : null}

            {rows.map((r, i) => (
                <View key={i} style={styles.row}>
                    <View style={styles.rowLeft}>
                        <Ionicons name={r.icon} size={15} color={palette.muted} />
                        <Text style={styles.rowLabel}>{r.label}</Text>
                    </View>
                    <Text style={styles.rowValue} numberOfLines={1}>
                        {r.value}
                    </Text>
                </View>
            ))}

            {detailed && restaurant.notes ? (
                <View style={styles.notes}>
                    <Text style={styles.notesLabel}>Notes</Text>
                    <Text style={styles.notesText}>{restaurant.notes}</Text>
                </View>
            ) : null}

            <Text style={styles.hint}>Visible uniquement par toi.</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    card: {
        padding: 14,
        borderRadius: radius.lg,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: palette.switchOff,
        backgroundColor: palette.white,
        gap: 8,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
    },
    title: {
        fontFamily: fonts.bold,
        fontSize: 14,
        color: palette.ink,
    },
    badge: {
        paddingHorizontal: 9,
        paddingVertical: 3,
        borderRadius: 8,
    },
    badgeText: {
        fontFamily: fonts.bold,
        fontSize: 12,
    },
    until: {
        fontFamily: fonts.medium,
        fontSize: 12.5,
        color: palette.muted,
    },
    track: {
        height: 8,
        borderRadius: 4,
        backgroundColor: palette.lineSoft,
        overflow: "hidden",
    },
    fill: {
        height: "100%",
        borderRadius: 4,
        backgroundColor: palette.ink,
    },
    row: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        paddingVertical: 4,
    },
    rowLeft: {
        flexDirection: "row",
        alignItems: "center",
        gap: 7,
    },
    rowLabel: {
        fontFamily: fonts.medium,
        fontSize: 13,
        color: palette.muted,
    },
    rowValue: {
        flexShrink: 1,
        fontFamily: fonts.semibold,
        fontSize: 13,
        color: palette.ink,
    },
    notes: {
        padding: 10,
        borderRadius: radius.sm,
        backgroundColor: palette.paper,
        gap: 2,
    },
    notesLabel: {
        fontFamily: fonts.bold,
        fontSize: 11,
        letterSpacing: 0.8,
        textTransform: "uppercase",
        color: palette.muted,
    },
    notesText: {
        fontFamily: fonts.regular,
        fontSize: 13,
        lineHeight: 18,
        color: palette.ink,
    },
    hint: {
        fontFamily: fonts.medium,
        fontSize: 12,
        color: palette.muted,
    },
})
