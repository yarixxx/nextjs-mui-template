"use client";

import * as React from "react";
import {useRouter} from "next/navigation";
import dynamic from "next/dynamic";
import {FeatureCollection} from "geojson";
import {Box, Button, Typography} from "@mui/material";
import UploadActivity from "@/src/components/UploadActivity";
import {UploadGpxStats} from "@/src/services/uploads";
import ActivityStatistics from "@/src/components/ActivityStatistics";
import {ActivitySummary} from "@/src/services/allActivitiesStats";

const MapComponent = dynamic(
    () => import('@/src/components/MapComponent'), {ssr: false});

interface ActivityPreviewClientProps {
    activity: FeatureCollection
    cities: FeatureCollection
    parks: FeatureCollection
    summary: ActivitySummary
    aiSummary: string
}

export default function ActivityPreviewClient({activity, cities, parks, summary, aiSummary}: ActivityPreviewClientProps) {
    const router = useRouter();

    function onUploadComplete(stats: UploadGpxStats) {
        const newId = stats.allIds[0];
        if (newId) router.push(`/welcome/preview/${newId}`);
    }

    return (
        <Box sx={{height: "100vh", display: "flex", flexDirection: "column"}}>
            <Box sx={{display: "flex", alignItems: "center", justifyContent: "space-between", p: 2, gap: 2}}>
                <Button variant="contained" href="/welcome/samples" sx={{flexShrink: 0}}>
                    Select another sample
                </Button>
                <Button variant="contained" href="/welcome/map/" sx={{flexShrink: 0}}>
                    See All Activities
                </Button>
                <Box sx={{textAlign: "center", minWidth: 0}}>
                    <Typography variant="h5" noWrap>New Activity</Typography>
                    <Typography variant="subtitle1" color="text.secondary">
                        type
                    </Typography>
                </Box>
                <UploadActivity
                    label="Upload activity"
                    callback={onUploadComplete}
                    multiple={false}
                    sx={{flexShrink: 0}}/>
            </Box>

            <Box sx={{flex: 1, minHeight: 0}}>
                <MapComponent
                    activities={activity}
                    cities={cities}
                    parks={parks}
                    location={[37.38, -122.08]}
                />
                <ActivityStatistics
                    aiSummary={aiSummary}
                    summary={summary}
                />
            </Box>
        </Box>
    );
}