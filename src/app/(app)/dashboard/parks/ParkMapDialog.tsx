import {
    Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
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
        <DialogTitle id="scroll-dialog-title">Park Map {parkShape?.name ?? 'Unknown'}</DialogTitle>
        <DialogContent dividers={true}>
            {isLoading ? <CircularProgress/> : parkShape && <ParkMap
                key={parkId}
                park={parkShape}
                activities={activitiesShape}
                segments={segmentsShape}
                location={[37.38, -122.08]}/>}
        </DialogContent>
        <DialogActions>
            <Button onClick={onClose}>Close</Button>
        </DialogActions>
    </Dialog>
}