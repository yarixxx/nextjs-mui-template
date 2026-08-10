import {
    Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
} from "@mui/material";
import React from "react";
import useSWR from "swr";
import {
    getCitySegmentsShape,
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
    const {data: cityShape, isLoading} = useSWR(
        cityId ? ['getCityShape', cityId] : null,
        () => getCityShape(cityId)
    );

    const {data: segmentsShape} = useSWR(
        cityId ? ['getCitySegmentsShape', cityId] : null,
        () => getCitySegmentsShape(cityId)
    );

    const {data: activitiesShape} = useSWR(
        cityId ? ['getUserActivitiesShape'] : null,
        () => getUserActivitiesShape()
    );

    return <Dialog
        open={open}
        onClose={onClose}
        fullWidth={true}
        maxWidth="md"
        aria-labelledby="scroll-dialog-title"
        aria-describedby="scroll-dialog-description"
        slotProps={{
            paper: {
                sx: {height: "80vh"}
            }
        }}
    >
        <DialogTitle id="scroll-dialog-title">City Map {cityShape?.name ?? 'Unknown'}</DialogTitle>
        <DialogContent dividers={true}>
            {isLoading ? <CircularProgress/> : cityShape && <CityMap
                key={cityId}
                city={cityShape}
                activities={activitiesShape}
                segments={segmentsShape}
                location={[37.38, -122.08]}/>}
        </DialogContent>
        <DialogActions>
            <Button onClick={onClose}>Close</Button>
        </DialogActions>
    </Dialog>
}