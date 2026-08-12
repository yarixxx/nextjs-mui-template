import {Feature, FeatureCollection} from "geojson";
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

export function buildAiSummaryInput(
    data
): AiSummaryInput {
    const cities = new Map<string, Set<string>>();
    const parks = new Map<string, Set<string>>();

    for (const row of data.streets) {
        if (row.city) {
            if (!cities.has(row.city)) {
                cities.set(row.city, new Set());
            }

            cities.get(row.city)!.add(row.name);
        }

        if (row.park) {
            if (!parks.has(row.park)) {
                parks.set(row.park, new Set());
            }

            parks.get(row.park)!.add(row.name);
        }
    }

    return {
        activityType: data.activityType,
        activityDistance: `(${data.distance} / 1000).toFixed(2)} km`,
        summary: {
            totalCities: cities.size,
            totalParks: parks.size,
        },
        cities: [...cities.entries()].map(([name, streets]) => ({
            name,
            streetCount: streets.size,
            streets: streets.size,
        })),
        parks: [...parks.entries()].map(([name, trails]) => ({
            name,
            trailsCount: trails.size,
            trails: [...trails],
        })),
    };
}

export function convertToGeoJson(data: UserActivity[]): FeatureCollection {
    const jsons = (data ? data : [])
        .map((row: UserActivity) => {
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

export async function fileToGpx(file: File) {
    const text = await file.text();
    const xml = new DOMParser().parseFromString(text, "text/xml");
    console.log('xml', xml);
    console.log('trkpt/rtept/wpt count', xml.querySelectorAll("trkpt, rtept, wpt").length);

    const gpxContent = gpx(xml);
    return gpxContent;
}

export async function filesToFeatureCollection(files: File[]) {
    const maps = files.map(fileToGpx);
    return await Promise.all(maps);
}