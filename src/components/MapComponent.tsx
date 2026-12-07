"use client";

import "leaflet/dist/leaflet.css";
import {Circle, CircleMarker, GeoJSON, MapContainer, Popup, TileLayer} from "react-leaflet";
import type {Feature, FeatureCollection} from 'geojson';
import {MapAutoZoom} from "@/src/components/MapAutoZoom";
import {useCallback} from "react";
import {Layer, StyleFunction} from "leaflet";

interface MapComponentProps {
    location: [number, number];
    activities?: FeatureCollection;
    parks?: FeatureCollection;
    cities?: FeatureCollection;
    cityLayerKey?: string;
    segments?: FeatureCollection;
    currentUserLocation?: {
        position: [number, number];
        accuracy: number;
    };
}

const activityStyle = {
    color: 'orange',
    weight: 3,
    opacity: 0.7,
    dashArray: '8 6',
}

const cityStyle = {
    color: 'blue',
    weight: 1,
    opacity: 0.7,
}

const parkStyle = {
    color: 'green',
    weight: 1,
    opacity: 0.7,
}

const segmentsStyle: StyleFunction = (feature) => {
    return feature?.properties?.visited
        ? { color: '#2563eb', weight: 2, opacity: 1 }
        : { color: '#9ca3af', weight: 2, opacity: 0.6 };
};

export default function MapComponent({
    location,
    activities,
    parks,
    cities,
    cityLayerKey,
    segments,
    currentUserLocation,
}: MapComponentProps) {

    const onEachCity = useCallback((feature: Feature, layer: Layer) => {
        layer.bindPopup(feature.properties?.name ?? "Unknown city");
    }, []);

    const onEachPark = useCallback((feature: Feature, layer: Layer) => {
        layer.bindPopup(feature.properties?.name ?? "Unknown park");
    }, []);

    return (
            <MapContainer
                center={location}
                zoom={9}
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
                {(activities || cities || parks) &&
                    <MapAutoZoom
                        activities={activities}
                        // cities={cities}
                        // parks={parks}
                        />
                }
                {segments && <GeoJSON
                    data={segments}
                    style={segmentsStyle}/>}
                {cities && <GeoJSON
                    key={cityLayerKey}
                    data={cities}
                    style={cityStyle}
                    onEachFeature={onEachCity}/>}
                {parks && <GeoJSON
                    data={parks}
                    style={parkStyle}
                    onEachFeature={onEachPark}/>}
                {activities && activities.features && <GeoJSON
                    data={activities}
                    style={activityStyle}/>}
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