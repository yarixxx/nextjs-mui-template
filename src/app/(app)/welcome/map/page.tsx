import ExploreClient from "./ExploreClient";
import {getAllVisitedCitiesShapes, getAllVisitedParksShapes, getAllActivitiesShapes} from "@/src/services/allFeatures";
import {getAllActivitySummary} from "@/src/services/allActivitiesStats";

export default async function Page() {
    console.time('shapes');
    const [activities, cities, parks] = await Promise.all([
        getAllActivitiesShapes(),
        getAllVisitedCitiesShapes(),
        getAllVisitedParksShapes(),
    ]);
    console.timeEnd('shapes');

    console.time('stats');
    const stats = await getAllActivitySummary();
    console.timeEnd('stats');

    return <ExploreClient
        stats={stats}
        activities={activities}
        cities={cities}
        parks={parks}/>
}