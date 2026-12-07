"use client";

import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogContentText,
    DialogTitle,
    IconButton,
    Snackbar,
    TextField,
    Tooltip,
    Typography,
} from "@mui/material";
import {useState} from "react";
import {updateActivityName} from "@/src/services/activities";

type EditActivityNameCellProps = {
    activityId: string;
    name: string;
    onSaved: (name: string) => Promise<unknown>;
};

export function EditActivityNameCell({activityId, name, onSaved}: EditActivityNameCellProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [editedName, setEditedName] = useState(name);
    const [isSaving, setIsSaving] = useState(false);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");

    const trimmedName = editedName.trim();
    const canSave = trimmedName.length > 0 && trimmedName !== name.trim();

    function cancelEditing() {
        setEditedName(name);
        setIsEditing(false);
    }

    async function confirmSave() {
        setIsSaving(true);
        try {
            await updateActivityName(activityId, trimmedName);
        } catch (error) {
            console.error("Failed to save activity name:", error);
            setErrorMessage("Could not save the activity name. Please try again.");
            setIsSaving(false);
            return;
        }

        setConfirmOpen(false);
        setIsEditing(false);
        setIsSaving(false);
        try {
            await onSaved(trimmedName);
        } catch (error) {
            console.error("Activity name was saved, but the activity list could not be refreshed:", error);
            setErrorMessage("Activity name was saved, but the activity list could not be refreshed.");
        }
    }

    return (
        <>
            {isEditing ? (
                <Box sx={{display: "flex", alignItems: "center", width: "100%", height: "100%", minWidth: 0}}>
                    <TextField
                        value={editedName}
                        onChange={(event) => setEditedName(event.target.value)}
                        onKeyDown={(event) => event.stopPropagation()}
                        size="small"
                        autoFocus
                        sx={{flex: 1, minWidth: 0}}
                        slotProps={{htmlInput: {"aria-label": "Activity name"}}}
                    />
                    <Tooltip title="Save activity name">
                        <span>
                            <IconButton
                                aria-label="Save activity name"
                                onClick={() => setConfirmOpen(true)}
                                disabled={!canSave || isSaving}
                                size="small"
                            >
                                <SaveIcon fontSize="small"/>
                            </IconButton>
                        </span>
                    </Tooltip>
                    <Tooltip title="Cancel editing">
                        <span>
                            <IconButton
                                aria-label="Cancel editing"
                                onClick={cancelEditing}
                                disabled={isSaving}
                                size="small"
                            >
                                <CloseIcon fontSize="small"/>
                            </IconButton>
                        </span>
                    </Tooltip>
                </Box>
            ) : (
                <Box sx={{display: "flex", alignItems: "center", width: "100%", height: "100%", minWidth: 0}}>
                    <Typography variant="body2" noWrap sx={{flex: 1, minWidth: 0}}>
                        {name}
                    </Typography>
                    <Tooltip title="Rename activity">
                        <IconButton
                            aria-label={`Rename ${name}`}
                            onClick={() => {
                                setEditedName(name);
                                setErrorMessage("");
                                setIsEditing(true);
                            }}
                            size="small"
                        >
                            <EditIcon fontSize="small"/>
                        </IconButton>
                    </Tooltip>
                </Box>
            )}

            <Dialog
                open={confirmOpen}
                onClose={() => {
                    if (!isSaving) {
                        setConfirmOpen(false);
                    }
                }}
            >
                <DialogTitle>Save activity name?</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        Change the activity name to &quot;{trimmedName}&quot;?
                    </DialogContentText>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setConfirmOpen(false)} disabled={isSaving}>
                        Cancel
                    </Button>
                    <Button onClick={confirmSave} variant="contained" disabled={isSaving}>
                        {isSaving ? "Saving..." : "Save"}
                    </Button>
                </DialogActions>
            </Dialog>

            <Snackbar
                open={Boolean(errorMessage)}
                autoHideDuration={5000}
                onClose={() => setErrorMessage("")}
                anchorOrigin={{vertical: "bottom", horizontal: "center"}}
            >
                <Alert
                    severity="error"
                    variant="filled"
                    onClose={() => setErrorMessage("")}
                    sx={{width: "100%"}}
                >
                    {errorMessage}
                </Alert>
            </Snackbar>
        </>
    );
}
