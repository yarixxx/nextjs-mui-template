"use client";

import { useRouter } from "next/navigation";
import {
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
} from "@mui/material";
import { useAuth } from "@/src/components/AuthProvider";
import { useState } from "react";

export default function LogoutButton() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const { signOut } = useAuth();

    function handleOpenConfirm() {
        setConfirmOpen(true);
    }

    function handleCloseConfirm() {
        setConfirmOpen(false);
    }

    async function handleLogout() {
        setConfirmOpen(false);
        setLoading(true);
        await signOut();
        setLoading(false);
        router.push("/");
        router.refresh();
    }

    return (
        <>
            <Button variant="outlined" disabled={loading} onClick={handleOpenConfirm}>
                {loading ? 'Logging out...' : 'Log out'}
            </Button>

            <Dialog
                open={confirmOpen}
                onClose={handleCloseConfirm}
                aria-labelledby="logout-dialog-title"
                aria-describedby="logout-dialog-description"
            >
                <DialogTitle id="logout-dialog-title">
                    Log out?
                </DialogTitle>
                <DialogContent>
                    <DialogContentText id="logout-dialog-description">
                        Are you sure you want to log out of your account?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleCloseConfirm}>Cancel</Button>
                    <Button onClick={handleLogout} color="error" variant="contained" autoFocus>
                        Log out
                    </Button>
                </DialogActions>
            </Dialog>
        </>
    );
}