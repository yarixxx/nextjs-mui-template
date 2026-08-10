import {PlaceSummary} from "@/src/services/allActivitiesStats";
import {Box, LinearProgress, Stack, Typography} from "@mui/material";
import * as React from "react";

function isComplete(item: PlaceSummary) {
    return item.total_segments === item.visited_segments;
}

interface CompletionListProps {
    icon: React.ReactNode;
    label: string;
    items: (PlaceSummary)[]
}

export function CompletionList({
                                   icon,
                                   label,
                                   items,
                               }: CompletionListProps) {
    const completedCount = items.filter(isComplete).length;
    const sortedItems = items.sort((a: PlaceSummary, b: PlaceSummary) => {
        return a.total_segments / a.visited_segments - b.total_segments / b.visited_segments
    })
    return (
        <Box
            sx={{
                pt: 1,
                mt: 0.5,
                borderTop: "1px solid",
                borderColor: "divider",
                flex: 1,
                minWidth: 0,
                display: "flex",
                flexDirection: "column",
            }}
        >
            <Box sx={{display: "flex", alignItems: "center", gap: 1, mb: 0.5}}>
                {icon}
                <Typography variant="body2" sx={{flexGrow: 1, color: "text.secondary"}}>
                    {label}
                </Typography>
                <Typography variant="body2" sx={{fontWeight: 600}}>
                    {completedCount} / {items.length}
                </Typography>
            </Box>
            <Box
                sx={{
                    flex: 1,
                    minHeight: 0,
                    maxHeight: 600,
                    overflowY: "auto",
                    pr: 0.5
                }}
            >
                <Stack spacing={1}>
                    {sortedItems.map((item, i) => (
                        <Box key={`${item.name ?? "unnamed"}-${i}`}>
                            {(() => {
                                const hasValidSegments = item.total_segments != null && item.total_segments > 0;
                                const percent = hasValidSegments ? (item.visited_segments / item.total_segments) * 100 : 0;

                                return (
                                    <>
                                        <Box sx={{display: "flex", justifyContent: "space-between"}}>
                                            <Typography variant="caption">
                                                {item.name ?? "Unnamed"}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                {hasValidSegments ? `${Math.round(percent)}%` : "—"}
                                            </Typography>
                                        </Box>
                                        <LinearProgress
                                            variant="determinate"
                                            value={percent}
                                            sx={{height: 4, borderRadius: 2, mt: 0.25}}
                                        />
                                    </>
                                );
                            })()}
                        </Box>
                    ))}
                </Stack>
            </Box>
        </Box>
    );
}
