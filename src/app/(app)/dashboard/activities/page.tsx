import * as React from "react";
import AppHeader from "@/src/app/(app)/dashboard/AppHeader";
import UserActivitiesTable from "@/src/app/(app)/dashboard/activities/UserActivitiesTable";

export const dynamic = 'force-dynamic'

export default async function Activities() {
    return <main>
        <AppHeader/>
        <UserActivitiesTable/>
    </main>
}
