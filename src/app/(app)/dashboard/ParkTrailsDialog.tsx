"use client"

import React, {useState} from "react";
import {
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    List,
} from "@mui/material";
import VisitedTrailsTable from "@/src/app/(app)/dashboard/VisitedTrailsTable";

type ParkTrailsDialogProps = {
    label: string
    osm: string
    name: string
};

export function ParkTrailsDialog({label, name, osm}: ParkTrailsDialogProps) {
    const [open, setOpen] = useState(false);

    function handleClickOpen() {
        setOpen(true);
    }

    function handleClose() {
        setOpen(false);
    }

    return <>
        <Button value="text" onClick={handleClickOpen}>{label}</Button>
        {open && <Dialog
            open={open}
            onClose={handleClose}
            aria-labelledby="scroll-dialog-title"
            aria-describedby="scroll-dialog-description"
        >
            <DialogTitle id="scroll-dialog-title">All Visited Trails in {name}</DialogTitle>
            <DialogContent dividers={true}>
                <List dense disablePadding>
                    <VisitedTrailsTable osm={osm}/>
                </List>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose}>Close</Button>
            </DialogActions>
        </Dialog>}
    </>
}