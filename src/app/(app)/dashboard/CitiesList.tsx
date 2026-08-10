import {
    getCitiesSummary
} from "@/src/services/allActivitiesStats";
import * as React from "react";
import CompletionTable from "@/src/app/(app)/dashboard/CompletionTable";

export async function CitiesList() {
    const cities = await getCitiesSummary();

    return <CompletionTable items={cities}
                            label="Cities completed"
                            type="city"/>
}