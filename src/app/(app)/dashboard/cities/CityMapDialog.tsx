import {
    Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
    FormControlLabel, ToggleButton, ToggleButtonGroup,
} from "@mui/material";
import React from "react";
import useSWR from "swr";
import {
    getCitySegmentsShape,
    getCityParksShape,
    getCityShape,
    getUserActivitiesShape
} from "@/src/services/activities";
import CityMap from "@/src/components/map/CityMap";

type ParkMapDialogProps = {
    cityId: string;
    open: boolean;
    onClose: () => void;
};

export function CityMapDialog({cityId, open, onClose}: ParkMapDialogProps) {
    const [segmentFilter, setSegmentFilter] = React.useState<"visited" | "unvisited">("unvisited");
    const [showActivity, setShowActivity] = React.useState(true);
    const [showParks, setShowParks] = React.useState(true);
    const {data: cityShape, isLoading} = useSWR(
        cityId ? ['getCityShape', cityId] : null,
        () => getCityShape(cityId)
    );

    const {data: segmentsShape} = useSWR(
        cityId ? ['getCitySegmentsShape', cityId] : null,
        () => getCitySegmentsShape(cityId)
    );

    const {data: parksShape} = useSWR(
        cityId ? ['getCityParksShape', cityId] : null,
        () => getCityParksShape(cityId)
    );

    const {data: activitiesShape} = useSWR(
        cityId ? ['getUserActivitiesShape'] : null,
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
        <DialogTitle id="scroll-dialog-title">City Map {cityShape?.name ?? 'Unknown'}</DialogTitle>
        <DialogContent dividers={false} sx={{p: 0}}>
            {isLoading ? <CircularProgress/> : cityShape && <CityMap
                key={cityId}
                city={cityShape}
                activities={showActivity ? activitiesShape : undefined}
                parks={showParks ? parksShape : undefined}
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
            <FormControlLabel
                control={<Checkbox
                    checked={showParks}
                    onChange={(event) => setShowParks(event.target.checked)}
                />}
                label="Show parks"
            />
            <Button onClick={onClose}>Close</Button>
        </DialogActions>
    </Dialog>
}