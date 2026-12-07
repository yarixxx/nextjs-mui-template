"use client";

import TravelExploreIcon from "@mui/icons-material/TravelExplore";
import {Alert, CircularProgress, IconButton, Snackbar, Tooltip} from "@mui/material";
import {useState} from "react";
import {claimSegments} from "@/src/services/uploads";

type DiscoverSegmentsCellProps = {
    activityId: string;
    activityName: string;
    onDiscovered: () => Promise<unknown>;
};

export function DiscoverSegmentsCell({activityId, activityName, onDiscovered}: DiscoverSegmentsCellProps) {
    const [isDiscovering, setIsDiscovering] = useState(false);
    const [feedback, setFeedback] = useState<{message: string; severity: "success" | "error"} | null>(null);

    async function discoverSegments() {
        setIsDiscovering(true);
        setFeedback(null);

        try {
            const count = await claimSegments(activityId);
            await onDiscovered();
            setFeedback({
                message: count
                    ? `Discovered ${count} new segment${count === 1 ? "" : "s"} for ${activityName}.`
                    : `No new segments found for ${activityName}.`,
                severity: "success",
            });
        } catch {
            setFeedback({message: "Could not discover segments. Please try again.", severity: "error"});
        } finally {
            setIsDiscovering(false);
        }
    }

    return (
        <>
            <Tooltip title="Discover new segments">
                <span>
                    <IconButton
                        aria-label={`Discover new segments for ${activityName}`}
                        onClick={discoverSegments}
                        disabled={isDiscovering}
                        size="small"
                    >
                        {isDiscovering ? <CircularProgress size={20}/> : <TravelExploreIcon fontSize="small"/>}
                    </IconButton>
                </span>
            </Tooltip>
            {feedback && <Snackbar
                open
                autoHideDuration={4500}
                onClose={() => setFeedback(null)}
                anchorOrigin={{vertical: "bottom", horizontal: "center"}}
            >
                <Alert severity={feedback.severity} variant="filled" onClose={() => setFeedback(null)}>
                    {feedback.message}
                </Alert>
            </Snackbar>}
        </>
    );
}