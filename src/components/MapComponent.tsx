"use client";

import Paper from "@mui/material/Paper";
import Box from "@mui/material/Box";
import "leaflet/dist/leaflet.css";
import {GeoJSON, MapContainer, TileLayer} from "react-leaflet";
import type {Feature, FeatureCollection} from 'geojson';
import {MapAutoZoom} from "@/src/components/MapAutoZoom";
import {useCallback} from "react";
import {Layer, PathOptions, StyleFunction} from "leaflet";

interface MapComponentProps {
    location: [number, number];
    activities?: FeatureCollection;
    parks?: FeatureCollection;
    cities?: FeatureCollection;
    segments?: FeatureCollection;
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

function segmentsStyle(feature: FeatureCollection) {
    return feature?.properties?.visited
        ? { color: '#2563eb', weight: 2, opacity: 1 }
        : { color: '#9ca3af', weight: 2, opacity: 0.6 };
};

const boxStyle = {
    height: "100%",
    width: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
}

export default function MapComponent({location, activities, parks, cities, segments}: MapComponentProps) {

    const onEachCity = useCallback((feature: Feature, layer: Layer) => {
        layer.bindPopup(feature.properties?.name ?? "Unknown city");
    }, []);

    const onEachPark = useCallback((feature: Feature, layer: Layer) => {
        layer.bindPopup(feature.properties?.name ?? "Unknown park");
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
                {activities &&
                    <MapAutoZoom
                        key={activities.features.length}
                        activities={activities}
                        cities={cities}
                        parks={parks}/>}
                {segments && <GeoJSON
                    data={segments}
                    style={segmentsStyle}/>}
                {cities && <GeoJSON
                    data={cities}
                    style={cityStyle}
                    onEachFeature={onEachCity}/>}
                {parks && <GeoJSON
                    data={parks}
                    style={parkStyle}
                    onEachFeature={onEachPark}/>}
                {activities && <GeoJSON
                    data={activities}
                    style={activityStyle}/>}
            </MapContainer>
    );
}