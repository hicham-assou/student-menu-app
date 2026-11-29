import { useState } from "react"
import { Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { fonts, palette, radius, shadow } from "@/constants/theme"
import { Chip } from "@/components/ui/kit"

export type PriceFilter = "all" | "low" | "mid" | "high"

export interface MapFilterState {
    search: string
    radiusEnabled: boolean
    radiusKm: number
    price: PriceFilter
}

interface MapFiltersProps {
    state: MapFilterState
    onChange: (next: MapFilterState) => void
    onToggleRadius: () => void
    resultCount: number
    canFilterByRadius: boolean
}

const PRICE_OPTIONS: { value: PriceFilter; label: string }[] = [
    { value: "low", label: "Moins de 7 €" },
    { value: "mid", label: "7 à 10 €" },
    { value: "high", label: "10 € +" },
]

export function MapFilters({ state, onChange, onToggleRadius, resultCount, canFilterByRadius }: MapFiltersProps) {
    const [searchFocused, setSearchFocused] = useState(false)

    const setPrice = (price: PriceFilter) => {
        onChange({ ...state, price: state.price === price ? "all" : price })
    }

    const setRadius = (delta: number) => {
        const next = Math.max(1, Math.min(50, state.radiusKm + delta))
        onChange({ ...state, radiusKm: next })
    }

    const hasActiveFilters = state.search.length > 0 || state.radiusEnabled || state.price !== "all"

    const reset = () => {
        onChange({ search: "", radiusEnabled: false, radiusKm: state.radiusKm, price: "all" })
    }

    return (
        <View style={styles.container} pointerEvents="box-none">
            {/* Recherche */}
            <View style={[styles.searchBar, shadow.card, searchFocused && styles.searchBarFocused]}>
                <Ionicons name="search" size={20} color={palette.muted} />
                <TextInput
                    placeholder="Chercher un resto, une ville…"
                    placeholderTextColor={palette.muted}
                    value={state.search}
                    onChangeText={(t) => onChange({ ...state, search: t })}
                    onFocus={() => setSearchFocused(true)}
                    onBlur={() => setSearchFocused(false)}
                    style={styles.searchInput}
                    returnKeyType="search"
                    accessibilityLabel="Rechercher sur la carte"
                />
                {state.search.length > 0 && (
                    <Pressable onPress={() => onChange({ ...state, search: "" })} hitSlop={10} accessibilityLabel="Effacer">
                        <Ionicons name="close-circle" size={18} color={palette.closedDot} />
                    </Pressable>
                )}
                <View style={styles.countPill}>
                    <Text style={styles.countText}>{resultCount}</Text>
                </View>
            </View>

            {/* Filtres */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
                <Chip
                    floating
                    icon="locate"
                    label={state.radiusEnabled ? `${state.radiusKm} km` : "Rayon"}
                    active={state.radiusEnabled}
                    disabled={!canFilterByRadius}
                    onPress={onToggleRadius}
                />

                {state.radiusEnabled && (
                    <View style={styles.radiusGroup}>
                        <Pressable onPress={() => setRadius(-1)} style={[styles.radiusBtn, shadow.soft]} hitSlop={5} accessibilityLabel="Réduire le rayon">
                            <Ionicons name="remove" size={16} color={palette.ink} />
                        </Pressable>
                        <Pressable onPress={() => setRadius(1)} style={[styles.radiusBtn, shadow.soft]} hitSlop={5} accessibilityLabel="Agrandir le rayon">
                            <Ionicons name="add" size={16} color={palette.ink} />
                        </Pressable>
                    </View>
                )}

                {PRICE_OPTIONS.map((opt) => (
                    <Chip
                        key={opt.value}
                        floating
                        label={opt.label}
                        active={state.price === opt.value}
                        onPress={() => setPrice(opt.value)}
                    />
                ))}

                {hasActiveFilters && (
                    <TouchableOpacity onPress={reset} activeOpacity={0.85} style={[styles.reset, shadow.soft]} accessibilityRole="button">
                        <Ionicons name="refresh" size={14} color={palette.ink} />
                        <Text style={styles.resetText}>Effacer</Text>
                    </TouchableOpacity>
                )}
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        gap: 10,
        paddingTop: 8,
    },
    searchBar: {
        marginHorizontal: 16,
        height: 52,
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: palette.white,
        paddingLeft: 14,
        paddingRight: 8,
        borderRadius: radius.lg,
        borderWidth: 2,
        borderColor: palette.white,
    },
    searchBarFocused: {
        borderColor: palette.ink,
    },
    searchInput: {
        flex: 1,
        fontFamily: fonts.medium,
        fontSize: 15,
        color: palette.ink,
        padding: 0,
    },
    countPill: {
        minWidth: 34,
        height: 34,
        paddingHorizontal: 8,
        borderRadius: 11,
        backgroundColor: palette.ink,
        alignItems: "center",
        justifyContent: "center",
    },
    countText: {
        fontFamily: fonts.bold,
        fontSize: 13,
        color: palette.mustard,
    },
    chipsRow: {
        gap: 8,
        paddingHorizontal: 16,
        paddingBottom: 6,
    },
    radiusGroup: {
        flexDirection: "row",
        gap: 6,
    },
    radiusBtn: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: palette.white,
        justifyContent: "center",
        alignItems: "center",
    },
    reset: {
        height: 36,
        paddingHorizontal: 12,
        borderRadius: radius.pill,
        backgroundColor: palette.sand,
        flexDirection: "row",
        alignItems: "center",
        gap: 5,
    },
    resetText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
        color: palette.ink,
    },
})
