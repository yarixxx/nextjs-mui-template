import * as React from "react";
import Image from "next/image";
import {Typography, Button, Box, Stack} from "@mui/material";
import UploadActivityWithRedirect from "@/src/app/(app)/welcome/UploadActivityWithRedirect";

export default function Page() {
    return (
        <Box
            component="main"
            sx={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                textAlign: "center",
                px: 2,
                gap: 3,
            }}
        >
            <Typography variant="h2" component="h1" color="primary">
                Explore. Track. Complete.
            </Typography>
            <Image
                src="/welcome.png"
                alt="Welcome!"
                loading="eager"
                width={600}
                height={400}
                style={{
                    objectFit: "contain",
                    maxWidth: "100%",
                    height: "auto",
                }}
            />

            <Typography sx={{maxWidth: 600, textAlign: "center"}} color="text.secondary">
                Identify every street, trail, city, and park you've visited.
                Complete parks and cities. Upload your own GPX activity or try
                my curated collection.
            </Typography>

            <Stack direction={{xs: "column", sm: "row"}} spacing={2}>
                <UploadActivityWithRedirect />

                <Button variant="contained" href="/welcome/samples">
                    Try activity from collection
                </Button>
            </Stack>
        </Box>
    );
}