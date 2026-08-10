import {HeroCard} from "@/src/app/(app)/dashboard/HeroCard";
import {getCurrentUser} from "@/src/services/login";
import Typography from "@mui/material/Typography";
import {Card, CardContent, CircularProgress, Stack} from "@mui/material";
import {Suspense} from "react";
import {CitiesList} from "@/src/app/(app)/dashboard/CitiesList";
import {ParksList} from "./ParksList";
import * as React from "react";
import AppHeader from "@/src/app/(app)/dashboard/AppHeader";

export const dynamic = 'force-dynamic'

export default async function Home() {
    const user = await getCurrentUser();

    return <main>
        <Suspense>
            <AppHeader/>
        </Suspense>
        <h1>Welcome back {user?.email}!</h1>
        <HeroCard/>
    </main>
}
