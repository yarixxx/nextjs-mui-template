import {useEffect} from 'react';
import {useMap} from 'react-leaflet';
import L from 'leaflet';
import type {FeatureCollection} from "geojson";

interface CityAutoZoomProps {
    city: FeatureCollection;
}

export function CityAutoZoom({city}: CityAutoZoomProps) {
    const map = useMap();

    useEffect(() => {
            const bounds = L.latLngBounds([]);

            if (city) {
                const layer = L.geoJSON(city);
                bounds.extend(layer.getBounds());
            }

            if (bounds.isValid()) {
                map.fitBounds(bounds, {
                    padding: [24, 25],
                    maxZoom: 17
                });
            }

        },
        [city, map]
    )

    return null;
}