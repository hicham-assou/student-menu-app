"use client"

import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Image,
    ActivityIndicator,
} from "react-native"
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { getRestaurants } from "@/lib/api"
import { isRestaurantOwner } from "@/lib/restaurants"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { BackButton } from "@/components/ui/kit"
import { CategoryIcon, RestaurantVisual } from "@/components/ui/CategoryArt"
import { fonts, palette, radius, type } from "@/constants/theme"
import type { Restaurant, WeeklyHours } from "@/types"
import { getCategory, getTag } from "@/constants/discovery"
import { priceToNumber } from "@/lib/price"
import { useRestaurantStore } from "@/stores/restaurants"
import { HoursEditor } from "@/components/owner/HoursEditor"
import { CategoryRegimeModal } from "@/components/discovery/CategoryRegimeModal"
import * as ImagePicker from "expo-image-picker"
import { supabase } from "@/lib/supabase"
import FormData from "form-data"
import { CustomAlertManager } from "@/components/customAlert/CustomAlert"

export default function EditRestaurantScreen() {
    const { id } = useLocalSearchParams<{ id: string }>()
    const router = useRouter()
    const { user } = useAuth()
    const insets = useSafeAreaInsets()

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [isOwner, setIsOwner] = useState(false)
    const [restaurant, setRestaurant] = useState<Restaurant | null>(null)
    const [image, setImage] = useState("")
    const [studentMenus, setStudentMenus] = useState<Array<{ title: string; price: string; image_url?: string }>>([])
    const [uploading, setUploading] = useState(false)
    const [name, setName] = useState("")
    const [address, setAddress] = useState("")
    const [city, setCity] = useState("")
    const [phone, setPhone] = useState("")
    const [website, setWebsite] = useState("")
    const [description, setDescription] = useState("")
    const [isGeocodingAddress, setIsGeocodingAddress] = useState(false)
    const [studentMenuConditions, setStudentMenuConditions] = useState("")
    const [categories, setCategories] = useState<string[]>([])
    const [tags, setTags] = useState<string[]>([])
    const [hours, setHours] = useState<WeeklyHours>({})
    const [showCatModal, setShowCatModal] = useState(false)

    useEffect(() => {
        loadRestaurant()
    }, [id])

    // Pas de demande de permission galerie : launchImageLibraryAsync utilise le
    // selecteur systeme (Photo Picker Android / PHPicker iOS) qui n'en requiert pas.

    const pickImage = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [16, 9],
                quality: 0.8,
            })

            if (!result.canceled && result.assets[0]) {
                await uploadImage(result.assets[0])
            }
        } catch (error) {
            console.error("Error picking image:", error)
            CustomAlertManager.alert("Erreur", "Impossible de sélectionner l'image", "error")
        }
    }

    const uploadImage = async (asset: ImagePicker.ImagePickerAsset) => {
        setUploading(true)
        try {
            const fileName = `restaurant-${id}-${Date.now()}.jpg`
            const filePath = `restaurants/${fileName}`

            const formData = new FormData()
            formData.append("file", {
                uri: asset.uri,
                name: fileName,
                type: "image/jpeg",
            } as any)

            const { data, error } = await supabase.storage.from("restaurant-images").upload(filePath, formData, {
                contentType: "image/jpeg",
                upsert: true,
            })

            if (error) throw error

            const { data: urlData } = supabase.storage.from("restaurant-images").getPublicUrl(filePath)
            setImage(urlData.publicUrl)

            CustomAlertManager.alert("Succès", "Image uploadée avec succès", "success")
        } catch (error) {
            console.error("Error uploading image:", error)
            CustomAlertManager.alert("Erreur", "Impossible d'uploader l'image", "error")
        } finally {
            setUploading(false)
        }
    }

    const loadRestaurant = async () => {
        if (!id || !user) return

        try {
            setLoading(true)

            const ownerStatus = await isRestaurantOwner(id)
            setIsOwner(ownerStatus)

            if (!ownerStatus) {
                CustomAlertManager.alert("Accès refusé", "Tu n'es pas le propriétaire de ce restaurant", "error")
                router.back()
                return
            }

            const restaurants = await getRestaurants()
            const found = restaurants.find((r) => r.id === id)

            if (found) {
                setRestaurant(found)
                setName(found.name || "")
                setAddress(found.address || "")
                setCity(found.city || "")
                setPhone(found.phone || "")
                setWebsite(found.website || "")
                setDescription(found.description || "")
                setImage(found.image || "")
                setStudentMenus(
                    found.student_menu?.map((menu) => ({
                        title: menu.title,
                        price: priceToNumber(menu.price)?.toString() ?? "", // nombre -> texte pour l'edition
                        image_url: menu.image_url || "",
                    })) || [],
                )
                setStudentMenuConditions(found.student_menu_conditions || "")
                setCategories(found.categories || [])
                setTags(found.tags || [])
                setHours(found.hours || {})
            } else {
                CustomAlertManager.alert("Erreur", "Restaurant introuvable", "error")
                router.back()
            }
        } catch (error) {
            console.error("Error loading restaurant:", error)
            CustomAlertManager.alert("Erreur", "Impossible de charger le restaurant", "error")
            router.back()
        } finally {
            setLoading(false)
        }
    }

    const handleAddMenu = () => {
        setStudentMenus([...studentMenus, { title: "", price: "", image_url: "" }])
    }

    const handleRemoveMenu = (index: number) => {
        setStudentMenus(studentMenus.filter((_, i) => i !== index))
    }

    const handleMenuChange = (index: number, field: "title" | "price" | "image_url", value: string) => {
        const newMenus = [...studentMenus]
        newMenus[index][field] = value
        setStudentMenus(newMenus)
    }

    const pickMenuImage = async (menuIndex: number) => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: true,
                aspect: [4, 3],
                quality: 0.8,
            })

            if (!result.canceled && result.assets[0]) {
                setUploading(true)
                const imageUri = result.assets[0].uri
                const fileName = `menu-${id}-${menuIndex}-${Date.now()}.jpg`

                const formData = new FormData()
                formData.append("file", {
                    uri: imageUri,
                    name: fileName,
                    type: "image/jpeg",
                } as any)

                const { data, error } = await supabase.storage.from("restaurant-images").upload(fileName, formData)

                if (error) {
                    console.error("Upload error:", error)
                    CustomAlertManager.alert("Erreur", "Impossible d'uploader l'image", "error")
                    return
                }

                const {
                    data: { publicUrl },
                } = supabase.storage.from("restaurant-images").getPublicUrl(fileName)

                handleMenuChange(menuIndex, "image_url", publicUrl)
                CustomAlertManager.alert("Succès", "Image uploadée avec succès", "success")
            }
        } catch (error) {
            console.error("Error picking menu image:", error)
            CustomAlertManager.alert("Erreur", "Impossible de sélectionner l'image", "error")
        } finally {
            setUploading(false)
        }
    }

    const handleSave = async () => {
        if (!id || !isOwner) return

        if (!name.trim()) {
            CustomAlertManager.alert("Erreur", "Le nom du restaurant est requis", "error")
            return
        }

        if (!address.trim() || !city.trim()) {
            CustomAlertManager.alert("Erreur", "L'adresse complète est requise", "error")
            return
        }

        const validMenus = studentMenus.filter((menu) => menu.title.trim() && menu.price.trim())

        const fullAddress = `${address.trim()}, ${city.trim()}`
        const coordinates = await geocodeAddress(fullAddress)

        if (!coordinates) {
            CustomAlertManager.alert(
                "Adresse introuvable",
                "Impossible de géolocaliser l'adresse. Vérifie qu'elle est correcte.",
                "warning",
                [
                    { text: "Annuler", style: "cancel" },
                    {
                        text: "Continuer quand même",
                        onPress: async () => {
                            await saveRestaurant(validMenus, restaurant?.latitude, restaurant?.longitude)
                        },
                    },
                ],
            )
            return
        }

        await saveRestaurant(validMenus, coordinates.latitude, coordinates.longitude)
    }

    const saveRestaurant = async (
        validMenus: Array<{ title: string; price: string; image_url?: string }>,
        newLatitude?: number,
        newLongitude?: number,
    ) => {
        try {
            setSaving(true)

            const formattedMenus = validMenus.map((menu) => ({
                title: menu.title,
                price: priceToNumber(menu.price) ?? 0, // stocke un nombre
                image_url: menu.image_url || "",
            }))

            const updates = {
                name,
                address,
                city,
                phone,
                website,
                hours: Object.keys(hours).length > 0 ? hours : null,
                categories,
                tags,
                description,
                student_menu: formattedMenus,
                student_menu_conditions: studentMenuConditions,
                image: image,
                ...(newLatitude && newLongitude ? { latitude: newLatitude, longitude: newLongitude } : {}),
            }

            const { data, error } = await supabase.from("restaurants").update(updates).eq("id", id).select()

            if (error) throw error

            if (data && data.length > 0) {
                // Invalide le cache pour que les changements apparaissent partout
                useRestaurantStore.getState().fetch(true)
                CustomAlertManager.alert("Succès", "Restaurant mis à jour avec succès", "success", [
                    { text: "OK", onPress: () => router.back() },
                ])
            } else {
                CustomAlertManager.alert("Erreur", "Impossible de mettre à jour le restaurant", "error")
            }
        } catch (error) {
            console.error("Error saving restaurant:", error)
            CustomAlertManager.alert("Erreur", "Une erreur est survenue lors de la sauvegarde", "error")
        } finally {
            setSaving(false)
        }
    }

    const geocodeAddress = async (fullAddress: string) => {
        try {
            setIsGeocodingAddress(true)
            const response = await fetch(
                `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullAddress)}&limit=1`,
                {
                    headers: {
                        "User-Agent": "StudTable/1.0 (Restaurant Management App)",
                    },
                },
            )

            if (!response.ok) {
                console.error("[v0] Geocoding API error:", response.status)
                return null
            }

            const data = await response.json()

            if (data && data.length > 0) {
                return {
                    latitude: Number.parseFloat(data[0].lat),
                    longitude: Number.parseFloat(data[0].lon),
                }
            }
            return null
        } catch (error) {
            console.error("Error geocoding address:", error)
            return null
        } finally {
            setIsGeocodingAddress(false)
        }
    }

    if (loading) {
        return (
            <SafeAreaView style={[styles.container, styles.loading]}>
                <ActivityIndicator color={palette.ink} />
                <Text style={[type.meta, { marginTop: 12 }]}>Chargement…</Text>
            </SafeAreaView>
        )
    }

    if (!isOwner || !restaurant) {
        return null
    }

    const selectedLabels = [
        ...categories.map((cid) => ({ id: cid, label: getCategory(cid)?.label, cat: true })),
        ...tags.map((tid) => ({ id: tid, label: getTag(tid)?.label, cat: false })),
    ].filter((x) => x.label)

    return (
        <SafeAreaView style={styles.container} edges={["top"]}>
            {/* Barre du haut */}
            <View style={styles.topBar}>
                <BackButton />
                <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.topTitle}>Modifier la fiche</Text>
                    <Text style={type.caption} numberOfLines={1}>
                        {restaurant.name}
                    </Text>
                </View>
                <TouchableOpacity
                    style={styles.previewBtn}
                    onPress={() => router.push(`/restaurant/${id}`)}
                    accessibilityRole="button"
                >
                    <Ionicons name="eye-outline" size={16} color={palette.ink} />
                    <Text style={styles.previewText}>Aperçu</Text>
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
            >
                <ScrollView
                    style={{ flex: 1 }}
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Photo */}
                    <View style={styles.photo}>
                        {image ? (
                            <Image source={{ uri: image }} style={StyleSheet.absoluteFill} resizeMode="cover" />
                        ) : (
                            <RestaurantVisual
                                restaurant={{ image: undefined, categories }}
                                style={StyleSheet.absoluteFill}
                                iconSize={80}
                            />
                        )}
                        {uploading && (
                            <View style={styles.uploadingOverlay}>
                                <ActivityIndicator size="large" color={palette.white} />
                            </View>
                        )}
                        <TouchableOpacity
                            style={styles.photoBtn}
                            onPress={pickImage}
                            disabled={uploading}
                            activeOpacity={0.85}
                            accessibilityRole="button"
                        >
                            <Ionicons name="image-outline" size={17} color={palette.white} />
                            <Text style={styles.photoBtnText}>
                                {uploading ? "Envoi…" : image ? "Changer la photo" : "Ajouter une photo"}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Informations générales */}
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Informations générales</Text>
                        <Input
                            label="Nom du restaurant"
                            required
                            value={name}
                            onChangeText={setName}
                            placeholder="Ex : Le Bistrot Étudiant"
                        />
                        <Input
                            label="Adresse"
                            required
                            value={address}
                            onChangeText={setAddress}
                            placeholder="Ex : Chaussée d'Ixelles 120"
                            hint="L'adresse est géolocalisée pour placer le resto sur la carte."
                            right={isGeocodingAddress ? <ActivityIndicator size="small" color={palette.ink} /> : undefined}
                        />
                        <View style={styles.twoCols}>
                            <View style={{ flex: 1 }}>
                                <Input label="Ville" required value={city} onChangeText={setCity} placeholder="Ex : Ixelles" />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Input
                                    label="Téléphone"
                                    value={phone}
                                    onChangeText={setPhone}
                                    placeholder="02 …"
                                    keyboardType="phone-pad"
                                />
                            </View>
                        </View>
                        <Input
                            label="Site web"
                            value={website}
                            onChangeText={setWebsite}
                            placeholder="https://monresto.be"
                            autoCapitalize="none"
                            keyboardType="url"
                        />
                        <Input
                            label="Description"
                            value={description}
                            onChangeText={setDescription}
                            placeholder="Décris ton restaurant en quelques lignes…"
                            multiline
                        />
                    </View>

                    {/* Cuisine et régime */}
                    <View style={styles.card}>
                        <View style={styles.cardHead}>
                            <Text style={styles.cardTitle}>Cuisine et régime</Text>
                            <TouchableOpacity
                                onPress={() => setShowCatModal(true)}
                                style={styles.linkBtn}
                                accessibilityRole="button"
                            >
                                <Text style={styles.linkBtnText}>{selectedLabels.length ? "Modifier" : "Choisir"}</Text>
                            </TouchableOpacity>
                        </View>
                        {selectedLabels.length === 0 ? (
                            <Text style={type.meta}>Aucune catégorie choisie. Elles aident les étudiant·es à te trouver.</Text>
                        ) : (
                            <View style={styles.chips}>
                                {selectedLabels.map((x) => (
                                    <View
                                        key={`${x.cat ? "c" : "t"}-${x.id}`}
                                        style={x.cat ? styles.chipInk : styles.chipMustard}
                                    >
                                        {x.cat ? (
                                            <CategoryIcon category={x.id} size={14} color={palette.white} strokeWidth={2} />
                                        ) : null}
                                        <Text style={[styles.chipText, { color: x.cat ? palette.white : palette.ink }]}>
                                            {x.label}
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>

                    {/* Menus étudiants */}
                    <View style={styles.card}>
                        <View style={styles.cardHead}>
                            <Text style={styles.cardTitle}>Menus étudiants</Text>
                            <Text style={type.meta}>
                                {studentMenus.length} menu{studentMenus.length > 1 ? "s" : ""}
                            </Text>
                        </View>

                        {studentMenus.map((menu, index) => (
                            <View key={index} style={styles.menuItem}>
                                <View style={styles.menuHeader}>
                                    <Text style={type.eyebrow}>Menu {index + 1}</Text>
                                    {studentMenus.length > 1 && (
                                        <TouchableOpacity
                                            onPress={() => handleRemoveMenu(index)}
                                            style={styles.trash}
                                            accessibilityRole="button"
                                            accessibilityLabel={`Supprimer le menu ${index + 1}`}
                                        >
                                            <Ionicons name="trash-outline" size={18} color={palette.tomatoDark} />
                                        </TouchableOpacity>
                                    )}
                                </View>

                                <View style={styles.menuRow}>
                                    <View style={{ flex: 1 }}>
                                        <Input
                                            label="Nom du menu"
                                            value={menu.title}
                                            onChangeText={(value) => handleMenuChange(index, "title", value)}
                                            placeholder="Ex : Menu Midi"
                                        />
                                    </View>
                                    <View style={styles.priceCol}>
                                        <Text style={type.label}>Prix</Text>
                                        <View style={styles.priceWrap}>
                                            <TextInput
                                                value={menu.price}
                                                onChangeText={(value) => handleMenuChange(index, "price", value)}
                                                placeholder="8,50"
                                                placeholderTextColor="rgba(23,21,15,0.45)"
                                                keyboardType="decimal-pad"
                                                style={styles.priceInput}
                                                accessibilityLabel={`Prix du menu ${index + 1} en euros`}
                                            />
                                            <Text style={styles.euro}>€</Text>
                                        </View>
                                    </View>
                                </View>

                                <TouchableOpacity
                                    style={styles.menuPhoto}
                                    onPress={() => pickMenuImage(index)}
                                    disabled={uploading}
                                    accessibilityRole="button"
                                >
                                    {menu.image_url ? (
                                        <Image source={{ uri: menu.image_url }} style={styles.menuPhotoThumb} />
                                    ) : (
                                        <Ionicons name="image-outline" size={16} color={palette.ink} />
                                    )}
                                    <Text style={styles.menuPhotoText}>
                                        {menu.image_url ? "Changer la photo" : "Ajouter une photo (optionnel)"}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        ))}

                        <TouchableOpacity style={styles.addMenu} onPress={handleAddMenu} accessibilityRole="button">
                            <Ionicons name="add" size={18} color={palette.ink} />
                            <Text style={styles.addMenuText}>Ajouter un menu</Text>
                        </TouchableOpacity>

                        <Input
                            label="Conditions pour les menus étudiants"
                            value={studentMenuConditions}
                            onChangeText={setStudentMenuConditions}
                            placeholder="Ex : Sur présentation de la carte étudiante valide"
                            multiline
                        />
                    </View>

                    {/* Horaires */}
                    <View style={styles.card}>
                        <Text style={styles.cardTitle}>Horaires d'ouverture</Text>
                        <HoursEditor initial={hours} onChange={setHours} />
                    </View>
                </ScrollView>

                {/* Enregistrer */}
                <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12) + 8 }]}>
                    <Button
                        title="Enregistrer les modifications"
                        icon="checkmark"
                        onPress={handleSave}
                        loading={saving}
                        disabled={saving}
                    />
                    <Text style={styles.footerHint}>Les changements sont visibles tout de suite par les étudiant·es.</Text>
                </View>
            </KeyboardAvoidingView>

            <CategoryRegimeModal
                visible={showCatModal}
                title="Cuisine et régime"
                applyLabel="Valider"
                initialCategories={categories}
                initialTags={tags}
                onClose={() => setShowCatModal(false)}
                onApply={(c, t) => {
                    setCategories(c)
                    setTags(t)
                }}
            />
        </SafeAreaView>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: palette.paper,
    },
    loading: {
        alignItems: "center",
        justifyContent: "center",
    },
    topBar: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: palette.line,
    },
    topTitle: {
        fontFamily: fonts.display,
        fontSize: 20,
        color: palette.ink,
    },
    previewBtn: {
        height: 40,
        paddingHorizontal: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: palette.line,
        backgroundColor: palette.white,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    previewText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
        color: palette.ink,
    },
    content: {
        padding: 16,
        paddingBottom: 32,
        gap: 16,
    },
    photo: {
        height: 180,
        borderRadius: radius.card,
        overflow: "hidden",
        backgroundColor: palette.sand,
    },
    uploadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: "rgba(23,21,15,0.45)",
        alignItems: "center",
        justifyContent: "center",
    },
    photoBtn: {
        position: "absolute",
        right: 12,
        bottom: 12,
        height: 42,
        paddingHorizontal: 14,
        borderRadius: 12,
        backgroundColor: palette.ink,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    photoBtnText: {
        fontFamily: fonts.semibold,
        fontSize: 14,
        color: palette.white,
    },
    card: {
        backgroundColor: palette.white,
        borderRadius: radius.card,
        padding: 16,
        paddingTop: 18,
        gap: 14,
    },
    cardHead: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
    },
    cardTitle: {
        fontFamily: fonts.displayBold,
        fontSize: 19,
        color: palette.ink,
    },
    twoCols: {
        flexDirection: "row",
        gap: 10,
    },
    linkBtn: {
        height: 36,
        paddingHorizontal: 12,
        borderRadius: 10,
        backgroundColor: palette.paper,
        justifyContent: "center",
    },
    linkBtnText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
        color: palette.ink,
    },
    chips: {
        flexDirection: "row",
        flexWrap: "wrap",
        gap: 8,
    },
    chipInk: {
        height: 34,
        paddingHorizontal: 12,
        borderRadius: radius.pill,
        backgroundColor: palette.ink,
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
    },
    chipMustard: {
        height: 34,
        paddingHorizontal: 12,
        borderRadius: radius.pill,
        backgroundColor: palette.mustard,
        justifyContent: "center",
    },
    chipText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
    },
    menuItem: {
        padding: 14,
        borderRadius: 18,
        backgroundColor: palette.paper,
        gap: 12,
    },
    menuHeader: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        minHeight: 24,
    },
    trash: {
        width: 36,
        height: 36,
        alignItems: "center",
        justifyContent: "center",
        marginVertical: -6,
    },
    menuRow: {
        flexDirection: "row",
        gap: 10,
    },
    priceCol: {
        width: 116,
        gap: 6,
    },
    priceWrap: {
        justifyContent: "center",
    },
    priceInput: {
        height: 54,
        borderRadius: radius.md,
        backgroundColor: palette.mustard,
        paddingLeft: 14,
        paddingRight: 30,
        fontFamily: fonts.display,
        fontSize: 19,
        color: palette.ink,
    },
    euro: {
        position: "absolute",
        right: 12,
        fontFamily: fonts.bold,
        fontSize: 16,
        color: palette.ink,
    },
    menuPhoto: {
        alignSelf: "flex-start",
        minHeight: 40,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: "#B7B1A5",
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    menuPhotoThumb: {
        width: 28,
        height: 28,
        borderRadius: 6,
    },
    menuPhotoText: {
        fontFamily: fonts.semibold,
        fontSize: 13,
        color: palette.ink,
    },
    addMenu: {
        height: 52,
        borderRadius: radius.lg,
        borderWidth: 1.5,
        borderStyle: "dashed",
        borderColor: palette.ink,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
    },
    addMenuText: {
        fontFamily: fonts.semibold,
        fontSize: 15,
        color: palette.ink,
    },
    footer: {
        paddingHorizontal: 16,
        paddingTop: 12,
        backgroundColor: palette.white,
        borderTopWidth: 1,
        borderTopColor: palette.line,
        gap: 6,
    },
    footerHint: {
        textAlign: "center",
        fontFamily: fonts.medium,
        fontSize: 12,
        color: palette.muted,
    },
})
