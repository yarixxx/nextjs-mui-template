'use client';

import {AppBar, Box, IconButton, Toolbar, Button} from "@mui/material";
import SignpostIcon from "@mui/icons-material/Signpost";
import Typography from "@mui/material/Typography";
import LogoutButton from "@/src/components/auth/LogoutButton";
import { useRouter } from "next/navigation";
import * as React from "react";

export default function AppHeader() {
    const router = useRouter();

    return <AppBar position="static" color="default" elevation={1}>
        <Toolbar>
            <IconButton edge="start" color="inherit" aria-label="menu" size="large" sx={{mr: 2}}>
                <SignpostIcon sx={{fontSize: 32, color: "text.secondary"}}/>
            </IconButton>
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
            <LogoutButton/>
        </Toolbar>
    </AppBar>
}