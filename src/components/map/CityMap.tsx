"use client";

import "leaflet/dist/leaflet.css";
import type {PathOptions} from 'leaflet';
import {GeoJSON, MapContainer, TileLayer} from "react-leaflet";
import type {Feature, FeatureCollection} from 'geojson';
import {useCallback} from "react";
import {Layer} from "leaflet";
import {CityAutoZoom} from "@/src/components/map/CityAutoZoom";
import {NamedFeatureCollection} from "@/src/services/activities";

interface CityMapProps {
    location: [number, number];
    activities?: FeatureCollection;
    city: NamedFeatureCollection;
    segments?: FeatureCollection;
}

const activityStyle = {
    color: 'orange',
    weight: 2,
    opacity: 0.7,
    dashArray: '8 6',
}

const cityStyle = {
    color: 'blue',
    weight: 1,
    opacity: 0.7,
}

export interface NamedFeature extends Feature {
    name: string;
}

function segmentsStyle(feature?: Feature): PathOptions {
    const visited = feature?.properties?.visited;
    return visited
        ? { color: 'blue', weight: 2, opacity: 1 }
        : { color: 'navy', weight: 2, opacity: 0.5, dashArray: '4, 4' };
}

export default function CityMap({location, activities, city, segments}: CityMapProps) {
    const onEachCity = useCallback((feature: NamedFeature, layer: Layer) => {
        layer.bindPopup(feature.name ?? "Unknown city!");
    }, []);

    return (
        <MapContainer
            center={location}
            zoom={13}
            zoomSnap={1}
            zoomDelta={1}
            style={{
                height: "100%",
                width: "100%",
            }}
        >
            <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            />
            {city &&
                <CityAutoZoom
                    key={city.name}
                    city={city}/>}
            {activities && <GeoJSON
                data={activities}
                style={activityStyle}/>}
            {segments && <GeoJSON
                data={segments}
                style={segmentsStyle}/>}
            {city && <GeoJSON
                data={city}
                style={cityStyle}
                onEachFeature={onEachCity}/>}
        </MapContainer>
    );
}