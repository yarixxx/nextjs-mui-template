import {FeatureCollection, Geometry, Position} from "geojson";
import {gpx} from "@tmcw/togeojson";
import {UserActivity} from "@/src/services/activities";

type AiCity = {
    name: string;
    streets: string[];
};

type AiPark = {
    name: string;
    trails: string[];
};

export type AiSummaryInput = {
    activityType: string;
    activityDistance: string;
    summary: {
        totalCities: number;
        totalParks: number;
    };
    cities: AiCity[];
    parks: AiPark[];
};

export function convertToGeoJson(data: UserActivity[]): FeatureCollection {
    const jsons = (data ? data : [])
        .filter((row: UserActivity): row is UserActivity & { geometry: Geometry } => row.geometry !== null)
        .map((row) => {
            const {id, geometry, ...properties} = row;

            return {
                type: 'Feature' as const,
                id,
                geometry,
                properties
            };
        });
    return {
        type: "FeatureCollection" as const,
        features: jsons ?? [],
    }
}

function getTrackSegments(geometry: Geometry): Position[][] {
    switch (geometry.type) {
        case "LineString":
            return [geometry.coordinates];
        case "MultiLineString":
            return geometry.coordinates;
        case "GeometryCollection":
            return geometry.geometries.flatMap(getTrackSegments);
        default:
            return [];
    }
}

function escapeXml(value: string): string {
    return value.replace(/[<>&'\"]/g, (character) => {
        const entities: Record<string, string> = {
            "<": "&lt;",
            ">": "&gt;",
            "&": "&amp;",
            "'": "&apos;",
            '\"': "&quot;",
        };
        return entities[character];
    });
}

export function activityToGpx(activity: UserActivity): string {
    const segments = getTrackSegments(activity.simplified_geometry!);
    const track = segments.map((segment) => {
        const trackPoints = segment.map(([longitude, latitude, elevation]) => {
            const elevationTag = Number.isFinite(elevation) ? `<ele>${elevation}</ele>` : "";
            return `<trkpt lat="${latitude}" lon="${longitude}">${elevationTag}</trkpt>`;
        }).join("");
        return `<trkseg>${trackPoints}</trkseg>`;
    }).join("");

    return `<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Trail Catcher" xmlns="http://www.topografix.com/GPX/1/1"><trk><name>${escapeXml(activity.name)}</name>${track}</trk></gpx>`;
}

export async function fileToGpx(file: File) {
    const text = await file.text();
    const xml = new DOMParser().parseFromString(text, "text/xml");
    return gpx(xml);
}

export async function filesToFeatureCollection(files: File[]) {
    const maps = files.map(fileToGpx);
    return await Promise.all(maps);
}