import * as React from "react";
import AppHeader from "@/src/app/(app)/dashboard/AppHeader";
import UserParksTable from "@/src/app/(app)/dashboard/parks/UserParksTable";

export const dynamic = 'force-dynamic'

export default async function Parks() {
    return <main>
        <AppHeader/>
        <UserParksTable/>
    </main>
}
