import React, {useState} from "react";
import Button from "@mui/material/Button";
import {AiSummaryDialog} from "@/src/components/dialogs/AiSummaryDialog";
import InfoDialog from "@/src/components/dialogs/InfoDialog";

type ShowActivitySummaryProps = {
    ai_summary: string | null;
    id: string
};

export function ShowActivitySummaryCell({ai_summary, id}: ShowActivitySummaryProps) {
    const [open, setOpen] = useState(false);
    function close() {
        setOpen(false)
    }

    return (
        <>
            <Button onClick={() => setOpen(true)}>Show Ai Summary</Button>
            {open && ai_summary ? <InfoDialog
                open={open}
                message={ai_summary}
                onClose={close}/> : <AiSummaryDialog
                activityId={id}
                open={open}
                onClose={close}
            />
            }
        </>
    );
}