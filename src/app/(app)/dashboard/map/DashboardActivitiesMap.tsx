"use client";

import "leaflet/dist/leaflet.css";
import {Alert, Box, CircularProgress} from "@mui/material";
import {Circle, CircleMarker, GeoJSON, MapContainer, Popup, TileLayer} from "react-leaflet";
import {useEffect, useState} from "react";
import useSWR from "swr";
import type {FeatureCollection, Geometry} from "geojson";
import {MapAutoZoom} from "@/src/components/MapAutoZoom";
import {getUserActivitiesShape} from "@/src/services/activities";

async function fetchUserActivitiesShape(): Promise<FeatureCollection> {
    const shape = await getUserActivitiesShape();
    if (!shape) {
        throw new Error("No activity map data returned.");
    }

    const collection = shape as FeatureCollection;
    const features = (collection.features ?? []).filter((feature) => {
        const geometry = feature.geometry;
        if (!geometry) {
            return false;
        }

        return hasValidGeometry(geometry);
    });

    return {...collection, features};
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

const activityStyle = {
    color: "orange",
    weight: 2,
    opacity: 0.7,
    dashArray: "8 6",
};

export default function DashboardActivitiesMap() {
    const [currentUserLocation, setCurrentUserLocation] = useState<{
        position: [number, number];
        accuracy: number;
    }>();

    const {data: activities, isLoading, error} = useSWR(
        "dashboardUserActivitiesShape",
        fetchUserActivitiesShape,
        {revalidateOnFocus: false},
    );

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

    return (
        <Box
            component="main"
            sx={{
                height: {xs: "calc(100dvh - 56px)", sm: "calc(100dvh - 64px)"},
                position: "relative",
            }}
        >
            <MapContainer
                center={[37.38, -122.08]}
                zoom={15}
                zoomSnap={1}
                zoomDelta={1}
                style={{height: "100%", width: "100%"}}
            >
                {/* <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                /> */}
                {(activities || currentUserLocation) && <MapAutoZoom
                    key={activities?.features.length ?? 0}
                    activities={activities}
                />}
                {activities && <GeoJSON
                    data={activities}
                    style={activityStyle}
                />}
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

            {isLoading && <Box
                role="status"
                aria-label="Loading activity map"
                sx={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 1000,
                    display: "grid",
                    placeItems: "center",
                    backgroundColor: "rgba(255, 255, 255, 0.55)",
                }}
            >
                <CircularProgress/>
            </Box>}
            {error && <Alert
                severity="error"
                sx={{position: "absolute", top: 16, left: "50%", transform: "translateX(-50%)", zIndex: 1000}}
            >
                Could not load your activity map.
            </Alert>}
            {!isLoading && !error && activities?.features.length === 0 && <Alert
                severity="info"
                sx={{position: "absolute", top: 16, left: "50%", transform: "translateX(-50%)", zIndex: 1000}}
            >
                No activities to show yet.
            </Alert>}
        </Box>
    );
}

function hasValidCoordinates(coordinates: unknown): boolean {
    if (!Array.isArray(coordinates)) {
        return false;
    }
    if (typeof coordinates[0] === "number") {
        if (coordinates.length < 2) {
            return false;
        }
        const longitude = coordinates[0];
        const latitude = coordinates[1];
        return Number.isFinite(longitude)
            && Number.isFinite(latitude)
            && longitude >= -180
            && longitude <= 180
            && latitude >= -90
            && latitude <= 90;
    }
    return coordinates.length > 0 && coordinates.every(hasValidCoordinates);
}

function hasValidGeometry(geometry: Geometry): boolean {
    if (geometry.type === "GeometryCollection") {
        return geometry.geometries.length > 0
            && geometry.geometries.every(hasValidGeometry);
    }
    return hasValidCoordinates(geometry.coordinates);
}