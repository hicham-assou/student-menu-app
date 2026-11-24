import type { MapStyleElement } from "react-native-maps"

/**
 * Style « Étiquette » pour Google Maps : reprend les couleurs de la maquette
 * (fond papier, rues blanches, parcs vert doux, eau bleu pâle, libellés gris
 * chaud) et cache tout ce qui distrait de nos épingles de prix : commerces et
 * restos concurrents, pictos de transport, cartouches d'autoroute.
 *
 * `showsPointsOfInterest={false}` ne fonctionne pas de manière fiable sur
 * Android, d'où ce style.
 *
 * Ne s'applique qu'avec Google Maps (Android, ou iOS si on passe un jour
 * `provider={PROVIDER_GOOGLE}`). Sur iOS, Apple Plans l'ignore.
 */
export const etiquetteMapStyle: MapStyleElement[] = [
    // Base
    { elementType: "geometry", stylers: [{ color: "#ECE8DF" }] },
    { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#8F8A7E" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#F5F3EE" }, { weight: 3 }] },

    // Limites et noms de lieux
    { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#CFC9BC" }] },
    { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#A8A295" }, { weight: 1.2 }] },
    { featureType: "administrative.country", elementType: "labels.text.fill", stylers: [{ color: "#4A463F" }] },
    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#5E5A51" }] },
    { featureType: "administrative.neighborhood", elementType: "labels.text.fill", stylers: [{ color: "#9A958A" }] },
    { featureType: "administrative.land_parcel", stylers: [{ visibility: "off" }] },

    // Sol
    { featureType: "landscape.man_made", elementType: "geometry", stylers: [{ color: "#E7E2D7" }] },
    { featureType: "landscape.natural", elementType: "geometry", stylers: [{ color: "#ECE8DF" }] },

    // Points d'intérêt : tout caché sauf la forme des parcs
    { featureType: "poi", stylers: [{ visibility: "off" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ visibility: "on" }, { color: "#D3E2C8" }] },

    // Routes : blanches, bord à peine marqué
    { featureType: "road", elementType: "geometry.fill", stylers: [{ color: "#FFFFFF" }] },
    { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#E2DDD2" }] },
    { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#D6D0C3" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#8F8A7E" }] },

    // Transports : lignes discrètes, noms de stations gardés
    { featureType: "transit", elementType: "geometry", stylers: [{ color: "#DCD6CA" }] },
    { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#8F8A7E" }] },

    // Eau
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#C6DCE8" }] },
    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#7C98A8" }] },
]
