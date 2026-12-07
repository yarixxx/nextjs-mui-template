"use client";

import "leaflet/dist/leaflet.css";
import type {StyleFunction} from 'leaflet';
import {Circle, CircleMarker, GeoJSON, MapContainer, Popup} from "react-leaflet";
import type {Feature, FeatureCollection} from 'geojson';
import {useCallback, useEffect, useState} from "react";
import {Layer} from "leaflet";
import {ParkAutoZoom} from "@/src/components/map/ParkAutoZoom";
import {NamedFeatureCollection} from "@/src/services/activities";

interface ParkMapProps {
    location: [number, number];
    activities?: FeatureCollection;
    park: NamedFeatureCollection;
    segments?: FeatureCollection;
    segmentFilter: "visited" | "unvisited";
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


function segmentsStyle(segmentFilter: "visited" | "unvisited"): StyleFunction {
    return (feature) => {
        const visited = Boolean(feature?.properties?.visited);
        return visited === (segmentFilter === "visited")
            ? visited
                ? { color: 'green', weight: 2, opacity: 1 }
                : { color: 'olive', weight: 2, opacity: 0.5, dashArray: '4, 4' }
            : { opacity: 0 };
    };
}

export default function ParkMap({
    location,
    activities,
    park,
    segments,
    segmentFilter,
}: ParkMapProps) {
    const [currentUserLocation, setCurrentUserLocation] = useState<{
        position: [number, number];
        accuracy: number;
    }>();

    useEffect(() => {
        if (!navigator.geolocation) {
            return;
        }

        let isActive = true;
        const watchId = navigator.geolocation.watchPosition(
            ({coords}) => {
                const position: [number, number] = [coords.latitude, coords.longitude];
                const accuracy = Number.isFinite(coords.accuracy) && coords.accuracy >= 0
                    ? coords.accuracy
                    : 0;

                if (isActive && isValidPosition(position)) {
                    setCurrentUserLocation({position, accuracy});
                }
            },
            () => undefined,
            {enableHighAccuracy: true, maximumAge: 60_000, timeout: 15_000},
        );

        return () => {
            isActive = false;
            navigator.geolocation.clearWatch(watchId);
        };
    }, []);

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
            {park &&
                <ParkAutoZoom
                    key={park.name}
                    parks={park}/>
            }
            {activities && <GeoJSON
                data={activities}
                style={activityStyle}/>} 
            {segments && <GeoJSON
                data={segments}
                style={segmentsStyle(segmentFilter)}/>}
            {park && <GeoJSON
                data={park}
                style={parkStyle}
                onEachFeature={onEachPark}/>}
            {currentUserLocation && isValidPosition(currentUserLocation.position) && <>
                <Circle
                    center={currentUserLocation.position}
                    radius={currentUserLocation.accuracy}
                    pathOptions={{color: "#1976d2", fillColor: "#1976d2", fillOpacity: 0.12, weight: 1}}
                />
                <CircleMarker
                    center={currentUserLocation.position}
                    radius={7}
                    pathOptions={{color: "#ffffff", fillColor: "#1976d2", fillOpacity: 1, weight: 2}}
                >
                    <Popup>Your current location</Popup>
                </CircleMarker>
            </>}
        </MapContainer>
    );
}

function isValidPosition(position: [number, number] | undefined): position is [number, number] {
    return Boolean(position
        && Number.isFinite(position[0])
        && Number.isFinite(position[1])
        && position[0] >= -90
        && position[0] <= 90
        && position[1] >= -180
        && position[1] <= 180);
}