import {
    Button, Checkbox, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
    FormControl, InputLabel, MenuItem, Select,
    FormControlLabel,
} from "@mui/material";
import React from "react";
import useSWR from "swr";
import {
    getActivityCities,
    getActivityFeature,
    getActivityParks,
    getActivitySegments,
} from "@/src/services/activities";
import dynamic from "next/dynamic";

const MapComponent = dynamic(
    () =>
        import('@/src/components/MapComponent'), {ssr: false});

type ActivityMapDialogProps = {
    activityId: string;
    open: boolean;
    onClose: () => void;
};

export function ActivityMapDialog({activityId, open, onClose}: ActivityMapDialogProps) {
    const [showActivity, setShowActivity] = React.useState(true);
    const [selectedCityIndex, setSelectedCityIndex] = React.useState("");
    const [showParks, setShowParks] = React.useState(false);
    React.useEffect(() => {
        setSelectedCityIndex("");
    }, [activityId]);

    const {data: mapData, isLoading} = useSWR(
        activityId ? ['getActivityMapData', activityId] : null,
        async () => {
            const [activities, segments, cities, parks] = await Promise.all([
                getActivityFeature(activityId),
                getActivitySegments(activityId),
                getActivityCities(activityId),
                getActivityParks(activityId),
            ]);
            console.log('ActivityMapDialog', activities, segments, cities, parks);
            return {activities, segments, cities, parks};
        },
        {keepPreviousData: false}
    );
    const selectedCity = selectedCityIndex === ""
        ? undefined
        : mapData?.cities?.features[Number(selectedCityIndex)];
    const selectedCities = selectedCity && mapData?.cities
        ? {...mapData.cities, features: [selectedCity]}
        : undefined;

    return <Dialog
        open={open}
        onClose={onClose}
        fullWidth={true}
        maxWidth="md"
        aria-labelledby="scroll-dialog-title"
        aria-describedby="scroll-dialog-description"
        slotProps={{
            paper: {
                sx: { height: "80vh" }
            }
        }}
    >
        <DialogTitle id="scroll-dialog-title">Activity Map</DialogTitle>
        <DialogContent dividers={true}>
            {isLoading ? <CircularProgress /> : <MapComponent
                activities={showActivity ? mapData?.activities : undefined}
                segments={mapData?.segments}
                cities={selectedCities}
                cityLayerKey={selectedCityIndex}
                parks={showParks ? mapData?.parks : undefined}
                location={[37.38, -122.08]}/>}
        </DialogContent>
        <DialogActions>
            <FormControlLabel
                control={<Checkbox
                    checked={showActivity}
                    onChange={(event) => setShowActivity(event.target.checked)}
                />}
                label="Show activity"
            />
            <FormControl size="small" sx={{minWidth: 180}}>
                <InputLabel id="visited-city-label">Visited city</InputLabel>
                <Select
                    labelId="visited-city-label"
                    id="visited-city-select"
                    value={selectedCityIndex}
                    label="Visited city"
                    onChange={(event) => {
                        console.log('event', event);
                        setSelectedCityIndex(event.target.value)
                    }}
                >
                    <MenuItem value="">No city</MenuItem>
                    {mapData?.cities?.features.map((city: {properties?: {name?: string}}, index: number) => (
                        <MenuItem key={index} value={String(index)}>
                            {city.properties?.name ?? `City ${index + 1}`}
                        </MenuItem>
                    ))}
                </Select>
            </FormControl>
            <FormControlLabel
                control={<Checkbox
                    checked={showParks}
                    onChange={(event) => setShowParks(event.target.checked)}
                />}
                label="Show visited parks"
            />
            <Button onClick={onClose}>Close</Button>
        </DialogActions>
    </Dialog>
}