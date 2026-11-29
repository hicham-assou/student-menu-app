import type { MapStyleElement } from "react-native-maps"

/**
 * Style « Étiquette » pour Google Maps, proche de la maquette : fond clair et
 * uni couleur papier, rues blanches, parcs vert tendre, eau bleu pâle. Tout ce
 * qui distrait de nos épingles est caché : commerces et restos concurrents,
 * pictos de transport, cartouches d'autoroute (E19, A2…).
 *
 * `showsPointsOfInterest={false}` ne fonctionne pas de manière fiable sur
 * Android, d'où ce style.
 *
 * Ne s'applique qu'avec Google Maps (Android, ou iOS si on passe un jour
 * `provider={PROVIDER_GOOGLE}`). Sur iOS, Apple Plans l'ignore.
 */
export const etiquetteMapStyle: MapStyleElement[] = [
    // Base : un seul fond clair, sans taches pour les zones urbaines ou le relief
    { elementType: "geometry", stylers: [{ color: "#F4F1EA" }] },
    { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#8F8A7E" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#FAF8F4" }, { weight: 3 }] },
    { featureType: "landscape", elementType: "geometry", stylers: [{ color: "#F4F1EA" }] },
    { featureType: "landscape.man_made", elementType: "geometry", stylers: [{ color: "#F0ECE4" }] },

    // Limites et noms de lieux
    { featureType: "administrative", elementType: "geometry.stroke", stylers: [{ color: "#DDD8CD" }] },
    { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#B9B3A6" }, { weight: 1.2 }] },
    { featureType: "administrative.country", elementType: "labels.text.fill", stylers: [{ color: "#4A463F" }] },
    { featureType: "administrative.locality", elementType: "labels.text.fill", stylers: [{ color: "#4A463F" }] },
    { featureType: "administrative.neighborhood", elementType: "labels.text.fill", stylers: [{ color: "#9A958A" }] },
    { featureType: "administrative.land_parcel", stylers: [{ visibility: "off" }] },

    // Points d'intérêt : tout caché sauf la forme des parcs
    { featureType: "poi", stylers: [{ visibility: "off" }] },
    { featureType: "poi.park", elementType: "geometry", stylers: [{ visibility: "on" }, { color: "#DCEAD2" }] },

    // Routes : blanches, avec un bord très léger pour se détacher du fond
    { featureType: "road", elementType: "geometry.fill", stylers: [{ color: "#FFFFFF" }] },
    { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#E8E3D9" }] },
    { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#DFD9CC" }] },
    { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#9A958A" }] },

    // Transports : lignes discrètes, noms de stations gardés
    { featureType: "transit", elementType: "geometry", stylers: [{ color: "#E6E1D6" }] },
    { featureType: "transit.station", elementType: "labels.text.fill", stylers: [{ color: "#9A958A" }] },

    // Eau
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#CDE2EE" }] },
    { featureType: "water", elementType: "labels.text.fill", stylers: [{ color: "#7C98A8" }] },
]
