import SignpostIcon from "@mui/icons-material/Signpost";
import {
    getCitiesSummary, getParksSummary,
    getStreetsSummary
} from "@/src/services/allActivitiesStats";
import * as React from "react";
import {CompletionList} from "@/src/app/(app)/dashboard/CompletionList";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import ParkIcon from "@mui/icons-material/Park";

export async function ParksList() {
    console.time('ParksList');
    const parks = await getParksSummary();
    console.timeEnd('ParksList');


    return <CompletionList
        items={parks}
        label="Parks completed"
        icon={<ParkIcon
            fontSize="small"
            sx={{color: "text.secondary"}}/>}/>
}