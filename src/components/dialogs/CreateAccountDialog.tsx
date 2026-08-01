import {Button, Dialog, DialogActions, DialogContent, DialogTitle, Link, List} from "@mui/material";
import React, {useState} from "react";
import SignupForm from "@/src/components/auth/SignupForm";
import {useAuth} from "@/src/components/AuthProvider";
import NextLink from 'next/link';

export function CreateAccountDialog() {
    const [open, setOpen] = useState(false);
    const {isAnonymous, user} = useAuth();

    console.log('isAnonymous', isAnonymous, user);

    function handleClickOpen() {
        setOpen(true);
    }

    function handleClose() {
        setOpen(false);
    }

    return <>
        {isAnonymous ? <Button
                variant="contained"
                onClick={handleClickOpen}>Create Account</Button> :
            <Link component={NextLink} href="/dashboard/">Go To Dashboard</Link>}
            {open && <Dialog
                open={open}
                onClose={handleClose}
                aria-labelledby="scroll-dialog-title"
                aria-describedby="scroll-dialog-description"
            >
                <DialogTitle id="scroll-dialog-title">Create Account</DialogTitle>
                <DialogContent dividers={true}>
                    <List dense disablePadding>
                        <SignupForm/>
                    </List>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Close</Button>
                </DialogActions>
            </Dialog>}
    </>
}