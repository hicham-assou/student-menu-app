import { Tabs } from "expo-router"
import { ActivityIndicator, StyleSheet, View } from "react-native"
import { useOnboarding } from "@/contexts/OnboardingContext"
import { Onboarding } from "@/components/Onboarding"
import { TabBar } from "@/components/ui/TabBar"
import { palette } from "@/constants/theme"

export default function TabLayout() {
    const { hasSeenOnboarding, completeOnboarding } = useOnboarding()

    if (hasSeenOnboarding === null) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={palette.ink} />
            </View>
        )
    }

    if (!hasSeenOnboarding) {
        return <Onboarding onComplete={completeOnboarding} />
    }

    return (
        <Tabs
            tabBar={(props) => <TabBar {...props} />}
            screenOptions={{
                headerShown: false,
                sceneStyle: { backgroundColor: palette.paper },
            }}
        >
            <Tabs.Screen name="index" options={{ title: "Accueil" }} />
            <Tabs.Screen name="map" options={{ title: "Carte" }} />
            <Tabs.Screen name="favorites" options={{ title: "Favoris" }} />
            <Tabs.Screen name="profile" options={{ title: "Profil" }} />
        </Tabs>
    )
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: palette.paper,
    },
})
