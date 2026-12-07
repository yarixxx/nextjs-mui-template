"use client";

import DownloadIcon from "@mui/icons-material/Download";
import {IconButton, Tooltip} from "@mui/material";
import {UserActivity} from "@/src/services/activities";
import {activityToGpx} from "@/src/util/converters";

type ExportGpxCellProps = {
    activity: UserActivity;
};

export function ExportGpxCell({activity}: ExportGpxCellProps) {
    function downloadGpx() {
        const blob = new Blob([activityToGpx(activity)], {type: "application/gpx+xml;charset=utf-8"});
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const filename = activity.name || "activity";
        link.href = url;
        link.download = `${filename}.gpx`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    return (
        <>
            <Tooltip title="Download GPX">
                <IconButton aria-label={`Download ${activity.name} as GPX`} onClick={downloadGpx}>
                    <DownloadIcon/>
                </IconButton>
            </Tooltip>
        </>
    );
}
