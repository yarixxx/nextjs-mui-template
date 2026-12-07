'use client';

import {AppBar, Box, Toolbar, Button} from "@mui/material";
import Typography from "@mui/material/Typography";
import LogoutButton from "@/src/components/auth/LogoutButton";
import { useRouter } from "next/navigation";
import * as React from "react";

export default function AppHeader() {
    const router = useRouter();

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
            <LogoutButton/>
        </Toolbar>
    </AppBar>
}