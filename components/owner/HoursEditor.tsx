import { useState } from "react"
import { FlatList, Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { fonts, palette, radius } from "@/constants/theme"
import { DAY_ORDER, DAY_SHORT } from "@/constants/discovery"
import type { WeeklyHours } from "@/types"

const ITEM_H = 48

// Toutes les heures par tranche de 15 min ("00:00" → "23:45")
const TIMES: string[] = (() => {
    const arr: string[] = []
    for (let h = 0; h < 24; h++) {
        for (const m of [0, 15, 30, 45]) {
            arr.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`)
        }
    }
    return arr
})()

interface Props {
    initial?: WeeklyHours | null
    onChange: (hours: WeeklyHours) => void
}

interface PickerTarget {
    day: number
    index: number
    field: "open" | "close"
}

/**
 * Éditeur d'horaires : on choisit les heures dans une liste (pas de saisie
 * texte), donc aucune erreur de format possible. Plusieurs créneaux par jour.
 */
export function HoursEditor({ initial, onChange }: Props) {
    const [hours, setHours] = useState<WeeklyHours>(() => {
        const h: WeeklyHours = {}
        for (const d of DAY_ORDER) {
            if (initial?.[d]?.length) h[d] = initial[d].map((p) => ({ ...p }))
        }
        return h
    })
    const [picker, setPicker] = useState<PickerTarget | null>(null)

    const commit = (next: WeeklyHours) => {
        setHours(next)
        onChange(next)
    }

    const addPeriod = (day: number) => {
        commit({ ...hours, [day]: [...(hours[day] || []), { open: "12:00", close: "14:00" }] })
    }

    const removePeriod = (day: number, index: number) => {
        const periods = (hours[day] || []).filter((_, i) => i !== index)
        const next = { ...hours }
        if (periods.length) next[day] = periods
        else delete next[day]
        commit(next)
    }

    const setTime = (day: number, index: number, field: "open" | "close", value: string) => {
        const periods = (hours[day] || []).map((p, i) => (i === index ? { ...p, [field]: value } : p))
        commit({ ...hours, [day]: periods })
    }

    const currentValue =
        picker != null ? hours[picker.day]?.[picker.index]?.[picker.field] ?? "12:00" : "12:00"
    const currentIndex = Math.max(0, TIMES.indexOf(currentValue))

    return (
        <View>
            {DAY_ORDER.map((day) => {
                const periods = hours[day] || []
                return (
                    <View key={day} style={styles.dayBlock}>
                        <View style={styles.dayHeader}>
                            <Text style={styles.dayLabel}>{DAY_SHORT[day]}</Text>
                            {periods.length === 0 && <Text style={styles.closed}>Fermé</Text>}
                        </View>

                        {periods.map((p, i) => (
                            <View key={i} style={styles.periodRow}>
                                <TouchableOpacity
                                    style={styles.timeBtn}
                                    onPress={() => setPicker({ day, index: i, field: "open" })}
                                >
                                    <Ionicons name="time-outline" size={14} color={palette.muted} />
                                    <Text style={styles.timeText}>{p.open}</Text>
                                </TouchableOpacity>
                                <Text style={styles.dash}>–</Text>
                                <TouchableOpacity
                                    style={styles.timeBtn}
                                    onPress={() => setPicker({ day, index: i, field: "close" })}
                                >
                                    <Ionicons name="time-outline" size={14} color={palette.muted} />
                                    <Text style={styles.timeText}>{p.close}</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => removePeriod(day, i)}
                                    style={styles.removeBtn}
                                    hitSlop={8}
                                >
                                    <Ionicons name="close" size={18} color={palette.tomatoDark} />
                                </TouchableOpacity>
                            </View>
                        ))}

                        <TouchableOpacity style={styles.addBtn} onPress={() => addPeriod(day)} activeOpacity={0.7}>
                            <Ionicons name="add" size={16} color={palette.ink} />
                            <Text style={styles.addText}>
                                {periods.length ? "Ajouter un créneau" : "Ajouter des horaires"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                )
            })}

            {/* Sélecteur d'heure */}
            <Modal visible={picker != null} transparent animationType="fade" onRequestClose={() => setPicker(null)}>
                <Pressable style={styles.backdrop} onPress={() => setPicker(null)} />
                <View style={styles.pickerSheet}>
                    <Text style={styles.pickerTitle}>
                        {picker?.field === "open" ? "Heure d'ouverture" : "Heure de fermeture"}
                    </Text>
                    <FlatList
                        data={TIMES}
                        keyExtractor={(t) => t}
                        getItemLayout={(_, i) => ({ length: ITEM_H, offset: ITEM_H * i, index: i })}
                        initialScrollIndex={currentIndex}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => {
                            const selected = item === currentValue
                            return (
                                <TouchableOpacity
                                    style={[styles.timeOption, selected && styles.timeOptionActive]}
                                    onPress={() => {
                                        if (picker) setTime(picker.day, picker.index, picker.field, item)
                                        setPicker(null)
                                    }}
                                >
                                    <Text style={[styles.timeOptionText, selected && styles.timeOptionTextActive]}>
                                        {item}
                                    </Text>
                                    {selected && <Ionicons name="checkmark" size={18} color={palette.ink} />}
                                </TouchableOpacity>
                            )
                        }}
                    />
                </View>
            </Modal>
        </View>
    )
}

const styles = StyleSheet.create({
    dayBlock: {
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: palette.lineSoft,
        gap: 8,
    },
    dayHeader: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    dayLabel: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.ink,
        minWidth: 44,
    },
    closed: {
        fontFamily: fonts.medium,
        fontSize: 14,
        color: palette.muted,
    },
    periodRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    timeBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        backgroundColor: palette.paper,
        borderWidth: 1,
        borderColor: palette.line,
        paddingHorizontal: 12,
        height: 40,
        borderRadius: 10,
    },
    timeText: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.ink,
        fontVariant: ["tabular-nums"],
    },
    dash: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.muted,
    },
    removeBtn: {
        marginLeft: "auto",
        width: 36,
        height: 36,
        alignItems: "center",
        justifyContent: "center",
    },
    addBtn: {
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
        alignSelf: "flex-start",
        height: 36,
        paddingHorizontal: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: "#B7B1A5",
    },
    addText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
        color: palette.ink,
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: palette.inkOverlay,
    },
    pickerSheet: {
        position: "absolute",
        bottom: 0,
        left: 0,
        right: 0,
        height: "55%",
        backgroundColor: palette.white,
        borderTopLeftRadius: radius.sheet,
        borderTopRightRadius: radius.sheet,
        paddingTop: 18,
    },
    pickerTitle: {
        fontFamily: fonts.display,
        fontSize: 20,
        color: palette.ink,
        textAlign: "center",
        marginBottom: 8,
    },
    timeOption: {
        height: ITEM_H,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    timeOptionActive: {
        backgroundColor: palette.mustard,
    },
    timeOptionText: {
        fontFamily: fonts.medium,
        fontSize: 16,
        color: palette.ink,
    },
    timeOptionTextActive: {
        fontFamily: fonts.bold,
    },
})
