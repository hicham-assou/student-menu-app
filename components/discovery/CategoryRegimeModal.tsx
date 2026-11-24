import { useEffect, useState } from "react"
import { Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import { Ionicons } from "@expo/vector-icons"
import { CATEGORIES, TAGS } from "@/constants/discovery"
import { fonts, palette, radius, type } from "@/constants/theme"
import { CategoryIcon } from "@/components/ui/CategoryArt"
import { RoundButton } from "@/components/ui/kit"

interface Props {
    visible: boolean
    initialCategories: string[]
    initialTags: string[]
    onClose: () => void
    onApply: (categories: string[], tags: string[]) => void
    /** Nombre de résultats pour une sélection donnée (affiché sur le bouton) */
    countFor?: (categories: string[], tags: string[]) => number
    title?: string
    applyLabel?: string
}

export function CategoryRegimeModal({
    visible,
    initialCategories,
    initialTags,
    onClose,
    onApply,
    countFor,
    title = "Filtres",
    applyLabel,
}: Props) {
    const insets = useSafeAreaInsets()
    const [cats, setCats] = useState<string[]>(initialCategories)
    const [tags, setTags] = useState<string[]>(initialTags)

    // Re-synchronise à chaque ouverture
    useEffect(() => {
        if (visible) {
            setCats(initialCategories)
            setTags(initialTags)
        }
    }, [visible]) // eslint-disable-line react-hooks/exhaustive-deps

    const toggle = (list: string[], setList: (v: string[]) => void, id: string) => {
        setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id])
    }

    const count = countFor ? countFor(cats, tags) : null
    const buttonLabel =
        applyLabel ?? (count != null ? (count === 0 ? "Aucun resto" : `Voir ${count} resto${count > 1 ? "s" : ""}`) : "Valider")

    return (
        <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
            <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel="Fermer les filtres" />
            <View style={styles.sheet}>
                <View style={styles.handle} />
                <View style={styles.header}>
                    <Text style={styles.title}>{title}</Text>
                    <View style={styles.headerActions}>
                        <TouchableOpacity
                            onPress={() => {
                                setCats([])
                                setTags([])
                            }}
                            hitSlop={8}
                            accessibilityRole="button"
                        >
                            <Text style={styles.reset}>Tout effacer</Text>
                        </TouchableOpacity>
                        <RoundButton icon="close" label="Fermer" tone="paper" onPress={onClose} />
                    </View>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
                    <View style={styles.legendRow}>
                        <Text style={type.subTitle}>Cuisine</Text>
                        <Text style={type.meta}>
                            {cats.length > 0 ? `· ${cats.length} choisie${cats.length > 1 ? "s" : ""}` : "· plusieurs choix possibles"}
                        </Text>
                    </View>
                    <View style={styles.chipsWrap}>
                        {CATEGORIES.map((c) => {
                            const active = cats.includes(c.id)
                            return (
                                <TouchableOpacity
                                    key={c.id}
                                    onPress={() => toggle(cats, setCats, c.id)}
                                    activeOpacity={0.8}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: active }}
                                    style={[styles.chip, active && styles.chipActive]}
                                >
                                    {active ? (
                                        <Ionicons name="checkmark" size={15} color={palette.white} />
                                    ) : (
                                        <CategoryIcon category={c.id} size={16} color={palette.ink} strokeWidth={2} />
                                    )}
                                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{c.label}</Text>
                                </TouchableOpacity>
                            )
                        })}
                    </View>

                    <Text style={[type.subTitle, { marginTop: 24, marginBottom: 12 }]}>Régime</Text>
                    <View style={styles.regimeRow}>
                        {TAGS.map((t) => {
                            const active = tags.includes(t.id)
                            return (
                                <TouchableOpacity
                                    key={t.id}
                                    onPress={() => toggle(tags, setTags, t.id)}
                                    activeOpacity={0.8}
                                    accessibilityRole="button"
                                    accessibilityState={{ selected: active }}
                                    style={[styles.regime, active && styles.regimeActive]}
                                >
                                    <Text style={[styles.regimeText, active && { fontFamily: fonts.bold }]}>{t.label}</Text>
                                </TouchableOpacity>
                            )
                        })}
                    </View>
                </ScrollView>

                <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
                    <TouchableOpacity
                        style={styles.applyBtn}
                        activeOpacity={0.85}
                        accessibilityRole="button"
                        onPress={() => {
                            onApply(cats, tags)
                            onClose()
                        }}
                    >
                        <Text style={styles.applyText}>{buttonLabel}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    )
}

const styles = StyleSheet.create({
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: palette.inkOverlay,
    },
    sheet: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        maxHeight: "86%",
        backgroundColor: palette.white,
        borderTopLeftRadius: radius.sheet,
        borderTopRightRadius: radius.sheet,
        paddingTop: 10,
    },
    handle: {
        alignSelf: "center",
        width: 40,
        height: 5,
        borderRadius: 3,
        backgroundColor: palette.switchOff,
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 6,
    },
    headerActions: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    title: {
        fontFamily: fonts.display,
        fontSize: 26,
        letterSpacing: -0.6,
        color: palette.ink,
    },
    reset: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.ink,
        textDecorationLine: "underline",
    },
    body: {
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 20,
    },
    legendRow: {
        flexDirection: "row",
        alignItems: "baseline",
        gap: 6,
        marginBottom: 12,
    },
    chipsWrap: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    chip: {
        height: 40,
        flexDirection: "row",
        alignItems: "center",
        gap: 7,
        paddingHorizontal: 14,
        borderRadius: radius.pill,
        backgroundColor: palette.white,
        borderWidth: 1,
        borderColor: palette.line,
    },
    chipActive: {
        backgroundColor: palette.ink,
        borderColor: palette.ink,
    },
    chipText: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.ink,
    },
    chipTextActive: {
        color: palette.white,
    },
    regimeRow: {
        flexDirection: "row",
        gap: 8,
    },
    regime: {
        flex: 1,
        height: 48,
        borderRadius: radius.md,
        borderWidth: 1,
        borderColor: palette.line,
        backgroundColor: palette.white,
        alignItems: "center",
        justifyContent: "center",
    },
    regimeActive: {
        borderWidth: 2,
        borderColor: palette.ink,
        backgroundColor: palette.mustard,
    },
    regimeText: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.ink,
    },
    footer: {
        paddingHorizontal: 20,
        paddingTop: 16,
        borderTopWidth: 1,
        borderTopColor: palette.line,
    },
    applyBtn: {
        height: 56,
        backgroundColor: palette.ink,
        borderRadius: radius.lg,
        alignItems: "center",
        justifyContent: "center",
    },
    applyText: {
        fontFamily: fonts.semibold,
        color: palette.white,
        fontSize: 16,
    },
})
