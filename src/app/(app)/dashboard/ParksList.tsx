import {getParksSummary} from "@/src/services/allActivitiesStats";
import * as React from "react";
import ParkIcon from "@mui/icons-material/Park";
import CompletionTable from "@/src/app/(app)/dashboard/CompletionTable";

export async function ParksList() {
    console.time('ParksList');
    const parks = await getParksSummary();
    console.timeEnd('ParksList');

    return <CompletionTable items={parks}
                            label="Parks completed"
                            type="park"/>

}