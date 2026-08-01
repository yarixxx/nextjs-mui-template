import {HeroCard} from "@/src/app/(app)/dashboard/HeroCard";
import LogoutButton from "@/src/components/auth/LogoutButton";
import {getCurrentUser} from "@/src/services/login";
import LoginFormSSR from "@/src/components/auth/LoginFormSSR";

export const dynamic = 'force-dynamic'

export default async function Home() {
    const user = await getCurrentUser();

    if (user?.is_anonymous) {
        return <main>
            <h1>You have to login!</h1>
            <LoginFormSSR/>
        </main>
    }

    return <main>
        <h1>Welcome back!</h1><LogoutButton/>
        <div style={{display: 'none'}}>{'x'.repeat(4000)}</div>
        <HeroCard/>
    </main>
}
