import {useEffect} from 'react';
import {useMap} from 'react-leaflet';
import L from 'leaflet';
import type {FeatureCollection} from "geojson";

interface MapAutoZoomProps {
    activities?: FeatureCollection,
    cities?: FeatureCollection;
    parks?: FeatureCollection;
}

export function MapAutoZoom({activities, cities, parks}: MapAutoZoomProps) {
    const map = useMap();

    useEffect(() => {
            const bounds = L.latLngBounds([]);

            if (activities?.features?.length) {
                const layer = L.geoJSON(activities);
                bounds.extend(layer.getBounds());
            }
            if (cities?.features.length) {
                const layer = L.geoJSON(cities);
                bounds.extend(layer.getBounds());
            }
            if (parks?.features.length) {
                const layer = L.geoJSON(parks);
                bounds.extend(layer.getBounds());
            }
            if (bounds.isValid()) {

               if (bounds.getNorthEast().equals(bounds.getSouthWest())) {
                    map.setView(bounds.getCenter(), 16);
                } else {
                    map.fitBounds(bounds, {
                        padding: [18, 15],
                        maxZoom: 16,
                    });
                }
            }

        },
        [activities, cities, parks, map]
    )

    return null;
}