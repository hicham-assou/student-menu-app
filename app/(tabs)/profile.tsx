import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useFocusEffect, useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import * as ImagePicker from "expo-image-picker"
import { useCallback, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { supabase } from "@/lib/supabase"
import { getFavorites } from "@/lib/favorites"
import { CustomAlertManager } from "@/components/customAlert/CustomAlert"
import { Button } from "@/components/ui/Button"
import { GroupLabel, initials } from "@/components/ui/kit"
import { fonts, palette, radius, TAB_BAR_SPACE, type } from "@/constants/theme"
import { FEATURES } from "@/constants/features"

const APP_VERSION = "1.0.0"

interface MenuRowProps {
    icon: keyof typeof Ionicons.glyphMap
    iconColor?: string
    iconBg?: string
    label: string
    onPress: () => void
    isLast?: boolean
}

function MenuRow({ icon, iconColor, iconBg, label, onPress, isLast }: MenuRowProps) {
    return (
        <>
            <TouchableOpacity onPress={onPress} style={styles.menuItem} activeOpacity={0.6} accessibilityRole="button">
                {iconBg ? (
                    <View style={[styles.iconTile, { backgroundColor: iconBg }]}>
                        <Ionicons name={icon} size={18} color={iconColor ?? palette.ink} />
                    </View>
                ) : (
                    <Ionicons name={icon} size={20} color={palette.ink} />
                )}
                <Text style={[styles.menuItemText, !iconBg && { fontFamily: fonts.medium }]}>{label}</Text>
                <Ionicons name="chevron-forward" size={18} color={palette.muted} />
            </TouchableOpacity>
            {!isLast && <View style={[styles.separator, { marginLeft: iconBg ? 62 : 46 }]} />}
        </>
    )
}

export default function ProfileScreen() {
    const router = useRouter()
    const { user, profile, signOut, deleteAccount, refreshProfile } = useAuth()
    const [uploading, setUploading] = useState(false)
    const [counts, setCounts] = useState<{ favorites: number | null; reviews: number | null }>({
        favorites: null,
        reviews: null,
    })

    // Compteurs affichés dans la carte du profil
    useFocusEffect(
        useCallback(() => {
            if (!user) return
            let cancelled = false
            ;(async () => {
                try {
                    const [favs, reviewsRes] = await Promise.all([
                        getFavorites(),
                        supabase.from("reviews").select("id", { count: "exact", head: true }).eq("user_id", user.id),
                    ])
                    if (!cancelled) setCounts({ favorites: favs.length, reviews: reviewsRes.count ?? 0 })
                } catch {
                    // Compteurs facultatifs : on garde l'affichage précédent
                }
            })()
            return () => {
                cancelled = true
            }
        }, [user]),
    )

    const pickAndUploadAvatar = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            })

            if (!result.canceled && result.assets[0]) {
                setUploading(true)
                const imageUri = result.assets[0].uri

                const fileExt = imageUri.split(".").pop()
                const fileName = `${user?.id}-${Date.now()}.${fileExt}`
                const filePath = `${fileName}`

                const formData = new FormData()
                formData.append("file", {
                    uri: imageUri,
                    name: fileName,
                    type: `image/${fileExt}`,
                } as any)

                const { error: uploadError } = await supabase.storage.from("restaurant-images").upload(filePath, formData)

                if (uploadError) throw uploadError

                const {
                    data: { publicUrl },
                } = supabase.storage.from("restaurant-images").getPublicUrl(filePath)

                const { error: updateError } = await supabase
                    .from("profiles")
                    .update({ avatar_url: publicUrl })
                    .eq("id", user?.id)

                if (updateError) throw updateError

                CustomAlertManager.alert("C'est fait", "Ta photo de profil a été mise à jour.", "success")
                await refreshProfile()
            }
        } catch (error) {
            console.error("Error uploading avatar:", error)
            CustomAlertManager.alert("Erreur", "Impossible d'envoyer la photo", "error")
        } finally {
            setUploading(false)
        }
    }

    const handleSignOut = () => {
        CustomAlertManager.alert("Déconnexion", "Es-tu sûr de vouloir te déconnecter ?", "confirm", [
            { text: "Annuler", style: "cancel" },
            { text: "Me déconnecter", onPress: signOut, style: "destructive" },
        ])
    }

    const handleDeleteAccount = () => {
        CustomAlertManager.alert(
            "Supprimer mon compte",
            "Cette action est définitive. Ton compte, tes favoris et tes avis seront supprimés et ne pourront pas être récupérés.",
            "confirm",
            [
                { text: "Annuler", style: "cancel" },
                {
                    text: "Supprimer",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await deleteAccount()
                            CustomAlertManager.alert("Compte supprimé", "Ton compte a bien été supprimé.", "success")
                        } catch (error) {
                            console.error("Error deleting account:", error)
                            CustomAlertManager.alert(
                                "Erreur",
                                "Impossible de supprimer le compte pour le moment. Réessaie ou écris-nous à StudTable@outlook.com.",
                                "error",
                            )
                        }
                    },
                },
            ],
        )
    }

    const renderAbout = () => (
        <View>
            <GroupLabel>À propos</GroupLabel>
            <View style={styles.group}>
                <MenuRow icon="help-circle-outline" label="Aide & support" onPress={() => router.push("/legal/help")} />
                <MenuRow icon="document-text-outline" label="Conditions d'utilisation" onPress={() => router.push("/legal/terms")} />
                <MenuRow icon="shield-checkmark-outline" label="Politique de confidentialité" onPress={() => router.push("/legal/privacy")} />
                <MenuRow
                    icon="information-circle-outline"
                    label="Mentions légales"
                    onPress={() => router.push("/legal/mentions")}
                    isLast
                />
            </View>
        </View>
    )

    if (!user) {
        return (
            <SafeAreaView style={styles.container} edges={["top"]}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                    <View style={styles.hero}>
                        <View style={styles.heroRing} />
                        <View style={styles.guestAvatar}>
                            <Ionicons name="person-outline" size={30} color={palette.ink} />
                        </View>
                        <View style={{ gap: 4 }}>
                            <Text style={styles.heroName}>Pas encore connecté·e</Text>
                            <Text style={styles.heroSub}>Garde tes favoris et laisse des avis en créant ton compte.</Text>
                        </View>
                        <View style={{ gap: 10 }}>
                            <Button title="Se connecter" variant="mustard" onPress={() => router.push("/auth/login")} />
                            <TouchableOpacity onPress={() => router.push("/auth/signup")} style={styles.heroLink}>
                                <Text style={styles.heroLinkText}>Créer un compte</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                    <View>
                        <GroupLabel>Découvrir</GroupLabel>
                        <View style={styles.group}>
                            <MenuRow
                                icon="add"
                                iconBg="#D5E3CF"
                                iconColor="#2F5A2A"
                                label="Suggérer un resto"
                                onPress={() => router.push("/suggest")}
                                isLast
                            />
                        </View>
                    </View>

                    {renderAbout()}

                    <Text style={styles.version}>Stud'Table · version {APP_VERSION}</Text>
                </ScrollView>
            </SafeAreaView>
        )
    }

    const displayName = profile?.full_name || user.email?.split("@")[0] || "Utilisateur"
    const isOwner = profile?.role === "restaurant_owner"

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
                {/* Carte profil */}
                <View style={styles.hero}>
                    <View style={styles.heroRing} />
                    <View style={styles.heroTop}>
                        <TouchableOpacity
                            onPress={pickAndUploadAvatar}
                            disabled={uploading}
                            activeOpacity={0.85}
                            accessibilityRole="button"
                            accessibilityLabel="Changer ma photo de profil"
                        >
                            {profile?.avatar_url ? (
                                <Image source={{ uri: profile.avatar_url }} style={styles.avatarImage} />
                            ) : (
                                <View style={styles.avatar}>
                                    <Text style={styles.avatarText}>{initials(displayName)}</Text>
                                </View>
                            )}
                            <View style={styles.cameraBadge}>
                                {uploading ? (
                                    <ActivityIndicator size="small" color={palette.ink} />
                                ) : (
                                    <Ionicons name="camera" size={13} color={palette.ink} />
                                )}
                            </View>
                        </TouchableOpacity>
                        <View style={{ flex: 1, minWidth: 0 }}>
                            <Text style={styles.heroName} numberOfLines={1}>
                                {displayName}
                            </Text>
                            <Text style={styles.heroSub} numberOfLines={1}>
                                {user.email}
                            </Text>
                        </View>
                    </View>

                    <View style={styles.statsRow}>
                        <TouchableOpacity style={styles.statBox} onPress={() => router.push("/(tabs)/favorites")}>
                            <Text style={styles.statValue}>{counts.favorites ?? "–"}</Text>
                            <Text style={styles.statLabel}>favori{(counts.favorites ?? 0) > 1 ? "s" : ""}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.statBox} onPress={() => router.push("/profile/reviews")}>
                            <Text style={styles.statValue}>{counts.reviews ?? "–"}</Text>
                            <Text style={styles.statLabel}>avis</Text>
                        </TouchableOpacity>
                        <View style={[styles.statBox, styles.statBoxAccent]}>
                            <Text style={styles.statEyebrow}>Statut</Text>
                            <Text style={styles.statRole}>{isOwner ? "Gérant·e" : "Étudiant·e"}</Text>
                        </View>
                    </View>
                </View>

                {/* Gestion (gérants) */}
                {isOwner && (
                    <View>
                        <GroupLabel>Gestion</GroupLabel>
                        <View style={styles.group}>
                            <MenuRow
                                icon="storefront-outline"
                                iconBg={palette.mustard}
                                label="Mes restaurants"
                                onPress={() => router.push("/owner/restaurants")}
                                isLast
                            />
                        </View>
                    </View>
                )}

                {/* Activité */}
                <View>
                    <GroupLabel>Mon activité</GroupLabel>
                    <View style={styles.group}>
                        <MenuRow
                            icon="heart-outline"
                            iconBg={palette.tomatoSoft}
                            iconColor={palette.tomatoDark}
                            label="Mes favoris"
                            onPress={() => router.push("/(tabs)/favorites")}
                        />
                        <MenuRow
                            icon="star-outline"
                            iconBg={palette.mustardSoft}
                            iconColor={palette.mustardDark}
                            label="Mes avis"
                            onPress={() => router.push("/profile/reviews")}
                        />
                        {FEATURES.notifications && (
                            <MenuRow
                                icon="notifications-outline"
                                iconBg="#CFE3EE"
                                iconColor="#24597A"
                                label="Notifications"
                                onPress={() => router.push("/profile/notifications")}
                            />
                        )}
                        <MenuRow
                            icon="add"
                            iconBg="#D5E3CF"
                            iconColor="#2F5A2A"
                            label="Suggérer un resto"
                            onPress={() => router.push("/suggest")}
                            isLast
                        />
                    </View>
                </View>

                {renderAbout()}

                <View style={{ gap: 4 }}>
                    <Button title="Se déconnecter" icon="log-out-outline" variant="outline" onPress={handleSignOut} />
                    <Button title="Supprimer mon compte" variant="danger" size="sm" onPress={handleDeleteAccount} />
                    <Text style={styles.version}>Stud'Table · version {APP_VERSION}</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.paper,
    },
    content: {
        paddingHorizontal: 16,
        paddingTop: 16,
        paddingBottom: TAB_BAR_SPACE,
        gap: 24,
    },
    hero: {
        backgroundColor: palette.ink,
        borderRadius: radius.sheet,
        padding: 20,
        gap: 18,
        overflow: "hidden",
    },
    heroRing: {
        position: "absolute",
        right: -30,
        bottom: -40,
        width: 150,
        height: 150,
        borderRadius: 75,
        borderWidth: 24,
        borderColor: "rgba(255,201,60,0.12)",
    },
    heroTop: {
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
    },
    avatar: {
        width: 64,
        height: 64,
        borderRadius: 22,
        backgroundColor: palette.mustard,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ rotate: "-4deg" }],
    },
    avatarImage: {
        width: 64,
        height: 64,
        borderRadius: 22,
    },
    avatarText: {
        fontFamily: fonts.display,
        fontSize: 24,
        color: palette.ink,
    },
    cameraBadge: {
        position: "absolute",
        right: -4,
        bottom: -4,
        width: 26,
        height: 26,
        borderRadius: 13,
        backgroundColor: palette.white,
        borderWidth: 2,
        borderColor: palette.ink,
        alignItems: "center",
        justifyContent: "center",
    },
    guestAvatar: {
        width: 64,
        height: 64,
        borderRadius: 22,
        backgroundColor: palette.mustard,
        alignItems: "center",
        justifyContent: "center",
        transform: [{ rotate: "-4deg" }],
    },
    heroName: {
        fontFamily: fonts.display,
        fontSize: 24,
        letterSpacing: -0.5,
        color: palette.white,
    },
    heroSub: {
        fontFamily: fonts.medium,
        fontSize: 14,
        lineHeight: 20,
        color: "rgba(255,255,255,0.72)",
    },
    heroLink: {
        alignSelf: "center",
        paddingVertical: 6,
    },
    heroLinkText: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.white,
        textDecorationLine: "underline",
    },
    statsRow: {
        flexDirection: "row",
        gap: 8,
    },
    statBox: {
        flex: 1,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderRadius: radius.lg,
        backgroundColor: "rgba(255,255,255,0.08)",
    },
    statBoxAccent: {
        backgroundColor: palette.mustard,
    },
    statValue: {
        fontFamily: fonts.display,
        fontSize: 24,
        color: palette.white,
    },
    statLabel: {
        fontFamily: fonts.medium,
        fontSize: 12,
        color: "rgba(255,255,255,0.72)",
    },
    statEyebrow: {
        fontFamily: fonts.bold,
        fontSize: 11,
        letterSpacing: 0.6,
        textTransform: "uppercase",
        color: palette.ink,
    },
    statRole: {
        fontFamily: fonts.display,
        fontSize: 16,
        lineHeight: 22,
        color: palette.ink,
    },
    group: {
        backgroundColor: palette.white,
        borderRadius: radius.xl,
        paddingVertical: 4,
    },
    menuItem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        minHeight: 56,
        paddingHorizontal: 14,
    },
    iconTile: {
        width: 36,
        height: 36,
        borderRadius: 11,
        alignItems: "center",
        justifyContent: "center",
    },
    menuItemText: {
        flex: 1,
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.ink,
    },
    separator: {
        height: 1,
        backgroundColor: palette.lineSoft,
    },
    version: {
        ...type.caption,
        textAlign: "center",
        marginTop: 4,
    },
})
