import * as React from "react";
import AppHeader from "@/src/app/(app)/dashboard/AppHeader";
import UserCitiesTable from "@/src/app/(app)/dashboard/cities/UserCitiesTable";

export const dynamic = 'force-dynamic'

export default async function Cities() {
    return <main>
        <AppHeader/>
        <UserCitiesTable/>
    </main>
}
