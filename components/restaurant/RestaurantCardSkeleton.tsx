import { StyleSheet, View } from "react-native"
import { Skeleton } from "@/components/ui/Skeleton"
import { palette, radius } from "@/constants/theme"

/** Placeholder animé reprenant la forme d'une RestaurantCard. */
export function RestaurantCardSkeleton() {
    return (
        <View style={styles.card}>
            <Skeleton style={styles.visual} />
            <View style={styles.body}>
                <Skeleton style={styles.lineName} />
                <Skeleton style={styles.lineMeta} />
                <Skeleton style={styles.lineStatus} />
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    card: {
        borderRadius: radius.card,
        overflow: "hidden",
        backgroundColor: palette.white,
    },
    visual: {
        height: 156,
        borderRadius: 0,
    },
    body: {
        padding: 16,
        gap: 10,
    },
    lineName: {
        width: "60%",
        height: 18,
        borderRadius: 6,
    },
    lineMeta: {
        width: "45%",
        height: 12,
        borderRadius: 6,
    },
    lineStatus: {
        width: "35%",
        height: 12,
        borderRadius: 6,
    },
})
