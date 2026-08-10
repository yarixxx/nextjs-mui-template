import DirectionsRunIcon from "@mui/icons-material/DirectionsRun";
import StraightenIcon from "@mui/icons-material/Straighten";
import AltRouteIcon from "@mui/icons-material/AltRoute";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import ParkIcon from "@mui/icons-material/Park";
import { Box, Stack, Typography } from "@mui/material";
import { getDashboardCounts } from "@/src/services/allActivitiesStats";
import { ReactNode } from "react";
import Link from "next/link";

function formatDistance(meters: number): string {
    return `${(meters / 1000).toFixed(2)} km`;
}

type Row = {
    key: string;
    icon?: ReactNode;
    label: string;
    value: ReactNode;
    href?: string;
};

export async function BriefStats() {
    const stats = await getDashboardCounts();
    const { activities, cities: citiesCount, parks: parksCount, segments: segmentsCount, distance_m: distance } = stats;

    const rows: Row[] = [
        {
            key: "activities",
            icon: <DirectionsRunIcon fontSize="small" />,
            label: "Activities",
            value: activities.toLocaleString(),
            href: "/dashboard/activities",
        },
        {
            key: "distance",
            icon: <StraightenIcon fontSize="small" />,
            label: "Total distance",
            value: formatDistance(distance),
        },
        {
            key: "segments",
            icon: <AltRouteIcon fontSize="small" />,
            label: "Segments",
            value: segmentsCount.toLocaleString(),
        },
        {
            key: "cities",
            icon: <LocationCityIcon fontSize="small" />,
            label: "Cities",
            value: citiesCount.toLocaleString(),
            href: "/dashboard/cities",
        },
        {
            key: "parks",
            icon: <ParkIcon fontSize="small" />,
            label: "Parks",
            value: parksCount.toLocaleString(),
            href: "/dashboard/parks",
        },
    ];

    return (
        <Stack spacing={0.5} sx={{ width: 280 }}>
            {rows.map(({ key, icon, label, value, href }) => {
                const rowContent = (
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            py: 0.5,
                            borderRadius: 1,
                            ...(href && {
                                "&:hover": { bgcolor: "action.hover" },
                            }),
                        }}
                    >
                        <Box sx={{ display: "flex", color: "text.secondary", width: 20, justifyContent: "center" }}>
                            {icon}
                        </Box>
                        <Typography variant="body2" sx={{ flexGrow: 1, color: "text.secondary" }}>
                            {label}
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                            {value}
                        </Typography>
                    </Box>
                );

                return href ? (
                    <Link key={key} href={href} style={{ textDecoration: "none", color: "inherit" }}>
                        {rowContent}
                    </Link>
                ) : (
                    <Box key={key}>{rowContent}</Box>
                );
            })}
        </Stack>
    );
}