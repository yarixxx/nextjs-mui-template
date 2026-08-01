import {Card, CardContent, Chip, Stack, Typography, LinearProgress, Box, Divider, Collapse, Link} from "@mui/material";
import LocationCityIcon from "@mui/icons-material/LocationCity";
import ParkIcon from "@mui/icons-material/Park";
import SignpostIcon from "@mui/icons-material/Signpost";
import * as React from "react";
import {ActivitySummary} from "@/src/services/allActivitiesStats";

interface ActivityStatistics {
    summary: ActivitySummary
    aiSummary: string
}

function formatLength(lengthM: number | null) {
    if (lengthM == null) return "—";
    return lengthM >= 1000 ? `${(lengthM / 1000).toFixed(2)} km` : `${Math.round(lengthM)} m`;
}

const AI_SUMMARY_COLLAPSED_LENGTH = 240;

function AiSummaryText({text}: {text: string}) {
    const [expanded, setExpanded] = React.useState(false);
    const isLong = text.length > AI_SUMMARY_COLLAPSED_LENGTH;

    return (
        <Box sx={{mb: 1}}>
            <Collapse in={expanded} collapsedSize={isLong ? "3em" : "auto"}>
                <Typography variant="body2">
                    {text}
                </Typography>
            </Collapse>
            {isLong && (
                <Link
                    component="button"
                    variant="body2"
                    onClick={() => setExpanded((prev) => !prev)}
                    sx={{mt: 0.25}}
                >
                    {expanded ? "Show less" : "Show more"}
                </Link>
            )}
        </Box>
    );
}

function ChipList({
                      icon,
                      label,
                      items,
                  }: {
    icon: React.ReactNode;
    label: string;
    items: (string | null)[];
}) {
    return (
        <Box sx={{pt: 1, mt: 0.5, borderTop: "1px solid", borderColor: "divider"}}>
            <Box sx={{display: "flex", alignItems: "center", gap: 1, mb: 0.5}}>
                {icon}
                <Typography variant="body2" sx={{flexGrow: 1, color: "text.secondary"}}>
                    {label}
                </Typography>
                <Typography variant="body2" sx={{fontWeight: 600}}>
                    {items.length}
                </Typography>
            </Box>
            <Box sx={{maxHeight: 180, overflowY: "auto", pr: 0.5}}>
                <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: "wrap"}}>
                    {items.map((item, i) => (
                        <Chip key={item ?? i} label={item ?? "Unnamed"} size="small"/>
                    ))}
                </Stack>
            </Box>
        </Box>
    );
}

function StreetList({streets}: {streets: ActivitySummary["streets"]}) {
    return (
        <Box sx={{pt: 1, mt: 0.5, borderTop: "1px solid", borderColor: "divider"}}>
            <Box sx={{display: "flex", alignItems: "center", gap: 1, mb: 0.5}}>
                <SignpostIcon fontSize="small" sx={{color: "text.secondary"}}/>
                <Typography variant="body2" sx={{flexGrow: 1, color: "text.secondary"}}>
                    Streets
                </Typography>
                <Typography variant="body2" sx={{fontWeight: 600}}>
                    {streets.length}
                </Typography>
            </Box>
            <Box sx={{maxHeight: 320, overflowY: "auto", pr: 0.5}}>
                <Stack spacing={1}>
                    {streets.map((street, i) => (
                        <Box key={street.name ?? i}>
                            {/*<Box sx={{display: "flex", justifyContent: "space-between"}}>*/}
                            {/*    <Typography variant="caption">*/}
                            {/*        {street.name ?? "Unnamed street"}*/}
                            {/*    </Typography>*/}
                            {/*    <Typography variant="caption" color="text.secondary">*/}
                            {/*        {street.percent_visited != null ? `${street.percent_visited}%` : "—"}*/}
                            {/*    </Typography>*/}
                            {/*</Box>*/}
                            {/*<LinearProgress*/}
                            {/*    variant="determinate"*/}
                            {/*    value={street.percent_visited ?? 0}*/}
                            {/*    sx={{height: 4, borderRadius: 2, mt: 0.25}}*/}
                            {/*/>*/}
                        </Box>
                    ))}
                </Stack>
            </Box>
        </Box>
    );
}

export default function ActivityStatistics({summary, aiSummary}: ActivityStatistics) {
    return (
        <Card
            sx={{
                position: "absolute",
                left: 16,
                bottom: 16,
                width: 280,
                maxWidth: "calc(100vw - 32px)",
                maxHeight: "95vh",
                overflowY: "auto",
                zIndex: 1000,
                boxShadow: 3,
            }}
        >
            <CardContent>
                <Typography variant="h6" gutterBottom>
                    {summary.name}
                </Typography>

                <AiSummaryText text={aiSummary}/>

                <Stack direction="row" spacing={1} sx={{alignItems: "center", mb: 1}}>
                    {summary.activity_type && (
                        <Chip label={summary.activity_type} size="small" color="primary"/>
                    )}
                    <Typography variant="body2" color="text.secondary">
                        {formatLength(summary.length_m)}
                    </Typography>
                </Stack>

                <Typography variant="body2" color="text.secondary">
                    {summary.segments_count} segment{summary.segments_count === 1 ? "" : "s"} visited
                </Typography>

                {summary.cities.length > 0 && (
                    <ChipList icon={<LocationCityIcon fontSize="small" sx={{color: "text.secondary"}}/>}
                              label="Cities" items={summary.cities}/>
                )}

                {summary.parks.length > 0 && (
                    <ChipList icon={<ParkIcon fontSize="small" sx={{color: "text.secondary"}}/>}
                              label="Parks" items={summary.parks}/>
                )}

                {summary.streets.length > 0 && (
                    <StreetList streets={summary.streets}/>
                )}
            </CardContent>
        </Card>
    );
}