'use client';

import {AppBar, Box, Toolbar, Button} from "@mui/material";
import Typography from "@mui/material/Typography";
import LogoutButton from "@/src/components/auth/LogoutButton";
import {useAuth} from "@/src/components/AuthProvider";
import { useRouter } from "next/navigation";
import * as React from "react";

export default function AppHeader() {
    const router = useRouter();
    const {user} = useAuth();
    const nickname = user?.user_metadata.nickname;
    const username = typeof nickname === "string" && nickname.trim()
        ? nickname.trim()
        : user?.email ?? "Account";

    return <AppBar position="static" color="default" elevation={1}>
        <Toolbar>
            <Typography
                variant="h6"
                component="div"
                sx={{
                    color: 'inherit',
                }}
            >
                Trail Catcher. Explore. Track. Complete.
            </Typography>
            <Box sx={{flexGrow: 1}}/>
            <Box sx={{display: 'flex', gap: 1}}>
                <Button
                    color="inherit"
                    onClick={() => router.push('/dashboard/')}
                >
                    Dashboard
                </Button>
                <Button
                    color="inherit"
                    onClick={() => router.push('/dashboard/activities')}
                >
                    Activities
                </Button>
                <Button
                    color="inherit"
                    onClick={() => router.push('/dashboard/map')}
                >
                    Map
                </Button>
                <Button
                    color="inherit"
                    onClick={() => router.push('/dashboard/parks')}
                >
                    Parks
                </Button>
                <Button
                    color="inherit"
                    onClick={() => router.push('/dashboard/cities')}
                >
                    Cities
                </Button>
            </Box>
            <Box sx={{flexGrow: 1}}/>
            <Typography
                variant="body2"
                noWrap
                aria-label={`Signed in as ${username}`}
                title={username}
                sx={{maxWidth: 160, mx: 1}}
            >
                {username}
            </Typography>
            <LogoutButton/>
        </Toolbar>
    </AppBar>
}