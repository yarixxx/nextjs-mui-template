import AppHeader from "@/src/app/(app)/dashboard/AppHeader";
import DashboardActivitiesMap from "@/src/app/(app)/dashboard/map/DashboardActivitiesMap";

export const dynamic = 'force-dynamic';

export default function DashboardMapPage() {
    return <>
        <AppHeader/>
        <DashboardActivitiesMap/>
    </>;
}