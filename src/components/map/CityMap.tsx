"use client";

import "leaflet/dist/leaflet.css";
import {Circle, CircleMarker, GeoJSON, MapContainer, Popup, TileLayer} from "react-leaflet";
import type {Feature, FeatureCollection} from 'geojson';
import {useCallback, useEffect, useState} from "react";
import {Layer, StyleFunction} from "leaflet";
import {CityAutoZoom} from "@/src/components/map/CityAutoZoom";
import {NamedFeatureCollection} from "@/src/services/activities";

interface CityMapProps {
    location: [number, number];
    activities?: FeatureCollection;
    city: NamedFeatureCollection;
    segments?: FeatureCollection;
    segmentFilter: "visited" | "unvisited";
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

function segmentsStyle(segmentFilter: "visited" | "unvisited"): StyleFunction {
    return (feature) => {
        const visited = Boolean(feature?.properties?.visited);
        return visited === (segmentFilter === "visited")
            ? visited
                ? { color: 'blue', weight: 2, opacity: 1 }
                : { color: 'navy', weight: 2, opacity: 0.5, dashArray: '4, 4' }
            : { opacity: 0 };
    };
}

export default function CityMap({location, activities, city, segments, segmentFilter}: CityMapProps) {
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
                    setCurrentUserLocation({
                        position,
                        accuracy,
                    });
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
            {/* <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            /> */}
            {city &&
                <CityAutoZoom
                    key={city.name}
                    city={city}/>
            }
            {activities && <GeoJSON
                data={activities}
                style={activityStyle}/>}
            {segments && <GeoJSON
                data={segments}
                style={segmentsStyle(segmentFilter)}/>}
            {city && <GeoJSON
                data={city}
                style={cityStyle}
                onEachFeature={onEachCity}/>}
            {currentUserLocation && <>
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