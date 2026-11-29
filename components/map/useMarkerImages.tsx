import { useCallback, useEffect, useRef, useState, type ReactElement } from "react"
import { StyleSheet, View } from "react-native"
import type Svg from "react-native-svg"
import { MarkerArt, MARKER_H, MARKER_W, type MarkerSpec } from "@/components/map/markerArt"

/*
 * Pourquoi des images ?
 *
 * Sur Android, avec la nouvelle architecture de React Native, la version de
 * react-native-maps fournie avec Expo 54 (1.20.1) ne connaît plus la taille
 * des épingles personnalisées : elle les capture toujours dans une image de
 * 100 × 100 pixels physiques. Une bulle de prix plus large est donc coupée
 * (on ne voyait que « 7, »).
 *
 * On contourne en dessinant chaque épingle hors écran avec react-native-svg,
 * en la convertissant en PNG (toDataURL), puis en la donnant à la carte via
 * la prop `image`. Une image a sa vraie taille, rien n'est coupé.
 *
 * Depuis le SDK 58 (react-native-maps 1.29), le code natif mesure à nouveau
 * la taille des vues d'épingle : ce contournement pourrait être retiré
 * après vérification sur téléphone. Il reste valable dans tous les cas.
 */

/** clé du dessin → image PNG (data URI), ou null si la conversion a échoué */
const cache = new Map<string, string | null>()

/** Délai au-delà duquel on abandonne et on affiche une épingle de secours. */
const TIMEOUT_MS = 4000

export function useMarkerImages(specs: MarkerSpec[], enabled: boolean) {
    const [, setVersion] = useState(0)
    const flushScheduled = useRef(false)

    // Une seule mise à jour par image d'écran, même si plusieurs épingles finissent ensemble
    const onDone = useCallback((key: string, uri: string | null) => {
        cache.set(key, uri)
        if (flushScheduled.current) return
        flushScheduled.current = true
        requestAnimationFrame(() => {
            flushScheduled.current = false
            setVersion((v) => v + 1)
        })
    }, [])

    const pending: MarkerSpec[] = []
    if (enabled) {
        const seen = new Set<string>()
        for (const spec of specs) {
            if (cache.has(spec.key) || seen.has(spec.key)) continue
            seen.add(spec.key)
            pending.push(spec)
        }
    }

    const factory: ReactElement | null =
        pending.length > 0 ? (
            // Dessinés sous la carte (qui les recouvre) : ils doivent être affichés
            // une fois pour que react-native-svg accepte de les convertir.
            <View pointerEvents="none" style={styles.factory} importantForAccessibility="no-hide-descendants">
                {pending.map((spec) => (
                    <FactoryItem key={spec.key} spec={spec} onDone={onDone} />
                ))}
            </View>
        ) : null

    /** undefined = en préparation, null = échec, string = image prête */
    const getImage = (key: string) => (cache.has(key) ? cache.get(key) : undefined)

    return { getImage, factory }
}

function FactoryItem({ spec, onDone }: { spec: MarkerSpec; onDone: (key: string, uri: string | null) => void }) {
    const svgRef = useRef<Svg>(null)

    useEffect(() => {
        let finished = false
        const finish = (uri: string | null) => {
            if (finished) return
            finished = true
            onDone(spec.key, uri)
        }
        const timeout = setTimeout(() => finish(null), TIMEOUT_MS)
        // On laisse passer un rendu avant de demander la conversion
        const frame = requestAnimationFrame(() => {
            try {
                if (!svgRef.current) return finish(null)
                svgRef.current.toDataURL((base64) => finish(base64 ? `data:image/png;base64,${base64}` : null))
            } catch {
                finish(null)
            }
        })
        return () => {
            finished = true
            clearTimeout(timeout)
            cancelAnimationFrame(frame)
        }
    }, [spec.key, onDone])

    return (
        <View collapsable={false} style={styles.item}>
            <MarkerArt spec={spec} svgRef={svgRef} />
        </View>
    )
}

const styles = StyleSheet.create({
    factory: {
        position: "absolute",
        top: 0,
        left: 0,
        width: MARKER_W,
        height: MARKER_H,
    },
    item: {
        position: "absolute",
        top: 0,
        left: 0,
    },
})
