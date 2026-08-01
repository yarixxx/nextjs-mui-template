"use client";

import * as React from "react";
import {useRouter} from "next/navigation";
import UploadActivity from "@/src/components/UploadActivity";
import {UploadGpxStats} from "@/src/services/activities";

export default function UploadActivityWithRedirect() {
    const router = useRouter();

    function onUploadComplete(stats: UploadGpxStats) {
        const activityId = stats.allIds[0];
        if (activityId) {
            router.push(`/welcome/preview/${activityId}`);
        }
    }

    return (
        <UploadActivity
            sx={{}}
            label="Upload your own activity"
            callback={onUploadComplete}
            multiple={false}
        />
    );
}