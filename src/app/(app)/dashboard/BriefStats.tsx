import DirectionsRunIcon from "@mui/icons-material/DirectionsRun";
import StraightenIcon from "@mui/icons-material/Straighten";
import AltRouteIcon from "@mui/icons-material/AltRoute";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import ParkIcon from "@mui/icons-material/Park";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import {Box, Stack, Typography} from "@mui/material";
import {getDashboardCounts} from "@/src/services/allActivitiesStats";
import {ReactNode} from "react";
import Link from "next/link";

function formatDistance(meters: number): string {
    return `${(meters / 1000).toFixed(2)} km`;
}

type Metric = { key: string; icon: ReactNode; label: string; value: string };
type LinkRow = { key: string; icon: ReactNode; label: string; value: string; href: string; color: string; bg: string };

export async function BriefStats() {
    const stats = await getDashboardCounts();
    const {activities, cities: citiesCount, parks: parksCount, segments: segmentsCount, distance_m: distance} = stats;

    const metrics: Metric[] = [
        {key: "distance", icon: <StraightenIcon fontSize="small"/>, label: "Distance", value: formatDistance(distance)},
        {
            key: "segments",
            icon: <AltRouteIcon fontSize="small"/>,
            label: "Segments",
            value: segmentsCount.toLocaleString()
        },
    ];

    const linkRows: LinkRow[] = [
        {
            key: "activities",
            icon: <DirectionsRunIcon fontSize="small"/>,
            label: "Activities",
            value: activities.toLocaleString(),
            href: "/dashboard/activities",
            color: "info.main",
            bg: "info.lighter"
        },
        {
            key: "cities",
            icon: <LocationCityIcon fontSize="small"/>,
            label: "Cities",
            value: citiesCount.toLocaleString(),
            href: "/dashboard/cities",
            color: "success.main",
            bg: "success.lighter"
        },
        {
            key: "parks",
            icon: <ParkIcon fontSize="small"/>,
            label: "Parks",
            value: parksCount.toLocaleString(),
            href: "/dashboard/parks",
            color: "warning.main",
            bg: "warning.lighter"
        },
    ];

    return (
        <Stack spacing={0.75} sx={{width: 280}}>
            <Box sx={{display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1}}>
                {metrics.map(({key, icon, label, value}) => (
                    <Box key={key} sx={{bgcolor: "action.hover", borderRadius: 2, p: 1.5}}>
                        <Box sx={{display: "flex", alignItems: "center", gap: 0.5, color: "text.secondary", mb: 0.5}}>
                            {icon}
                            <Typography variant="caption">{label}</Typography>
                        </Box>
                        <Typography variant="h6" sx={{fontWeight: 500}}>{value}</Typography>
                    </Box>
                ))}
            </Box>

            {linkRows.map(({key, icon, label, value, href, color, bg}) => (
                <Link key={key} href={href} style={{textDecoration: "none", color: "inherit"}}>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.25,
                            py: 1,
                            px: 1.25,
                            borderRadius: 1.5,
                            border: "1px solid",
                            borderColor: "divider",
                            "&:hover": {bgcolor: "action.hover"},
                        }}
                    >
                        <Box sx={{
                            width: 32,
                            height: 32,
                            borderRadius: "50%",
                            bgcolor: bg,
                            color,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                        }}>
                            {icon}
                        </Box>
                        <Typography variant="body2" sx={{flexGrow: 1}}>{label}</Typography>
                        <Typography variant="body2" sx={{fontWeight: 600}}>{value}</Typography>
                        <ChevronRightIcon fontSize="small" sx={{color: "text.disabled"}}/>
                    </Box>
                </Link>
            ))}
        </Stack>
    );
}