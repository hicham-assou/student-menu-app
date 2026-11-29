import { useEffect } from "react"
import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import * as SplashScreen from "expo-splash-screen"
import { useFonts } from "expo-font"
import {
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
} from "@expo-google-fonts/bricolage-grotesque"
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from "@expo-google-fonts/inter"
import { AuthProvider } from "@/contexts/AuthContext"
import { AlertProvider } from "@/components/customAlert/AlertProvider"
import { OnboardingProvider } from "@/contexts/OnboardingContext"
import { palette } from "@/constants/theme"
// import { NotificationManager } from "@/components/NotificationManager"

SplashScreen.preventAutoHideAsync().catch(() => {})

export default function RootLayout() {
    const [fontsLoaded, fontError] = useFonts({
        BricolageGrotesque_700Bold,
        BricolageGrotesque_800ExtraBold,
        Inter_400Regular,
        Inter_500Medium,
        Inter_600SemiBold,
        Inter_700Bold,
    })

    const ready = fontsLoaded || !!fontError

    useEffect(() => {
        if (ready) SplashScreen.hideAsync().catch(() => {})
    }, [ready])

    if (!ready) return null

    return (
        <OnboardingProvider>
            <AuthProvider>
                <AlertProvider>
                    <StatusBar style="dark" />
                    {/* Les écrans dessinent leur propre en-tête (design « Étiquette ») */}
                    <Stack
                        screenOptions={{
                            headerShown: false,
                            contentStyle: { backgroundColor: palette.paper },
                        }}
                    >
                        <Stack.Screen name="(tabs)" />
                        <Stack.Screen name="auth/login" options={{ presentation: "modal" }} />
                        <Stack.Screen name="auth/signup" options={{ presentation: "modal" }} />
                        <Stack.Screen name="auth/forgot-password" options={{ presentation: "modal" }} />
                        <Stack.Screen name="restaurant/[id]" />
                        <Stack.Screen name="suggest" />
                        <Stack.Screen name="owner/restaurants" />
                        <Stack.Screen name="owner/stats/[id]" />
                        <Stack.Screen name="owner/edit/[id]" />
                        <Stack.Screen name="profile/reviews" />
                        <Stack.Screen name="profile/notifications" />
                    </Stack>
                </AlertProvider>
            </AuthProvider>
        </OnboardingProvider>
    )
}
