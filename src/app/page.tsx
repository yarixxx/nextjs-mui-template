"use client";

import { Box, Typography, Button, Divider } from "@mui/material";
import Link from "next/link";
import LoginForm from "@/src/components/auth/LoginForm";

export default function HomePage() {
    return (
        <Box sx={{ maxWidth: 400, mx: "auto", mt: 8, px: 2 }}>
            <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                Trail Catcher
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Explore. Track. Complete.
            </Typography>

            <Button component={Link} href="/welcome" variant="contained" fullWidth sx={{ mb: 4 }}>
                Try it out
            </Button>

            <Divider sx={{ mb: 4 }}>Already have an account?</Divider>

            <LoginForm />
        </Box>
    );
}