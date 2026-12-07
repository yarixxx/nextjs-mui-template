import ExploreClient from "./ExploreClient";
import {getAllVisitedCitiesShapes, getAllVisitedParksShapes, getAllActivitiesShapes} from "@/src/services/allFeatures";
import {AllActivitiesSummary, getAllActivitySummary} from "@/src/services/allActivitiesStats";

function getValue<FeatureCollection>(result: PromiseSettledResult<FeatureCollection>): FeatureCollection {
    if (result.status === "fulfilled") {
        return result.value;
    }
    console.error("Failed to fetch shape feature:", result.reason);
    return {} as FeatureCollection;
}

export default async function Page() {
    const [activities, cities, parks] = await Promise.allSettled([
        getAllActivitiesShapes(),
        getAllVisitedCitiesShapes(),
        getAllVisitedParksShapes(),
    ]);

    let stats: AllActivitiesSummary | null = null;
    let statsError = false;
    try {
        stats = await getAllActivitySummary();
    } catch (error) {
        console.error("Failed to fetch activity summary:", error);
        statsError = true;
    }

    return <ExploreClient
        stats={stats}
        statsError={statsError}
        activities={getValue(activities)}
        cities={getValue(cities)}
        parks={getValue(parks)}/>
}