import {
    Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
    FormControlLabel, ToggleButton, ToggleButtonGroup,
} from "@mui/material";
import React from "react";
import useSWR from "swr";
import {getParkSegmentsShape, getParkShape, getUserActivitiesShape} from "@/src/services/activities";
import ParkMap from "@/src/components/map/ParkMap";

type ParkMapDialogProps = {
    parkId: string;
    open: boolean;
    onClose: () => void;
};

export function ParkMapDialog({parkId, open, onClose}: ParkMapDialogProps) {
    const [segmentFilter, setSegmentFilter] = React.useState<"visited" | "unvisited">("unvisited");
    const [showActivity, setShowActivity] = React.useState(true);
    const {data: parkShape, isLoading} = useSWR(
        parkId ? ['getParkShape', parkId] : null,
        () => getParkShape(parkId)
    );

    const {data: segmentsShape} = useSWR(
        parkId ? ['getParkSegmentsShape', parkId] : null,
        () => getParkSegmentsShape(parkId)
    );

    const {data: activitiesShape} = useSWR(
        parkId ? ['getUserActivitiesShape'] : null,
        () => getUserActivitiesShape(),
        {revalidateIfStale: false, revalidateOnFocus: false}
    );

    return <Dialog
        open={open}
        onClose={onClose}
        fullScreen
        aria-labelledby="scroll-dialog-title"
        aria-describedby="scroll-dialog-description"
    >
        <DialogTitle id="scroll-dialog-title">Park Map {parkShape?.name ?? 'Unknown'}</DialogTitle>
        <DialogContent dividers={false} sx={{p: 0}}>
            {isLoading ? <CircularProgress/> : parkShape && <ParkMap
                key={parkId}
                park={parkShape}
                activities={showActivity ? activitiesShape : undefined}
                segments={segmentsShape}
                segmentFilter={segmentFilter}
                location={[37.38, -122.08]}/>}
        </DialogContent>
        <DialogActions>
            <ToggleButtonGroup
                exclusive
                size="small"
                value={segmentFilter}
                aria-label="Segment filter"
                onChange={(_, value: "visited" | "unvisited" | null) => {
                    if (value) setSegmentFilter(value);
                }}
            >
                <ToggleButton value="visited">Visited</ToggleButton>
                <ToggleButton value="unvisited">Unvisited</ToggleButton>
            </ToggleButtonGroup>
            <FormControlLabel
                control={<Checkbox
                    checked={showActivity}
                    onChange={(event) => setShowActivity(event.target.checked)}
                />}
                label="Show activity"
            />
            <Button onClick={onClose}>Close</Button>
        </DialogActions>
    </Dialog>
}