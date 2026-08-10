import {useEffect} from 'react';
import {useMap} from 'react-leaflet';
import L from 'leaflet';
import type {FeatureCollection} from "geojson";

interface ParkAutoZoomProps {
    parks: FeatureCollection;
}

export function ParkAutoZoom({parks}: ParkAutoZoomProps) {
    const map = useMap();

    console.log('ParkAutoZoom', parks)

    useEffect(() => {
            const bounds = L.latLngBounds([]);

            if (parks) {
                const layer = L.geoJSON(parks);
                bounds.extend(layer.getBounds());
            }

            if (bounds.isValid()) {
                map.fitBounds(bounds, {
                    padding: [24, 25],
                    maxZoom: 17
                });
            }

        },
        [parks, map]
    )

    return null;
}