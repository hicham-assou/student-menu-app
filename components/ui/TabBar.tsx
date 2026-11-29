import { StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import { useSafeAreaInsets } from "react-native-safe-area-context"
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs"
import { fonts, palette, shadow } from "@/constants/theme"

const ICONS: Record<string, { on: keyof typeof Ionicons.glyphMap; off: keyof typeof Ionicons.glyphMap }> = {
    index: { on: "home", off: "home-outline" },
    map: { on: "map", off: "map-outline" },
    favorites: { on: "heart", off: "heart-outline" },
    profile: { on: "person", off: "person-outline" },
}

/** Barre d'onglets flottante encre, onglet actif sur fond moutarde. */
export function TabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const insets = useSafeAreaInsets()
    return (
        <View pointerEvents="box-none" style={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
            <View style={[styles.bar, shadow.float]}>
                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key]
                    const label = typeof options.title === "string" ? options.title : route.name
                    const focused = state.index === index
                    const icon = ICONS[route.name] ?? { on: "ellipse", off: "ellipse-outline" }

                    const onPress = () => {
                        const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true })
                        if (!focused && !event.defaultPrevented) {
                            navigation.navigate(route.name, route.params)
                        }
                    }

                    return (
                        <TouchableOpacity
                            key={route.key}
                            onPress={onPress}
                            onLongPress={() => navigation.emit({ type: "tabLongPress", target: route.key })}
                            accessibilityRole="tab"
                            accessibilityState={{ selected: focused }}
                            accessibilityLabel={label}
                            activeOpacity={0.85}
                            style={[styles.item, focused && styles.itemActive]}
                        >
                            <Ionicons
                                name={focused ? icon.on : icon.off}
                                size={22}
                                color={focused ? palette.ink : "rgba(255,255,255,0.74)"}
                            />
                            <Text style={[styles.label, { color: focused ? palette.ink : "rgba(255,255,255,0.74)" }]}>
                                {label}
                            </Text>
                        </TouchableOpacity>
                    )
                })}
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    wrap: {
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: 16,
    },
    bar: {
        flexDirection: "row",
        height: 64,
        padding: 6,
        gap: 4,
        borderRadius: 24,
        backgroundColor: palette.ink,
    },
    item: {
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        borderRadius: 18,
    },
    itemActive: {
        backgroundColor: palette.mustard,
    },
    label: {
        fontFamily: fonts.semibold,
        fontSize: 11,
    },
})
