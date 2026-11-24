// Petits composants partagés du design « Étiquette ».

import { useEffect, useState, type ReactNode } from "react"
import {
    ActivityIndicator,
    Image,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    type StyleProp,
    type TextStyle,
    type ViewStyle,
} from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { fonts, palette, radius, shadow, type } from "@/constants/theme"
import { formatPrice } from "@/lib/price"
import { getOpenStatus } from "@/lib/hours"
import type { WeeklyHours } from "@/types"

/* ------------------------------------------------------------------ */
/* Étiquette de prix                                                   */
/* ------------------------------------------------------------------ */

interface PriceTagProps {
    price: number | null | undefined
    prefix?: string
    size?: "sm" | "md" | "lg"
    rotate?: number
    variant?: "mustard" | "ink"
    style?: StyleProp<ViewStyle>
}

const PRICE_SIZES = {
    sm: { font: 15, prefix: 10, padH: 8, padV: 3, radius: 8 },
    md: { font: 21, prefix: 11, padH: 11, padV: 5, radius: 10 },
    lg: { font: 30, prefix: 13, padH: 14, padV: 7, radius: 14 },
}

/** L'étiquette moutarde « dès 6,50 € », signature du design. */
export function PriceTag({ price, prefix = "dès", size = "md", rotate = -3, variant = "mustard", style }: PriceTagProps) {
    if (price == null) return null
    const s = PRICE_SIZES[size]
    const ink = variant === "ink"
    return (
        <View
            style={[
                styles.priceTag,
                {
                    paddingHorizontal: s.padH,
                    paddingVertical: s.padV,
                    borderRadius: s.radius,
                    backgroundColor: ink ? palette.ink : palette.mustard,
                    transform: [{ rotate: `${rotate}deg` }],
                },
                style,
            ]}
        >
            {prefix ? (
                <Text style={[styles.pricePrefix, { fontSize: s.prefix, color: ink ? palette.mustard : palette.ink }]}>
                    {prefix}
                </Text>
            ) : null}
            <Text style={[styles.priceValue, { fontSize: s.font, color: ink ? palette.mustard : palette.ink }]}>
                {formatEuro(price)}
            </Text>
        </View>
    )
}

/** 6.5 -> "6,50 €" (avec espace insécable avant l'euro). */
export function formatEuro(price: number | string | null | undefined): string {
    const raw = formatPrice(price)
    return raw ? raw.replace("€", " €") : ""
}

/* ------------------------------------------------------------------ */
/* Statut ouvert / fermé                                               */
/* ------------------------------------------------------------------ */

export type OpenTone = "open" | "soon" | "closed"

export function getOpenTone(hours?: WeeklyHours | null, now: Date = new Date()) {
    const status = getOpenStatus(hours, now)
    if (!status) return null
    if (!status.isOpen) return { tone: "closed" as OpenTone, label: "Fermé", detail: lowerFirst(status.detail) }
    const match = status.detail.match(/(\d{2}):(\d{2})/)
    if (match) {
        const close = Number(match[1]) * 60 + Number(match[2])
        const cur = now.getHours() * 60 + now.getMinutes()
        let diff = close - cur
        if (diff < 0) diff += 24 * 60
        if (diff <= 60) return { tone: "soon" as OpenTone, label: "Ferme bientôt", detail: `${match[1]}:${match[2]}` }
        return { tone: "open" as OpenTone, label: "Ouvert", detail: `jusqu'à ${match[1]}:${match[2]}` }
    }
    return { tone: "open" as OpenTone, label: "Ouvert", detail: "" }
}

function lowerFirst(s: string) {
    return s ? s.charAt(0).toLowerCase() + s.slice(1) : s
}

const TONE_COLORS: Record<OpenTone, { text: string; dot: string; bg: string; strong: string }> = {
    open: { text: palette.green, dot: palette.greenDot, bg: palette.greenSoft, strong: palette.greenDark },
    soon: { text: palette.amber, dot: palette.amberDot, bg: palette.mustardSoft, strong: palette.amber },
    closed: { text: palette.muted, dot: palette.closedDot, bg: palette.sand, strong: palette.sandText },
}

interface OpenStatusProps {
    hours?: WeeklyHours | null
    variant?: "inline" | "pill"
    size?: number
}

/** « ● Ouvert · jusqu'à 23:00 » — toujours avec le mot, pas seulement la couleur. */
export function OpenStatus({ hours, variant = "inline", size = 13 }: OpenStatusProps) {
    const status = getOpenTone(hours)
    if (!status) return null
    const c = TONE_COLORS[status.tone]
    if (variant === "pill") {
        return (
            <View style={[styles.statusPill, { backgroundColor: c.bg }]}>
                <View style={[styles.statusDot, { backgroundColor: c.dot }]} />
                <Text style={[styles.statusStrong, { color: c.strong, fontSize: size }]}>
                    {status.label}
                    {status.detail ? ` · ${status.detail}` : ""}
                </Text>
            </View>
        )
    }
    return (
        <View style={styles.statusInline}>
            <View style={[styles.statusDot, { backgroundColor: c.dot, width: 7, height: 7 }]} />
            <Text style={[styles.statusStrong, { color: c.text, fontSize: size }]} numberOfLines={1}>
                {status.label}
                {status.detail ? <Text style={styles.statusDetail}>{` · ${status.detail}`}</Text> : null}
            </Text>
        </View>
    )
}

/* ------------------------------------------------------------------ */
/* Étoiles                                                             */
/* ------------------------------------------------------------------ */

export function Stars({ rating, size = 14, gap = 1 }: { rating: number; size?: number; gap?: number }) {
    return (
        <View style={{ flexDirection: "row", gap }} accessibilityLabel={`${rating} sur 5`}>
            {[1, 2, 3, 4, 5].map((i) => (
                <Ionicons
                    key={i}
                    name="star"
                    size={size}
                    color={i <= Math.round(rating) ? palette.star : palette.line}
                />
            ))}
        </View>
    )
}

/* ------------------------------------------------------------------ */
/* Puces                                                               */
/* ------------------------------------------------------------------ */

interface ChipProps {
    label: string
    active?: boolean
    onPress?: () => void
    icon?: keyof typeof Ionicons.glyphMap
    dot?: boolean
    loading?: boolean
    disabled?: boolean
    floating?: boolean
    style?: StyleProp<ViewStyle>
}

export function Chip({ label, active, onPress, icon, dot, loading, disabled, floating, style }: ChipProps) {
    const fg = active ? palette.white : palette.ink
    return (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled || loading || !onPress}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityState={{ selected: !!active, disabled: !!disabled }}
            style={[
                styles.chip,
                active ? styles.chipActive : floating ? styles.chipFloating : styles.chipIdle,
                floating && shadow.soft,
                disabled && { opacity: 0.45 },
                style,
            ]}
        >
            {loading ? (
                <ActivityIndicator size="small" color={fg} />
            ) : dot ? (
                <View style={[styles.chipDot, { backgroundColor: active ? "#3FC07F" : palette.greenDot }]} />
            ) : icon ? (
                <Ionicons name={icon} size={14} color={fg} />
            ) : null}
            <Text style={[styles.chipText, { color: fg }]}>{label}</Text>
        </TouchableOpacity>
    )
}

/** Petite étiquette neutre (Halal, Végé…). */
export function Tag({ label, style }: { label: string; style?: StyleProp<ViewStyle> }) {
    return (
        <View style={[styles.tag, style]}>
            <Text style={styles.tagText}>{label}</Text>
        </View>
    )
}

/* ------------------------------------------------------------------ */
/* Interrupteur                                                        */
/* ------------------------------------------------------------------ */

interface ToggleProps {
    value: boolean
    onValueChange?: (v: boolean) => void
    accessibilityLabel: string
    disabled?: boolean
    small?: boolean
}

export function Toggle({ value, onValueChange, accessibilityLabel, disabled, small }: ToggleProps) {
    const w = small ? 44 : 52
    const h = small ? 26 : 30
    const k = h - 6
    return (
        <Pressable
            onPress={() => onValueChange?.(!value)}
            disabled={disabled}
            accessibilityRole="switch"
            accessibilityState={{ checked: value, disabled: !!disabled }}
            accessibilityLabel={accessibilityLabel}
            hitSlop={8}
            style={[
                styles.toggle,
                {
                    width: w,
                    height: h,
                    backgroundColor: value ? palette.ink : palette.switchOff,
                    justifyContent: value ? "flex-end" : "flex-start",
                    opacity: disabled ? 0.5 : 1,
                },
            ]}
        >
            <View
                style={{
                    width: k,
                    height: k,
                    borderRadius: k / 2,
                    backgroundColor: value ? palette.mustard : palette.white,
                }}
            />
        </Pressable>
    )
}

/* ------------------------------------------------------------------ */
/* Bientôt disponible                                                  */
/* ------------------------------------------------------------------ */

export function SoonBadge({ label = "Bientôt", style }: { label?: string; style?: StyleProp<ViewStyle> }) {
    return (
        <View style={[styles.soonBadge, style]}>
            <Text style={styles.soonBadgeText}>{label}</Text>
        </View>
    )
}

export function SoonBanner({ title = "Bientôt disponible", children }: { title?: string; children?: ReactNode }) {
    return (
        <View style={styles.soonBanner}>
            <Ionicons name="time-outline" size={20} color={palette.mustardDark} style={{ marginTop: 1 }} />
            <Text style={styles.soonBannerText}>
                <Text style={{ fontFamily: fonts.bold }}>{title}. </Text>
                {children}
            </Text>
        </View>
    )
}

/* ------------------------------------------------------------------ */
/* En-têtes d'écran                                                    */
/* ------------------------------------------------------------------ */

export function RoundButton({
    icon,
    onPress,
    label,
    tone = "light",
    size = 44,
    iconColor,
    style,
}: {
    icon: keyof typeof Ionicons.glyphMap
    onPress?: () => void
    label: string
    tone?: "light" | "ink" | "paper"
    size?: number
    iconColor?: string
    style?: StyleProp<ViewStyle>
}) {
    const bg = tone === "ink" ? palette.ink : tone === "paper" ? palette.paper : palette.white
    const fg = iconColor ?? (tone === "ink" ? palette.white : palette.ink)
    return (
        <TouchableOpacity
            onPress={onPress}
            accessibilityRole="button"
            accessibilityLabel={label}
            activeOpacity={0.8}
            hitSlop={6}
            style={[
                styles.round,
                { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
                tone === "light" && styles.roundBorder,
                style,
            ]}
        >
            <Ionicons name={icon} size={Math.round(size * 0.48)} color={fg} />
        </TouchableOpacity>
    )
}

export function BackButton({ onPress, label = "Retour", icon = "chevron-back" }: {
    onPress?: () => void
    label?: string
    icon?: keyof typeof Ionicons.glyphMap
}) {
    const router = useRouter()
    return (
        <RoundButton
            icon={icon}
            label={label}
            onPress={onPress ?? (() => (router.canGoBack() ? router.back() : router.replace("/")))}
        />
    )
}

interface ScreenHeaderProps {
    title: string
    eyebrow?: string
    eyebrowTone?: "muted" | "tomato"
    subtitle?: string
    back?: boolean
    onBack?: () => void
    right?: ReactNode
    style?: StyleProp<ViewStyle>
    titleStyle?: StyleProp<TextStyle>
}

/** En-tête standard : bouton retour, sur-titre, grand titre, sous-titre. */
export function ScreenHeader({
    title,
    eyebrow,
    eyebrowTone = "muted",
    subtitle,
    back = true,
    onBack,
    right,
    style,
    titleStyle,
}: ScreenHeaderProps) {
    return (
        <View style={[styles.header, style]}>
            {(back || right) && (
                <View style={styles.headerTop}>
                    {back ? <BackButton onPress={onBack} /> : <View />}
                    {right}
                </View>
            )}
            <View>
                {eyebrow ? (
                    <Text style={[type.eyebrow, eyebrowTone === "tomato" && { color: palette.tomatoDark }]}>{eyebrow}</Text>
                ) : null}
                <Text style={[type.screenTitle, eyebrow ? { marginTop: 2 } : null, titleStyle]}>{title}</Text>
                {subtitle ? <Text style={[type.meta, { fontSize: 14, marginTop: 4 }]}>{subtitle}</Text> : null}
            </View>
        </View>
    )
}

/** Titre de groupe en petites capitales (« MON ACTIVITÉ »). */
export function GroupLabel({ children, right }: { children: string; right?: ReactNode }) {
    return (
        <View style={styles.groupLabelRow}>
            <Text style={type.eyebrow}>{children}</Text>
            {right}
        </View>
    )
}

/** Segmented control (onglets en pilule). */
export function Segmented<T extends string>({
    options,
    value,
    onChange,
    dark,
}: {
    options: { value: T; label: string }[]
    value: T
    onChange: (v: T) => void
    dark?: boolean
}) {
    return (
        <View style={styles.segmented} accessibilityRole="tablist">
            {options.map((o) => {
                const active = o.value === value
                return (
                    <TouchableOpacity
                        key={o.value}
                        onPress={() => onChange(o.value)}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        activeOpacity={0.85}
                        style={[
                            styles.segment,
                            active && (dark ? styles.segmentActiveDark : styles.segmentActive),
                        ]}
                    >
                        <Text
                            style={[
                                styles.segmentText,
                                { color: active ? (dark ? palette.white : palette.ink) : palette.sandText },
                            ]}
                        >
                            {o.label}
                        </Text>
                    </TouchableOpacity>
                )
            })}
        </View>
    )
}

/** Avatar à initiales. */
/** Photo de profil si `uri` est fourni (et se charge), sinon les initiales. */
export function InitialsAvatar({ name, uri, size = 40, bg = palette.sand, fg = palette.ink, rotate = 0, radiusRatio = 0.5 }: {
    name?: string | null
    uri?: string | null
    size?: number
    bg?: string
    fg?: string
    rotate?: number
    radiusRatio?: number
}) {
    const [failed, setFailed] = useState(false)
    useEffect(() => setFailed(false), [uri])
    const showPhoto = !!uri && !failed
    return (
        <View
            style={{
                width: size,
                height: size,
                borderRadius: size * radiusRatio,
                backgroundColor: bg,
                alignItems: "center",
                justifyContent: "center",
                overflow: "hidden",
                transform: rotate ? [{ rotate: `${rotate}deg` }] : undefined,
            }}
        >
            {showPhoto ? (
                <Image
                    source={{ uri: uri! }}
                    style={{ width: size, height: size }}
                    resizeMode="cover"
                    onError={() => setFailed(true)}
                    accessibilityIgnoresInvertColors
                />
            ) : (
                <Text style={{ fontFamily: fonts.display, fontSize: size * 0.36, color: fg }}>{initials(name)}</Text>
            )}
        </View>
    )
}

export function initials(name?: string | null) {
    if (!name) return "?"
    const parts = name.trim().split(/\s+/)
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    return parts[0].slice(0, 2).toUpperCase()
}

const styles = StyleSheet.create({
    priceTag: {
        flexDirection: "row",
        alignItems: "baseline",
        gap: 4,
        alignSelf: "flex-start",
        ...Platform_shadowSticker(),
    },
    pricePrefix: {
        fontFamily: fonts.semibold,
    },
    priceValue: {
        fontFamily: fonts.display,
        letterSpacing: -0.4,
    },
    statusInline: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        flexShrink: 1,
    },
    statusPill: {
        flexDirection: "row",
        alignItems: "center",
        gap: 7,
        alignSelf: "flex-start",
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: radius.pill,
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    statusStrong: {
        fontFamily: fonts.semibold,
        flexShrink: 1,
    },
    statusDetail: {
        fontFamily: fonts.medium,
        color: palette.muted,
    },
    chip: {
        height: 36,
        paddingHorizontal: 13,
        borderRadius: radius.pill,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        borderWidth: 1,
    },
    chipIdle: {
        backgroundColor: palette.white,
        borderColor: palette.line,
    },
    chipFloating: {
        backgroundColor: palette.white,
        borderColor: palette.white,
    },
    chipActive: {
        backgroundColor: palette.ink,
        borderColor: palette.ink,
    },
    chipDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
    },
    chipText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
    },
    tag: {
        paddingHorizontal: 9,
        paddingVertical: 3,
        borderRadius: radius.pill,
        backgroundColor: palette.paper,
        alignSelf: "flex-start",
    },
    tagText: {
        fontFamily: fonts.semibold,
        fontSize: 12,
        color: palette.ink,
    },
    toggle: {
        borderRadius: radius.pill,
        padding: 3,
        flexDirection: "row",
        alignItems: "center",
    },
    soonBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        backgroundColor: palette.mustard,
        alignSelf: "flex-start",
    },
    soonBadgeText: {
        fontFamily: fonts.bold,
        fontSize: 11,
        color: palette.ink,
    },
    soonBanner: {
        flexDirection: "row",
        gap: 10,
        padding: 14,
        borderRadius: radius.lg,
        backgroundColor: palette.mustardSoft,
    },
    soonBannerText: {
        flex: 1,
        fontFamily: fonts.medium,
        fontSize: 13.5,
        lineHeight: 19,
        color: "#4A3200",
    },
    round: {
        alignItems: "center",
        justifyContent: "center",
    },
    roundBorder: {
        borderWidth: 1,
        borderColor: palette.line,
    },
    header: {
        gap: 16,
    },
    headerTop: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    groupLabelRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginHorizontal: 4,
        marginBottom: 10,
    },
    segmented: {
        flexDirection: "row",
        padding: 4,
        borderRadius: radius.md,
        backgroundColor: palette.sand,
    },
    segment: {
        flex: 1,
        height: 38,
        borderRadius: 11,
        alignItems: "center",
        justifyContent: "center",
    },
    segmentActive: {
        backgroundColor: palette.white,
        ...shadow.soft,
    },
    segmentActiveDark: {
        backgroundColor: palette.ink,
    },
    segmentText: {
        fontFamily: fonts.semibold,
        fontSize: 14,
    },
})

function Platform_shadowSticker(): ViewStyle {
    return {
        shadowColor: palette.ink,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.18,
        shadowRadius: 0,
        elevation: 2,
    }
}
