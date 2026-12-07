"use client";

import * as React from "react";
import {useRouter} from 'next/navigation';
import dynamic from "next/dynamic";
import {UploadGpxStats} from "@/src/services/activities";
import {FeatureCollection} from "geojson";
import {Alert, Box, Button, Snackbar, Typography} from "@mui/material";
import AllStatistics from "@/src/components/AllStatistics";
import {CreateAccountDialog} from "@/src/components/dialogs/CreateAccountDialog";
import UploadActivity from "@/src/components/UploadActivity";
import {AllActivitiesSummary} from "@/src/services/allActivitiesStats";
import {useState} from "react";

const MapComponent = dynamic(
    () => import('@/src/components/MapComponent'), {ssr: false});

interface ExploreClientProps {
    activities: FeatureCollection
    cities: FeatureCollection
    parks: FeatureCollection
    stats: AllActivitiesSummary | null
    statsError: boolean
}

export default function ExploreClient({activities, cities, parks, stats, statsError}: ExploreClientProps) {
    const router = useRouter();
    const [showStatsError, setShowStatsError] = useState(statsError);

    function onUploadComplete(stats: UploadGpxStats) {
        const activityId = stats.allIds[0];
        if (activityId) {
            router.push(`/welcome/preview/${activityId}`);
        }
    }

    return (
        <Box sx={{height: "100vh", display: "flex", flexDirection: "column"}}>
            <Box sx={{display: "flex", alignItems: "center", justifyContent: "space-between", p: 2, gap: 2}}>
                <Button variant="contained" href="/welcome/samples" sx={{flexShrink: 0}}>
                    Select another sample
                </Button>

                <Box sx={{textAlign: "center", minWidth: 0}}>
                    <Typography variant="h5" noWrap>
                        Explore. Track. Complete.
                    </Typography>
                </Box>

                <CreateAccountDialog/>

                <UploadActivity
                    label="Upload activity"
                    callback={onUploadComplete}
                    multiple={false}
                    sx={{flexShrink: 0}}
                />
            </Box>
            <Box sx={{flex: 1, minHeight: 0}}>
                <MapComponent
                    activities={activities}
                    cities={cities}
                    parks={parks}
                    location={[37.38, -122.08]}
                />

                {stats && <AllStatistics stats={stats}/>}
                <Snackbar
                    open={showStatsError}
                    autoHideDuration={5000}
                    onClose={() => setShowStatsError(false)}
                    anchorOrigin={{vertical: "bottom", horizontal: "center"}}
                >
                    <Alert
                        severity="error"
                        variant="filled"
                        onClose={() => setShowStatsError(false)}
                        sx={{width: "100%"}}
                    >
                        Unable to load activity statistics.
                    </Alert>
                </Snackbar>
            </Box>
        </Box>
    );
}