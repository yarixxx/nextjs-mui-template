import DirectionsRunIcon from "@mui/icons-material/DirectionsRun";
import StraightenIcon from "@mui/icons-material/Straighten";
import AltRouteIcon from "@mui/icons-material/AltRoute";
import {Box, Stack, Typography} from "@mui/material";
import {getDashboardCounts} from "@/src/services/allActivitiesStats";

function StatRow({icon, label, value}: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
    return (
        <Box sx={{display: "flex", alignItems: "center", gap: 1, py: 0.5}}>
            <Box sx={{display: "flex", color: "text.secondary"}}>{icon}</Box>
            <Typography variant="body2" sx={{flexGrow: 1, color: "text.secondary"}}>
                {label}
            </Typography>
            <Typography variant="body2" sx={{fontWeight: 600}}>
                {value}
            </Typography>
        </Box>
    );
}
const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export async function BriefStats() {
    await delay(4000);
    console.time('Dashboard');
    const stats = await getDashboardCounts();
    console.timeEnd('Dashboard');

    const {activities, cities: citiesCount, parks: parksCount, segments: segmentsCount, distance_m: distance} = stats;

    return <Stack spacing={0.5}>
        <StatRow icon={<DirectionsRunIcon fontSize="small"/>} label="Activities"
                 value={activities.toLocaleString()}/>
        <StatRow
            icon={<StraightenIcon fontSize="small"/>}
            label="Total distance"
            value={`${(distance / 1000).toFixed(2)} km`}
        />
        <StatRow icon={<AltRouteIcon fontSize="small"/>} label="Segments"
                 value={segmentsCount.toLocaleString()}/>
    </Stack>
}