import SignpostIcon from "@mui/icons-material/Signpost";
import {
    getStreetsSummary, PlaceSummary
} from "@/src/services/allActivitiesStats";
import * as React from "react";
import {CompletionList} from "@/src/app/(app)/dashboard/CompletionList";

export async function StreetsList() {
    console.time('StreetsList');
    const streets = await getStreetsSummary();
    console.timeEnd('StreetsList');


    return <CompletionList
        items={streets}
        label="Streets completed"
        icon={<SignpostIcon
            fontSize="small"
            sx={{color: "text.secondary"}}/>}/>
}