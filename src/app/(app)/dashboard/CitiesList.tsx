import SignpostIcon from "@mui/icons-material/Signpost";
import {
    getCitiesSummary,
    getStreetsSummary
} from "@/src/services/allActivitiesStats";
import * as React from "react";
import {CompletionList} from "@/src/app/(app)/dashboard/CompletionList";
import LocationCityIcon from "@mui/icons-material/LocationCity";

export async function CitiesList() {
    console.time('CitiesList');
    const cities = await getCitiesSummary();
    console.timeEnd('CitiesList');


    return <CompletionList
        items={cities}
        label="Cities completed"
        icon={<LocationCityIcon
            fontSize="small"
            sx={{color: "text.secondary"}}/>}/>
}