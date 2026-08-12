import {HeroCard} from "@/src/app/(app)/dashboard/HeroCard";
import {getCurrentUser} from "@/src/services/login";
import {Suspense} from "react";
import * as React from "react";
import AppHeader from "@/src/app/(app)/dashboard/AppHeader";

export const dynamic = 'force-dynamic'

export default async function Home() {
    const user = await getCurrentUser();

    console.log('user', user);

    return <main>
        <Suspense>
            <AppHeader/>
        </Suspense>
        <h1>Welcome back {user?.user_metadata.nickname}!</h1>
        <HeroCard/>
    </main>
}
