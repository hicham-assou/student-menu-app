import type { ImagePickerAsset } from "expo-image-picker"
import { supabase } from "@/lib/supabase"

const BUCKET = "restaurant-images"

/**
 * Envoie une image choisie avec expo-image-picker dans Supabase Storage et
 * renvoie son URL publique.
 *
 * L'image doit avoir été choisie avec l'option `base64: true`. Depuis le
 * SDK 56, le `fetch` global de l'app est celui d'Expo, qui refuse les FormData
 * façon React Native ({ uri, name, type }) : on envoie donc directement les
 * octets de l'image, comme le recommande Supabase pour React Native.
 */
export async function uploadPickedImage(
    asset: ImagePickerAsset,
    path: string,
    { upsert = false }: { upsert?: boolean } = {},
): Promise<string> {
    if (!asset.base64) {
        throw new Error("Image sans données : l'option base64 du sélecteur est manquante.")
    }
    const { error } = await supabase.storage.from(BUCKET).upload(path, base64ToArrayBuffer(asset.base64), {
        contentType: imageMimeType(asset),
        upsert,
    })
    if (error) throw error
    return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

/** Type MIME de l'image (JPEG par défaut : c'est ce que renvoie le recadrage). */
export function imageMimeType(asset: ImagePickerAsset): string {
    return asset.mimeType && asset.mimeType.startsWith("image/") ? asset.mimeType : "image/jpeg"
}

/** Extension de fichier correspondant à l'image (jpg, png, webp…). */
export function imageExtension(asset: ImagePickerAsset): string {
    const sub = imageMimeType(asset).split("/")[1] ?? "jpeg"
    return sub === "jpeg" ? "jpg" : sub
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
    const binary = atob(base64)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return bytes.buffer
}
