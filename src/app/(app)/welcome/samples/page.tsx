import * as React from "react";
import {Typography, Box, Stack, Button} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import SampleCard from "./SampleCard";

type Sample = {
    name: string;
    file: string;
};

const samples: Sample[] = [
    {name: "Belmont Cycling", file: "/samples/Belmont Cycling.gpx"},
    {name: "Mountain View Walking", file: "/samples/Mountain View Walking.gpx"},
    {name: "San Bruno Cycling", file: "/samples/San Bruno Cycling.gpx"},
    {name: "San Carlos Cycling", file: "/samples/San Carlos Cycling.gpx"},
    {name: "San Francisco Inline Skating", file: "/samples/San Francisco Inline Skating.gpx"},
    {name: "San Francisco Running", file: "/samples/San Francisco Running.gpx"},
    {name: "San Mateo Hiking", file: "/samples/San Mateo Hiking.gpx"},
    {name: "Santa Clara County Hiking", file: "/samples/Santa Clara County Hiking.gpx"},
    {name: "Santa Clara Cycling", file: "/samples/Santa Clara Cycling.gpx"},
    {name: "South San Francisco Cycling", file: "/samples/South San Francisco Cycling.gpx"},
    {name: "Woodside Hiking", file: "/samples/Woodside Hiking.gpx"},
];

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
            <Button
                href="/welcome"
                startIcon={<ArrowBackIcon />}
                sx={{alignSelf: "flex-start"}}
            >
                Back
            </Button>

            <Typography color="text.secondary" sx={{mb: 2}}>
                Explore the app instantly using one of the example GPX
                tracks below.
            </Typography>

            <Stack
                spacing={2}
                direction="row"
                useFlexGap
                sx={{flexWrap: "wrap", overflowX: "auto", pb: 1}}
            >
                {samples.map((sample) => (
                    <SampleCard key={sample.file} sample={sample} />
                ))}
            </Stack>

            <Button variant="outlined" href="/welcome/map">
                Skip to map
            </Button>
        </Box>
    );
}