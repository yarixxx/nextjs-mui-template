"use client";

import * as React from "react";
import {Button, Card, CardContent, CardActions, Typography} from "@mui/material";
import {useRouter} from "next/navigation";
import {filesToFeatureCollection} from "@/src/util/converters";
import {uploadGpxActivities} from "@/src/services/uploads";
import InfoDialog from "@/src/components/dialogs/InfoDialog";
import {useState} from "react";

type Sample = {
    name: string;
    file: string;
};

async function loadSample(filename: string): Promise<File> {
    const response = await fetch(filename);
    if (!response.ok) {
        throw new Error("Failed to load sample GPX");
    }
    const blob = await response.blob();
    return new File([blob], filename, {type: "application/gpx+xml"});
}

export default function SampleCard({sample}: {sample: Sample}) {
    const router = useRouter();
    const [loading, setLoading] = React.useState(false);
    const [open, setOpen] = useState(false);
    const [message, setMessage] = useState('');

    async function analyzeSample() {
        const file = await loadSample(sample.file);
        const collections = await filesToFeatureCollection([file]);
        return await uploadGpxActivities(collections)
    }

    return (
        <Card variant="outlined" sx={{minWidth: 250, flex: "1 1 250px", maxWidth: 250}}>
            <CardContent>
                <Typography variant="subtitle1">{sample.name}</Typography>
            </CardContent>

            <CardActions>
                <Button
                    disabled={loading}
                    variant="contained"
                    onClick={async () => {
                        setLoading(true);
                        try {
                            const {allIds} = await analyzeSample();
                            if (allIds && allIds.length > 0) {
                                const id = allIds[0];
                                router.push(`/welcome/preview/${id}`);
                            } else {
                                setMessage('It looks like someone already used this sample');
                                setOpen(true);
                            }
                        } catch (e) {
                            setMessage('Unknown error');
                            setOpen(true);
                            console.error(e);
                        } finally {
                            setLoading(false);
                        }
                    }}
                >
                    {loading ? "Analyzing..." : "Analyze"}
                </Button>
                <InfoDialog
                    message={message}
                    title="Cannot upload file"
                    open={open}
                    onClose={() => {
                        setOpen(false);
                    }}/>
            </CardActions>
        </Card>
    );
}