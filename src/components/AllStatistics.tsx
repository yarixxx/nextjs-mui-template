import {Card, CardContent, Typography, Box, LinearProgress, Stack} from "@mui/material";
import DirectionsRunIcon from "@mui/icons-material/DirectionsRun";
import AltRouteIcon from "@mui/icons-material/AltRoute";
import SignpostIcon from "@mui/icons-material/Signpost";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import ParkIcon from "@mui/icons-material/Park";
import StraightenIcon from "@mui/icons-material/Straighten";
import * as React from "react";
import {AllActivitiesSummary, PlaceSummary, StreetSummary} from "@/src/services/allActivitiesStats";

interface AllStatisticsProps {
    stats: AllActivitiesSummary
}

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

function CompletionList({
                            icon,
                            label,
                            items,
                            completedCount,
                        }: {
    icon: React.ReactNode;
    label: string;
    items: (PlaceSummary | StreetSummary)[];
    completedCount: number;
}) {
    console.log('items', items);
    return (
        <Box sx={{pt: 1, mt: 0.5, borderTop: "1px solid", borderColor: "divider"}}>
            <Box sx={{display: "flex", alignItems: "center", gap: 1, mb: 0.5}}>
                {icon}
                <Typography variant="body2" sx={{flexGrow: 1, color: "text.secondary"}}>
                    {label}
                </Typography>
                <Typography variant="body2" sx={{fontWeight: 600}}>
                    {completedCount} / {items.length}
                </Typography>
            </Box>
            <LinearProgress
                variant="determinate"
                value={items.length > 0 ? (completedCount / items.length) * 100 : 0}
                sx={{height: 6, borderRadius: 3, mb: 1}}
            />
            <Box sx={{maxHeight: 140, overflowY: "auto", pr: 0.5}}>
                <Stack spacing={1}>
                    {items.map((item, i) => (
                        <Box key={item.name ?? i}>
                            <Box sx={{display: "flex", justifyContent: "space-between"}}>
                                <Typography variant="caption">
                                    {item.name ?? "Unnamed"}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {item.percent_visited != null ? `${item.percent_visited}%` : "—"}
                                </Typography>
                            </Box>
                            <LinearProgress
                                variant="determinate"
                                value={item.percent_visited ?? 0}
                                sx={{height: 4, borderRadius: 2, mt: 0.25}}
                            />
                        </Box>
                    ))}
                </Stack>
            </Box>
        </Box>
    );
}

export default function AllStatistics({stats}: AllStatisticsProps) {
    const activities = stats.activities_count;
    const distance = stats.total_length_m;
    const segments = stats.segments_count;
    const streets = stats.streets.length;
    const cities = stats.cities.length;
    const parks = stats.parks.length;
    const completedParks = stats.parks.filter((p) => p.percent_visited === 100).length;
    const completedCities = stats.cities.filter((c) => c.percent_visited === 100).length;

    const hasAnyData = activities > 0 || segments > 0 || cities > 0 || parks > 0;

    return (
        <Card
            sx={{
                position: "absolute",
                left: 16,
                bottom: 16,
                width: 280,
                maxWidth: "calc(100vw - 32px)",
                maxHeight: "80vh",
                overflowY: "auto",
                zIndex: 1000,
                boxShadow: 3,
            }}
        >
            <CardContent>
                <Typography variant="h6" sx={{mb: hasAnyData ? 1.5 : 0.5}}>
                    All Achievements
                </Typography>

                {!hasAnyData ? (
                    <Typography variant="body2" color="text.secondary">
                        Get out and explore — your stats will show up here.
                    </Typography>
                ) : (
                    <Stack spacing={0.5}>
                        {activities > 0 && (
                            <StatRow icon={<DirectionsRunIcon fontSize="small"/>} label="Activities"
                                     value={activities.toLocaleString()}/>
                        )}
                        {distance > 0 && (
                            <StatRow
                                icon={<StraightenIcon fontSize="small"/>}
                                label="Total distance"
                                value={`${(distance / 1000).toFixed(2)} km`}
                            />
                        )}
                        {segments > 0 && (
                            <StatRow icon={<AltRouteIcon fontSize="small"/>} label="Segments"
                                     value={segments.toLocaleString()}/>
                        )}

                        {streets > 0 && (
                            <CompletionList
                                icon={<SignpostIcon fontSize="small" sx={{color: "text.secondary"}}/>}
                                label="Streets completed"
                                items={stats.streets}
                                completedCount={stats.streets.filter((s) => s.percent_visited === 100).length}
                            />
                        )}

                        {cities > 0 && (
                            <CompletionList
                                icon={<LocationCityIcon fontSize="small" sx={{color: "text.secondary"}}/>}
                                label="Cities completed"
                                items={stats.cities}
                                completedCount={completedCities}
                            />
                        )}

                        {parks > 0 && (
                            <CompletionList
                                icon={<ParkIcon fontSize="small" sx={{color: "text.secondary"}}/>}
                                label="Parks completed"
                                items={stats.parks}
                                completedCount={completedParks}
                            />
                        )}
                    </Stack>
                )}
            </CardContent>
        </Card>
    );
}