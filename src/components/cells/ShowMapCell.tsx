import {useState} from "react";
import Button from "@mui/material/Button";
import {ActivityMapDialog} from "@/src/components/dialogs/ActivityMapDialog";

type ShowMapCellProps = {
    activityId?: string;
    parkId?: string
};

export function ShowMapCell({ activityId }: ShowMapCellProps) {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                color="primary"
                onClick={() => setOpen(true)}
            >
                Show On Map
            </Button>

            {open && activityId && <ActivityMapDialog
                activityId={activityId}
                open={open}
                onClose={() => setOpen(false)}
            />}
        </>
    );
}