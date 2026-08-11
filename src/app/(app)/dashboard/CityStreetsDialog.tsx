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
import VisitedStreetsTable from "@/src/app/(app)/dashboard/VisitedStreetsTable";

type CityStreetsDialogDialogProps = {
    label: string
    name: string
    cityId: string
};

export function CityStreetsDialog({label, name, cityId}: CityStreetsDialogDialogProps) {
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
            <DialogTitle id="scroll-dialog-title">All Visited streets in {name}</DialogTitle>
            <DialogContent dividers={true}>
                <List dense disablePadding>
                    <VisitedStreetsTable cityId={cityId}/>
                </List>
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose}>Close</Button>
            </DialogActions>
        </Dialog>}
    </>
}