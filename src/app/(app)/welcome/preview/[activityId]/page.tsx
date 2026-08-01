import ActivityPreviewClient from "@/src/app/(app)/welcome/preview/[activityId]/ActivityPreviewClient";
import {
    getActivityCities,
    getActivityFeature,
    getActivityParks,
} from "@/src/services/features";
import {getActivitySummary, getOrGenerateActivitySummary} from "@/src/services/allActivitiesStats";

export default async function Page({ params }: { params: Promise<{ activityId: string }> }) {
    const { activityId } = await params;
    const activity = await getActivityFeature(activityId);
    const cities = await getActivityCities(activityId);
    const parks = await getActivityParks(activityId);
    const summary = await getActivitySummary(activityId);
    const aiSummary = await getOrGenerateActivitySummary(activityId, summary);

    return (
        <ActivityPreviewClient
            aiSummary={aiSummary}
            summary={summary}
            cities={cities}
            parks={parks}
            activity={activity}
        />
    );
}