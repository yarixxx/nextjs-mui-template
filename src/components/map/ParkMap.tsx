"use client";

import "leaflet/dist/leaflet.css";
import type {PathOptions} from 'leaflet';
import {GeoJSON, MapContainer, TileLayer} from "react-leaflet";
import type {Feature, FeatureCollection} from 'geojson';
import {useCallback} from "react";
import {Layer} from "leaflet";
import {ParkAutoZoom} from "@/src/components/map/ParkAutoZoom";
import {NamedFeatureCollection} from "@/src/services/activities";

interface ParkMapProps {
    location: [number, number];
    activities?: FeatureCollection;
    park: NamedFeatureCollection;
    segments?: FeatureCollection;
}

const activityStyle = {
    color: 'orange',
    weight: 2,
    opacity: 0.7,
    dashArray: '8 6',
}

const parkStyle = {
    color: 'green',
    weight: 1,
    opacity: 0.7,
}

export interface NamedFeature extends Feature {
    name: string;
}


function segmentsStyle(feature?: Feature): PathOptions {
    const visited = feature?.properties?.visited;
    return visited
        ? { color: 'green', weight: 2, opacity: 1 }
        : { color: 'olive', weight: 2, opacity: 0.5, dashArray: '4, 4' };
}

export default function ParkMap({location, activities, park, segments}: ParkMapProps) {
    const onEachPark = useCallback((feature: NamedFeature, layer: Layer) => {
        layer.bindPopup(feature.name ?? "Unknown park");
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
            {park &&
                <ParkAutoZoom
                    key={park.name}
                    parks={park}/>}
            {activities && <GeoJSON
                data={activities}
                style={activityStyle}/>}
            {segments && <GeoJSON
                data={segments}
                style={segmentsStyle}/>}
            {park && <GeoJSON
                data={park}
                style={parkStyle}
                onEachFeature={onEachPark}/>}
        </MapContainer>
    );
}